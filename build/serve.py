import http.server,functools,sys
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/home/claude/site')
H.extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.wasm':'application/wasm'}
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.wasm':'application/wasm'}
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/site',**k)
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1',8123),Q).serve_forever()
