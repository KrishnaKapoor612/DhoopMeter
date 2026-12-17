from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import urlparse,parse_qs
from pathlib import Path
import json
from src.core.engine import evaluate,preset
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw): super().__init__(*a,directory=str(Path(__file__).resolve().parents[2]/"web"),**kw)
 def do_GET(self):
  u=urlparse(self.path)
  if u.path!="/api/state": return super().do_GET()
  try:
   q=parse_qs(u.query); data=evaluate(preset(q.get("scenario",["sunny"])[0]),q.get("fabric",["daily"])[0]); status=200
  except (ValueError,KeyError,TypeError): data={"error":"Invalid input"}; status=400
  b=json.dumps(data).encode(); self.send_response(status); self.send_header("Content-Type","application/json"); self.end_headers(); self.wfile.write(b)
if __name__=="__main__":
 print("DhoopMeter: http://localhost:8000"); ThreadingHTTPServer(("127.0.0.1",8000),Handler).serve_forever()
