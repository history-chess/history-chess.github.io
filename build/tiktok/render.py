import sys,json,subprocess,os,io,time
from playwright.sync_api import sync_playwright
from shot import page,jpg
os.makedirs('out',exist_ok=True)
with sync_playwright() as p:
    b,g=page(p);m=g.evaluate('Film.TT.meta()')
    if sys.argv[1:]==['meta']:json.dump(m,open('meta.json','w'),ensure_ascii=False,indent=1);sys.exit()
    for k in sys.argv[1:]:
        t0=time.time();n=round(m[k]['len']*30);tmp=f'out/{k}.part.mp4'
        f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-profile:v','high','-movflags','+faststart',tmp],stdin=subprocess.PIPE)
        for i in range(n):f.stdin.write(jpg(g,k,i/30))
        f.stdin.close();assert f.wait()==0;os.replace(tmp,f'out/{k}.v.mp4');print(k,n,round(time.time()-t0),'c',flush=True)
