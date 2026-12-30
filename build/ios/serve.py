# Отдаёт готовые страницы и подмешивает в них ios.js: он сам нажимает ссылки и включает проверяемый вариант перехода
import http.server,os,sys
R=os.path.abspath(sys.argv[1]);J=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ios.js'),'rb').read()
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory=R,**k)
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
    def out(s,b,t):s.send_response(200);s.send_header('Content-Type',t);s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
    def do_GET(s):
        p=s.path.split('?')[0]
        if p=='/ios.js':return s.out(J,'text/javascript')
        if p=='/sw.js':return s.send_error(404)
        f=R+p+('index.html' if p.endswith('/') else '')
        if f.endswith('.html') and os.path.isfile(f):
            return s.out(open(f,'rb').read().replace(b'</body>',b'<script defer src="/ios.js"></script></body>'),'text/html; charset=utf-8')
        super().do_GET()
http.server.ThreadingHTTPServer(('127.0.0.1',8131),H).serve_forever()
