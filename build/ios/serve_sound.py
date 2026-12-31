# Сайт из исходников на 8123, в страницу подмешан скрипт TEST (sound.js, perf.js); что она пришлёт, пишется в out/OUT
import http.server,os
D=os.path.dirname(os.path.abspath(__file__));R=os.path.join(D,'../../site');J=open(D+'/'+os.environ.get('TEST','sound.js'),'rb').read();O='out/'+os.environ.get('OUT','sound.txt')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory=R,**k)
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
    def out(s,b,t):s.send_response(200);s.send_header('Content-Type',t);s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
    def do_POST(s):
        t=s.rfile.read(int(s.headers['Content-Length'])).decode();print(t,flush=True);open(O,'a').write(t+'\n');s.out(b'','text/plain')
    def do_GET(s):
        p=s.path.split('?')[0]
        if p=='/sound-test.js':return s.out(J,'text/javascript')
        if p=='/':return s.out(open(R+'/index.html','rb').read().replace(b'</body>',b'<script src="/sound-test.js"></script></body>'),'text/html; charset=utf-8')
        super().do_GET()
http.server.ThreadingHTTPServer(('127.0.0.1',8123),H).serve_forever()
