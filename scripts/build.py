import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
three=open(os.environ.get('THREE_JS') or os.path.join(ROOT,'node_modules/three/build/three.min.js'),encoding='utf-8').read()
app=open(os.path.join(ROOT,'src/app.js'),encoding='utf-8').read()
btns=[('free','🧭 3D 自由模式'),('sw','西南斜視'),('se','東南斜視'),('nw','西北斜視'),('ne','東北斜視'),('top','俯視'),('entry','玄關'),('living','客廳'),('living2','客廳（電視側）'),('av','5.1 配置'),('study','書房'),('bedroom','臥室'),('bath','衛浴'),('wd','衣櫃（東牆）'),('balst','陽台層架（東牆）'),('balco','陽台層架（走廊）'),('closet','更衣間'),('mk','化妝區'),('lt','照明配置（夜）'),('nl','夜間客廳'),('nb','夜間臥室'),('ns','夜間書房'),('bal','陽台全景'),('out','陽台外景'),('outn','後窗外景'),('no','夜間陽台外景'),('nbo','夜間後窗外景'),('walk','🚶 第一人稱漫遊')]
b='<button id="tn">🌙 日／夜</button>'+''.join(f'<button data-v="{k}">{n}</button>' for k,n in btns)+'<span style="color:#888;font-size:12px;align-self:center;margin-left:6px">漫遊傳送：</span>'+''.join(f'<button data-tp="{n}">{n}</button>' for n in ['玄關','客廳','書房','臥室','更衣間','浴室','陽台'])
html=f'''<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>開放式套房 3D 預覽 v34</title>
<style>body{{margin:0;font-family:-apple-system,"PingFang TC","Noto Sans TC",sans-serif;background:#e4e2dd;color:#333}}
#bar{{position:fixed;top:0;left:0;right:0;z-index:2;display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px;background:rgba(255,255,255,.85);backdrop-filter:blur(6px)}}
button{{border:1px solid #bbb;background:#fff;border-radius:16px;padding:5px 12px;font-size:13px;cursor:pointer}}button.on{{background:#3a3a3a;color:#fff;border-color:#3a3a3a}}
#view{{position:fixed;inset:48px 0 0 0}}canvas{{display:block;width:100%;height:100%}}
#bar{{flex-wrap:nowrap!important;overflow-x:auto;white-space:nowrap;-webkit-overflow-scrolling:touch}}button{{flex:none}}
canvas{{touch-action:none}}
.joy{{display:none;position:fixed;bottom:28px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.28);border:2px solid rgba(255,255,255,.7);box-shadow:0 0 0 1px rgba(0,0,0,.25);touch-action:none;z-index:3;user-select:none;-webkit-user-select:none}}
.joy .kn{{position:absolute;left:35px;top:35px;width:60px;height:60px;border-radius:50%;background:rgba(40,40,40,.55);border:2px solid rgba(255,255,255,.85);pointer-events:none}}
#jl{{left:24px}}#jr{{right:24px}}
body.walking.touch .joy{{display:block}}
#whud{{display:none;position:fixed;top:56px;right:10px;z-index:3;gap:6px}}body.walking #whud{{display:flex}}
body.walking.touch #hint{{display:none}}
#wlie{{display:none;position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:4;font-size:15px;padding:10px 20px;background:rgba(40,40,40,.88);color:#fff;border:none;border-radius:22px}}
#wsit{{display:none;position:fixed;left:50%;bottom:44px;transform:translateX(-50%);z-index:4;font-size:15px;padding:10px 20px;background:rgba(40,40,40,.88);color:#fff;border:none;border-radius:22px}}
#hint{{position:fixed;bottom:8px;left:12px;font-size:12px;color:#777;z-index:2}}</style></head><body>
<div id="bar">{b}</div><div id="view"></div><div id="jl" class="joy"><div class="kn"></div></div><div id="jr" class="joy"><div class="kn"></div></div><button id="wlie">躺下</button><button id="wsit">坐下</button><div id="whud"><button id="wn">日／夜</button><button id="wx">離開漫遊</button></div><div id="hint">拖曳旋轉・滾輪縮放・右鍵或 Shift＋拖曳平移</div>
<script>{three}</script><script>{app}</script></body></html>'''
open(os.path.join(ROOT,'site/viewer3d.html'),'w',encoding='utf-8').write(html)
