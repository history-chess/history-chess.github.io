# Сервер, который ведёт себя как GitHub Pages: папка/index.html, 404.html для остального
import http.server,functools,os
R='/home/claude/history-chess.github.io'
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory=R,**k)
    def log_message(s,*a):pass
    def send_error(s,c,*a,**k):
        if c==404:
            b=open(R+'/404.html','rb').read();s.send_response(404);s.send_header('Content-Type','text/html; charset=utf-8');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
        else:super().send_error(c,*a,**k)
http.server.ThreadingHTTPServer(('127.0.0.1',8131),H).serve_forever()
