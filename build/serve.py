# Сайт в исходном виде на http://127.0.0.1:8123 (страницы через #)
import http.server,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site')
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.wasm':'application/wasm'}
    def __init__(s,*a,**k): super().__init__(*a,directory=R,**k)
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1',8123),Q).serve_forever()
