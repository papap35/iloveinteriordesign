import re,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bad=0
for f in ['floorplan.html','viewer3d.html','index.html']:
    p=os.path.join(R,'site',f)
    if not os.path.exists(p): print('MISSING',f); bad=1; continue
    t=open(p,encoding='utf-8').read()
    if '<!doctype html>' not in t[:100].lower(): print('no doctype',f); bad=1
    if f=='viewer3d.html' and 'THREE' not in t: print('three missing'); bad=1
    for m in re.findall(r'(?:src|href)="(?!http|#|data:)([^"]+)"',t):
        if not os.path.exists(os.path.join(R,'site',m)): print('broken link',f,m); bad=1
n=len(os.listdir(os.path.join(R,'site/angles')))
print('angles',n); bad|= n<20
sys.exit(bad)
