# Testing and validation
Tests are implemented, not just a plan. Test fixture rows are explicitly synthetic and separate from the original bundled dataset.

| Suite | Current result |
|---|---|
| Unit | Executed offline; engine, forecast, collectors, regional planner/thresholds, warning logic |
| Integration | Executed offline; Flask routes, dataset integrity, mocked cloud and email paths, Lambda handler |
| Browser E2E | Four scenarios authored; browser launch blocked in this environment (Chromium absent, download HTTP 403). Not verified as passing. |

Offline unit + integration run: **66 passed** on Python 3.12. External provider calls are mocked; no actual cloud service operation, email delivery or new deployment verified. JS syntax checks passed with Node. Browser tests cover scenario/fabric selection, location planner, manual laundry completion/history and mocked chatbot text. They block third-party requests including actual map tiles; map clicks, microphone, voice playback, mobile layout and real SNS delivery remain manual checks.

## Run
```powershell
python -m pip install -r requirements-dev.txt
python -m pytest tests/unit tests/integration -v
python -m playwright install chromium
python -m pytest tests/e2e -v
```
E2E uses full bundled snapshot; obtain it before running if using a Git checkout. If necessary set PLAYWRIGHT_CHROMIUM_EXECUTABLE to an installed Chromium binary. Do not run AWS live service checks without operator approval and configured IAM permissions.

## Manual acceptance gates
- Verify browser on desktop/mobile, map tile and click-to-location behavior.
- Check real Bedrock and Polly on trusted localhost.
- Verify MQTT simulation ID in cloud and DynamoDB, not just publish success.
- Receive actual demo SNS email on confirmed inbox; check scheduled invocation in CloudWatch.
- Inspect actual AWS deployment and access controls before exposing app.

Additional smoke verification: both root launchers started successfully on 8000 and 8001 and returned HTTP 200 for the homepage and actual Patiala region API. The isolated staged Lambda handler imported successfully with a dummy TABLE variable. SAM CLI validation and AWS deploy not executed.

Subsequent Windows E2E attempt: collection stopped with ModuleNotFoundError: playwright. Install the development requirements using the same Python interpreter, run python -m playwright install chromium, and retry. No browser pass is claimed.
