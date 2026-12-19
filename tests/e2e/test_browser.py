import os
import shutil
import threading
import pytest
from werkzeug.serving import make_server
from playwright.sync_api import expect, sync_playwright

pytestmark=pytest.mark.e2e

@pytest.fixture(scope="module")
def server_url():
    from src.api.local_server import app
    server=make_server("127.0.0.1",0,app,threaded=True)
    thread=threading.Thread(target=server.serve_forever,daemon=True)
    thread.start()
    yield f"http://127.0.0.1:{server.server_port}"
    server.shutdown()
    thread.join(timeout=5)

@pytest.fixture
def browser_page(server_url):
    with sync_playwright() as p:
        executable=os.getenv("PLAYWRIGHT_CHROMIUM_EXECUTABLE")
        browser=p.chromium.launch(headless=True,**({"executable_path":executable} if executable else {}))
        page=browser.new_page()
        # Allow only the local app. Stub paid endpoints, block map/CDN requests.
        def intercept(route):
            url=route.request.url
            if not url.startswith(server_url+"/"):
                route.abort()
            elif "/api/chat" in url:
                route.fulfill(json={"reply":"Mocked laundry advice"})
            elif any("/api/"+n in url for n in ("speak","cloud-demo","demo-alert","sns-test","live-weather","forecast","state")):
                route.fulfill(status=503,json={"error":"Network disabled in E2E"})
            else:
                route.continue_()
        page.route("**/*",intercept)
        page.goto(server_url,wait_until="domcontentloaded")
        expect(page.locator("#dhoopIntro")).to_have_count(0,timeout=12000)
        yield page
        browser.close()

def test_dashboard_scenarios(browser_page):
    p=browser_page
    expect(p.locator("#verdict")).to_have_text("GO")
    p.locator('[data-scenario="foggy"]').click()
    expect(p.locator("#verdict")).to_have_text("SKIP")
    p.locator('[data-scenario="smoggy"]').click()
    expect(p.locator("#verdict")).to_have_text("SKIP")
    p.locator('[data-scenario="sunny"]').click()
    p.locator('[data-fabric="razai"]').click()
    expect(p.locator("#verdict")).to_have_text("WAIT")

def test_planner_location(browser_page):
    p=browser_page
    p.locator('[data-tab="planner"]').click()
    expect(p.locator("#indiaPlannerPanel")).to_be_visible()
    expect(p.locator("#indiaForecastStatus")).to_contain_text("Patiala",timeout=15000)
    p.locator("#citySelect").select_option("Ludhiana")
    expect(p.locator("#indiaForecastStatus")).to_contain_text("Ludhiana",timeout=15000)

def test_timer_and_history(browser_page):
    p=browser_page
    p.locator("#startLaundry").click()
    expect(p.locator("#finishLaundry")).to_be_visible()
    p.locator("#finishLaundry").click()
    p.locator('[data-tab="insights"]').click()
    expect(p.locator("#analyticsPanel")).to_contain_text("Completed sessions")
    assert p.evaluate("JSON.parse(localStorage.getItem('dhoop_laundry_history')).length")==1

def test_chat_text(browser_page):
    p=browser_page
    p.locator("#chatLauncher").click()
    p.locator("#chatInput").fill("What should I wash?")
    p.locator("#chatSend").click()
    expect(p.locator("#chatMessages")).to_contain_text("Mocked laundry advice")
