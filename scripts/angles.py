#!/usr/bin/env python3
"""重拍 site/angles/*.png 並更新 site/index.html 圖庫（每次改版後執行）。
需要：pip install playwright && playwright install chromium；先 npm run build。"""
import os,re,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SITE=os.path.join(ROOT,'site')
VIEWS=[('sw','西南斜視'),('se','東南斜視'),('nw','西北斜視'),('ne','東北斜視'),('top','俯視'),('entry','玄關'),('living','客廳'),('living2','客廳（電視側）'),('av','5.1 影音區'),('study','書房'),('bedroom','臥室'),('bath','衛浴'),('closet','更衣室'),('wd','衣櫃（東牆）'),('balst','陽台層架（東牆）'),('balco','陽台層架（走廊）'),('mk','化妝桌'),('lt','夜間・俯視'),('nl','夜間・客廳'),('nb','夜間・臥室'),('ns','夜間・書房'),('out','窗外（南）'),('outn','窗外（北）'),('no','夜間・窗外（南）'),('nbo','夜間・窗外（北）'),('bal','前陽台外觀'),('free','自由視角')]
os.makedirs(os.path.join(SITE,'angles'),exist_ok=True)
for f in os.listdir(os.path.join(SITE,'angles')):
    if f.endswith('.png'):os.remove(os.path.join(SITE,'angles',f))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1600,'height':914});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.join(SITE,'viewer3d.html'));pg.wait_for_timeout(2500);pg.add_style_tag(content='#hint{visibility:hidden!important}')
    for i,(v,_) in enumerate(VIEWS,1):
        pg.evaluate(f"setView('{v}')");pg.wait_for_timeout(800)
        pg.locator('canvas').first.screenshot(path=os.path.join(SITE,'angles',f'{i:02d}.png'))
    b.close()
if errs:print('errors',errs[:3]);sys.exit(1)
g=''.join(f'<img loading="lazy" src="angles/{i:02d}.png" alt="{n}" data-i="{i-1}" data-n="{n}">' for i,(_,n) in enumerate(VIEWS,1))
ip=os.path.join(SITE,'index.html');s=open(ip,encoding='utf-8').read()
s=re.sub(r'<div class="g" id="g">.*?</div>','<div class="g" id="g">'+g+'</div>',s,count=1,flags=re.S)
open(ip,'w',encoding='utf-8').write(s);print('angles',len(VIEWS))
