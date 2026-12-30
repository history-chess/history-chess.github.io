# Сервер, который ведёт себя как GitHub Pages: папка/index.html, 404.html для остального, сжатие, запросы по частям (без них не перематывается музыка).
# python3 gh.py [порт] [папка]
import http.server,os,sys,gzip,re,functools
P=int(sys.argv[1]) if len(sys.argv)>1 else 8131
R=os.path.abspath(sys.argv[2]) if len(sys.argv)>2 else '/home/claude/history-chess.github.io'
@functools.lru_cache(512)
def zipped(p,m):return gzip.compress(open(p,'rb').read(),6)
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.wasm':'application/wasm','.webp':'image/webp','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
    def __init__(s,*a,**k):super().__init__(*a,directory=R,**k)
    def log_message(s,*a):pass
    def put(s,c,b,t,h={}):
        s.send_response(c);s.send_header('Content-Type',t);s.send_header('Content-Length',str(len(b)));s.send_header('Cache-Control','max-age=600')
        for k,v in h.items():s.send_header(k,v)
        s.end_headers()
        if s.command!='HEAD':s.wfile.write(b)
    def do_GET(s):
        p=s.translate_path(s.path)
        if os.path.isdir(p):
            if not s.path.split('?')[0].endswith('/'):return super().do_GET()
            p=os.path.join(p,'index.html')
        if not os.path.isfile(p):return s.put(404,open(R+'/404.html','rb').read(),'text/html; charset=utf-8')
        t=s.guess_type(p);m=re.fullmatch(r'bytes=(\d+)-(\d*)',s.headers.get('Range',''))
        if m:
            n=os.path.getsize(p);a=int(m[1]);z=min(int(m[2] or n-1),n-1)
            with open(p,'rb') as f:f.seek(a);b=f.read(z-a+1)
            return s.put(206,b,t,{'Content-Range':f'bytes {a}-{z}/{n}','Accept-Ranges':'bytes'})
        if re.search(r'html|css|javascript|json|svg|csv|text|xml|wasm',t) and 'gzip' in s.headers.get('Accept-Encoding',''):
            return s.put(200,zipped(p,os.path.getmtime(p)),t+('; charset=utf-8' if t.startswith('text') else ''),{'Content-Encoding':'gzip','Vary':'Accept-Encoding'})
        s.put(200,open(p,'rb').read(),t,{'Accept-Ranges':'bytes'})
    do_HEAD=do_GET
http.server.ThreadingHTTPServer(('127.0.0.1',P),H).serve_forever()
