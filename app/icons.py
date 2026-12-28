# Рисует значок приложения и заставку из той же монеты с буквой, что стоит в шапке сайта. Запуск: python3 icons.py (сайт открыт на localhost:8123)
import os
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));R=H+'/android/app/src/main/res'
D={'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}
def coin(box,d):  # box — сторона картинки, d — поперечник монеты
    return f'<div style="position:fixed;inset:0;display:grid;place-items:center"><span class="seal" style="width:{d}px;height:{d}px;font-size:{d*.61:.2f}px;box-shadow:inset 0 0 0 {d*.012:.2f}px rgba(40,28,8,.45),inset 0 0 0 {d*.045:.2f}px rgba(255,244,214,.28)">H</span></div>'
def mono(box,d):
    return f'<div style="position:fixed;inset:0;display:grid;place-items:center"><span class="seal" style="width:{d}px;height:{d}px;font-size:{d*.66:.2f}px;background:none;color:#fff;box-shadow:inset 0 0 0 {d*.05:.2f}px #fff">H</span></div>'
with sync_playwright() as p:
    b=p.chromium.launch()
    def shot(html,box,k,out,bg='transparent'):
        c=b.new_context(viewport={'width':box,'height':box},device_scale_factor=k);g=c.new_page();g.goto('http://localhost:8123/index.html');g.wait_for_timeout(700)
        g.evaluate("([h,bg])=>{document.head.insertAdjacentHTML('beforeend','<style>html,body{background:'+bg+'!important}body::before,body::after{display:none!important}</style>');document.body.innerHTML=h}",[html,bg]);g.wait_for_timeout(300)
        os.makedirs(os.path.dirname(out),exist_ok=True);g.screenshot(path=out,omit_background=bg=='transparent');c.close()
    for n,k in D.items():
        shot(coin(108,62),108,k,f'{R}/mipmap-{n}/ic_launcher_foreground.png')
        shot(mono(108,58),108,k,f'{R}/mipmap-{n}/ic_launcher_mono.png')
    shot(coin(288,164),288,3,f'{R}/drawable-xxhdpi/splash_coin.png')
    os.makedirs(H+'/store',exist_ok=True)
    shot(coin(512,380),512,1,H+'/store/icon-512.png','#1E1A16')
    b.close()
