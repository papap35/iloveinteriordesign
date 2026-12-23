(function(){
THREE.ColorManagement.legacyMode=false;
const W=660,D=540;
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.NoToneMapping;
const host=document.getElementById('view');host.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xe4e2dd);
const camera=new THREE.PerspectiveCamera(40,1,8,14000);
function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
window.addEventListener('resize',resize);

// lights
const hemi=new THREE.HemisphereLight(0xffffff,0xb8aa92,.55);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff1d8,.6);sun.position.set(250,1500,800);sun.target.position.set(330,0,270);
sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
const sc=sun.shadow.camera;sc.left=-700;sc.right=700;sc.top=700;sc.bottom=-700;sc.near=100;sc.far=3500;sun.shadow.bias=-0.0004;sun.shadow.radius=3;
scene.add(sun,sun.target);

// textures
function canvasTex(w,h,draw,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t;}
const woodTex=canvasTex(512,512,(g,w,h)=>{const rows=8,rh=h/rows;for(let r=0;r<rows;r++){const base=[236,222,194];const v=(Math.sin(r*7.3)*6)|0;g.fillStyle=`rgb(${base[0]+v},${base[1]+v},${base[2]+v-4})`;g.fillRect(0,r*rh,w,rh);for(let i=0;i<40;i++){g.strokeStyle=`rgba(150,115,70,${.05+Math.random()*.07})`;g.beginPath();const y=r*rh+Math.random()*rh;g.moveTo(0,y);g.lineTo(w,y+ (Math.random()-.5)*4);g.stroke();}
 g.strokeStyle='rgba(120,90,55,.45)';g.lineWidth=1.2;g.beginPath();g.moveTo(0,r*rh);g.lineTo(w,r*rh);g.stroke();const off=((r*173)%w);g.beginPath();g.moveTo(off,r*rh);g.lineTo(off,(r+1)*rh);g.stroke();}},3.3,2.7);
const tileTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#d2d7d8';g.fillRect(0,0,w,h);g.fillStyle='#dde1e2';g.fillRect(3,3,w/2-6,h/2-6);g.fillRect(w/2+3,3,w/2-6,h/2-6);g.fillRect(3,h/2+3,w/2-6,h/2-6);g.fillRect(w/2+3,h/2+3,w/2-6,h/2-6);for(let i=0;i<500;i++){g.fillStyle=`rgba(80,90,95,${Math.random()*.06})`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}},7.5,9.3);
const stoneTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#bdb9ae';g.fillRect(0,0,w,h);g.fillStyle='#e5e1d8';g.fillRect(3,3,w-6,h-6);for(let i=0;i<700;i++){g.fillStyle=`rgba(120,115,100,${Math.random()*.08})`;g.fillRect(Math.random()*w,Math.random()*h,3,3);}},7.3,2);
const slatTex=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#d9bd92';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle='#b99a70';g.fillRect(0,i*16+13,w,3);}},1,1);

const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:0},o||{}));
const Mtex=(t)=>new THREE.MeshStandardMaterial({map:t,roughness:.75});
const glassM=()=>new THREE.MeshPhysicalMaterial({color:0xbfe3f5,transparent:true,opacity:.28,roughness:.05,metalness:0,side:THREE.DoubleSide,depthWrite:false});
const WALL=M(0xf3f0ea),CAP=M(0x3a3a3a),WALLB=M(0xf3f0ea);

const world=new THREE.Group();scene.add(world);
const wallG=new THREE.Group();scene.add(wallG);
function add(m,g){(g||world).add(m);m.castShadow=true;m.receiveShadow=true;return m;}
const COLW=[],COLF=[];
function colF(x1,z1,x2,z2,h,y0,g){if(!g&&h>=30&&(y0||0)<40&&(x2-x1)*(z2-z1)>=300)COLF.push([Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2)]);}
function box(x1,z1,x2,z2,h,mat,y0,g){colF(x1,z1,x2,z2,h,y0,g);const m=new THREE.Mesh(new THREE.BoxGeometry(x2-x1,h,z2-z1),mat);m.position.set((x1+x2)/2,(y0||0)+h/2,(z1+z2)/2);return add(m,g);}
function cyl(x,z,r,h,mat,y0,g,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg||40),mat);m.position.set(x,(y0||0)+h/2,z);return add(m,g);}
function rbox(x1,z1,x2,z2,h,mat,y0,r,g){colF(x1,z1,x2,z2,h,y0,g);
 const w=x2-x1,d=z2-z1;const s=new THREE.Shape();r=Math.min(r||4,w/2-.1,d/2-.1);
 s.moveTo(-w/2+r,-d/2);s.lineTo(w/2-r,-d/2);s.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);s.lineTo(w/2,d/2-r);s.quadraticCurveTo(w/2,d/2,w/2-r,d/2);s.lineTo(-w/2+r,d/2);s.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);s.lineTo(-w/2,-d/2+r);s.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2);
 const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});geo.rotateX(-Math.PI/2);const m=new THREE.Mesh(geo,mat);m.position.set((x1+x2)/2,y0||0,(z1+z2)/2);return add(m,g);}
function plane(x1,z1,x2,z2,y,mat){const m=new THREE.Mesh(new THREE.PlaneGeometry(x2-x1,z2-z1),mat);m.rotation.x=-Math.PI/2;m.position.set((x1+x2)/2,y,(z1+z2)/2);m.receiveShadow=true;world.add(m);return m;}
function plant(x,z,s,y0){const g=new THREE.Group();g.position.set(x,y0||0,z);world.add(g);cyl(0,0,s*.55,s*.9,M(0xf2f0ea),0,g);
 const gm=[M(0x6f9f6a),M(0x82b07c),M(0x5d8f5b)];for(let i=0;i<9;i++){const a=i*0.7;const sp=new THREE.Mesh(new THREE.SphereGeometry(s*.42,14,10),gm[i%3]);sp.position.set(Math.cos(a)*s*.35,s*(1.1+(i%3)*.28),Math.sin(a)*s*.35);sp.castShadow=true;g.add(sp);} return g;}

// ===== floors
const FLOOR_H=0;
(function floors(){
 plane(0,0,W,D,0,Mtex(woodTex));
 plane(0,432,330,D,.3,Mtex(stoneTex));
 tileTex.repeat.set(6.3,8.8);plane(470,0,W,263,.3,Mtex(tileTex));
 rbox(40,10,230,250,1.2,M(0xd6d3cc),0,6);rbox(425,300,640,520,1.2,M(0xd9d0bd),0,4);rbox(30,345,260,415,1.2,M(0xd4cfc4),0,4);
})();

// ===== walls (rebuilt by cut height)
let CUT=260;
function seg(g,x1,z1,x2,z2,y0,y1,t,top){y1=Math.min(y1,CUT);if(y1<=y0)return;
 if(y0<60&&y1>150){const hz=Math.abs(z2-z1)<.01;COLW.push(hz?[Math.min(x1,x2),z1-t/2,Math.max(x1,x2),z1+t/2]:[x1-t/2,Math.min(z1,z2),x1+t/2,Math.max(z1,z2)]);}
 const horiz=Math.abs(z2-z1)<.01;const L=horiz?(x2-x1):(z2-z1);if(L<=0.01)return;
 const geo=new THREE.BoxGeometry(horiz?L:t,y1-y0,horiz?t:L);
 const mats=[WALL,WALL,top||CAP,WALL,WALL,WALL];const m=new THREE.Mesh(geo,mats);
 m.position.set(horiz?(x1+x2)/2:x1,(y0+y1)/2,horiz?z1:(z1+z2)/2);m.castShadow=true;m.receiveShadow=true;g.add(m);}
function wall(g,horiz,c,a,b,t,ops,H){H=H||260;ops=(ops||[]).slice().sort((p,q)=>p.a-q.a);let cur=a;
 const S=(p,q,y0,y1)=>horiz?seg(g,p,c,q,c,y0,y1,t):seg(g,c,p,c,q,y0,y1,t);
 for(const o of ops){S(cur,o.a,0,H);if(o.s>0)S(o.a,o.b,0,o.s);if(o.t<H)S(o.a,o.b,o.t,H);cur=o.b;}S(cur,b,0,H);}
function pane(g,horiz,c,a,b,y0,y1,color){y1=Math.min(y1,CUT);if(y1<=y0)return;const m=new THREE.Mesh(new THREE.BoxGeometry(horiz?b-a:1.2,y1-y0,horiz?1.2:b-a),glassM());m.position.set(horiz?(a+b)/2:c,(y0+y1)/2,horiz?c:(a+b)/2);g.add(m);}
function frame(g,horiz,c,a,b,y0,y1,color){y1=Math.min(y1,CUT);if(y1<=y0)return;const fm=M(color||0x444444);
 const th=2.5;const mk=(p,q,u0,u1)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(horiz?q-p:th+1,u1-u0,horiz?th+1:q-p),fm);m.position.set(horiz?(p+q)/2:c,(u0+u1)/2,horiz?c:(p+q)/2);m.castShadow=true;g.add(m);};
 mk(a,a+th,y0,y1);mk(b-th,b,y0,y1);mk(a,b,y1-th,y1);mk(a,b,y0,y0+th);}

// ===== animated doors
const DOORS=[
 {n:'entry',k:'swing',px:336,pz:530,L:80,a0:-Math.PI/2,a1:0,y0:0,h:212,t:3.5,col:0x5a4636,c:[345,490],od:0},
 {n:'bath',k:'swing',px:464,pz:263,L:75,a0:-Math.PI/2,a1:0,y0:0,h:208,t:3.5,col:0x8a7458,c:[490,232],od:0,R:90},
 {n:'bal',k:'swing',px:235,pz:540,L:90,a0:0,a1:Math.PI/2,y0:0,h:215,t:3.5,col:0x4a4f52,c:[280,525],od:0,R:120},
 {n:'bed',k:'slide',x0:403,z0:259.5,x1:313,z1:259.5,L:92,y0:0,h:212,t:3.5,col:0x6b5846,c:[403,264],od:0,R:125}
];
DOORS.forEach(d=>d.o=d.od);
function doorPose(d){const m=d.mesh;if(!m)return;const o=d.o,e=o*o*(3-2*o);
 if(d.k==='swing'){const a=d.a0+(d.a1-d.a0)*e;m.position.set(d.px,0,d.pz);m.rotation.y=-a;}
 else{m.position.set(d.x0+(d.x1-d.x0)*e,0,d.z0+(d.z1-d.z0)*e);m.rotation.y=0;}}
function buildDoors(g){for(const d of DOORS){const hh=Math.min(d.h,CUT-d.y0);if(hh<=0){d.mesh=null;continue;}
 const mat=d.glass?new THREE.MeshStandardMaterial({color:0xbfe3f5,transparent:true,opacity:.35,roughness:.1,metalness:.2}):M(d.col);
 const box=new THREE.Mesh(new THREE.BoxGeometry(d.L,hh,d.t),mat);box.castShadow=!d.glass;
 const gr=new THREE.Group();
 if(d.k==='swing'){box.position.set(d.L/2,d.y0+hh/2,0);}else{box.position.set(0,d.y0+hh/2,0);}
 gr.add(box);if(d.glass){const fm=M(0x3b8bbd);const f=new THREE.Mesh(new THREE.BoxGeometry(d.L,2.5,d.t+1),fm);f.position.set(d.L/2,d.y0+hh-1.2,0);const f2=f.clone();f2.position.y=d.y0+1.2;const f3=new THREE.Mesh(new THREE.BoxGeometry(2.5,hh,d.t+1),fm);f3.position.set(d.L-1.2,d.y0+hh/2,0);gr.add(f,f2,f3);}
 d.mesh=gr;g.add(gr);doorPose(d);}}
let DOORWALK=false;
function doorsStep(px,pz,dt){for(const d of DOORS){const dist=Math.hypot(px-d.c[0],pz-d.c[1]);const want=dist<(d.R||105)?1:0;d.o+=Math.sign(want-d.o)*Math.min(Math.abs(want-d.o),dt*1.6);doorPose(d);}}
function doorsDefault(){for(const d of DOORS){d.o=d.od;doorPose(d);}}
function buildWalls(cut){CUT=cut;EXT.visible=cut>=260;COLW.length=0;while(wallG.children.length){const c=wallG.children.pop();c.traverse&&c.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
 const g=wallG,T=9,I=12;
 // exterior north (y=0): windows moved to clear the partitions
 const wTop=[{a:15,b:120,s:95,t:200},{a:140,b:245,s:95,t:200},{a:320,b:410,s:95,t:225},{a:490,b:600,s:90,t:230}];
 wall(g,true,0,-T/2,W+T/2,T,wTop);
 wTop.forEach(o=>{pane(g,true,0,o.a,o.b,o.s,o.t);frame(g,true,0,o.a,o.b,o.s,o.t,0x555555);});
 // south (y=540)
 const wBot=[{a:10,b:90,s:0,t:215},{a:235,b:325,s:0,t:215},{a:340,b:650,s:0,t:240}];
 wall(g,true,D,-T/2,W+T/2,T,wBot);
 pane(g,true,D,340,650,0,240);frame(g,true,D,340,650,0,240,0x3d4348);
 for(let x=444;x<650;x+=103)pane(g,true,D,x-1,x+1,0,240);
 wall(g,false,0,-T/2,D+T/2,T,[]);wall(g,false,W,-T/2,D+T/2,T,[]);
 // interior partitions, 12 cm thick (v50 plan)
 wall(g,false,266,0,263,I,[{a:183,b:263,s:0,t:220}]);          // bedroom | dressing (80 opening, no door)
 wall(g,false,464,0,263,I,[{a:188,b:263,s:0,t:215}]);          // dressing | bath (bath door 75)
 const wB=[{a:358,b:448,s:0,t:215},{a:30,b:108,s:188,t:232},{a:112,b:190,s:188,t:232}];
 wall(g,true,269,0,W,I,wB);wB.slice(1).forEach(o=>{pane(g,true,269,o.a,o.b,o.s,o.t);frame(g,true,269,o.a,o.b,o.s,o.t,0x8a7458);});             // north block | study + living (sliding door 90)
 const wS=[{a:232,b:326,s:188,t:232}];wall(g,true,426,0,342,I,wS);wS.forEach(o=>{pane(g,true,426,o.a,o.b,o.s,o.t);frame(g,true,426,o.a,o.b,o.s,o.t,0x8a7458);});                                    // study | genkan
 wall(g,false,336,432,540,I,[{a:450,b:530,s:0,t:215}]);        // genkan | living (door 80)
 // green accent wall = TV wall (east), z275-540
 if(CUT>0){const gh=Math.min(240,CUT);const gp=new THREE.Mesh(new THREE.BoxGeometry(.9,gh,265),M(0x6f9276));gp.position.set(654.8,gh/2,407.5);gp.receiveShadow=true;g.add(gp);}
 // AC indoor units (bedroom on south partition, living on north partition) + bath heater
 {const am=M(0xf4f6f8);const a1=new THREE.Mesh(new THREE.BoxGeometry(85,28,20),am);a1.position.set(197.5,221,14.5);if(CUT>=235)g.add(a1);
  const a2=new THREE.Mesh(new THREE.BoxGeometry(85,28,20),am);a2.position.set(504,244,285);if(CUT>=235)g.add(a2);
  const hm=new THREE.Mesh(new THREE.BoxGeometry(34,6,30),M(0xfff3b0));hm.position.set(565,252,150);if(CUT>=255)g.add(hm);}
 COLW.push([340,537,650,543],[0,540,242,830],[0,538,90,542]);
 buildDoors(g);
}

// ===== furniture (v50 plan)
const OAKD=M(0xcaa87c),OAKL=M(0xdcc39a),WHITE=M(0xf6f4ef),CREAM=M(0xf1ecdf),SAGE=M(0x93a88f),GREYF=M(0xaab0b5),DARK=M(0x2d3236),LINEN=M(0xe9e1d3);
function rrPath(p,w,d,r){p.moveTo(-w/2+r,-d/2);p.lineTo(w/2-r,-d/2);p.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);p.lineTo(w/2,d/2-r);p.quadraticCurveTo(w/2,d/2,w/2-r,d/2);p.lineTo(-w/2+r,d/2);p.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r);p.lineTo(-w/2,-d/2+r);p.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2);return p;}
(function furniture(){
 const MET=()=>M(0xb5b5b5,{metalness:.8,roughness:.3}),MIR=M(0xdbeaf3,{roughness:.1,metalness:.5}),DRW=M(0xe6dccb),GRV=M(0xb79a6d);
 const PAL=[['#e8dcc8','#c97b5a','#5a7d93','#2f3e46'],['#f2ede4','#9db89d','#d9a441','#7a5a3a'],['#dde6ea','#3a5a78','#e08a9a','#f4efe7'],['#efe6d6','#b5651d','#6f9276','#2d3236'],['#e9e4da','#8aa4b0','#c9a27a','#5a4636']];
 const artTex=(seed,w,h)=>{const r=rnd(seed*13+5),p=PAL[seed%PAL.length];return canvasTex(192,Math.max(64,Math.round(192*h/w)),(g,W_,H_)=>{g.fillStyle=p[0];g.fillRect(0,0,W_,H_);
  const kind=seed%3;
  if(kind===0){for(let i=0;i<5;i++){g.fillStyle=p[1+i%3];g.globalAlpha=.85;g.beginPath();g.ellipse(r()*W_,r()*H_,20+r()*50,15+r()*40,r()*3,0,7);g.fill();}g.globalAlpha=1;}
  else if(kind===1){for(let i=0;i<4;i++){g.fillStyle=p[1+i%3];g.fillRect(r()*W_*.6,r()*H_*.6,W_*(.2+r()*.35),H_*(.15+r()*.3));}g.strokeStyle=p[3];g.lineWidth=2;g.beginPath();g.moveTo(0,H_*(.3+r()*.4));g.lineTo(W_,H_*(.3+r()*.4));g.stroke();}
  else{g.fillStyle=p[2];g.fillRect(0,H_*.62,W_,H_*.38);g.fillStyle=p[1];g.beginPath();g.arc(W_*(.3+r()*.4),H_*.35,Math.min(W_,H_)*.2,0,7);g.fill();g.fillStyle=p[3];g.beginPath();g.moveTo(0,H_*.62);for(let x=0;x<=W_;x+=16)g.lineTo(x,H_*(.5+r()*.12));g.lineTo(W_,H_*.62);g.fill();}
 },1,1);};
 const art=(x,y,z,w,h,face,seed,fc)=>{const ex=face==='+x'||face==='-x';const sg=(face==='+x'||face==='+z')?1:-1;
  const fr=new THREE.Mesh(new THREE.BoxGeometry(ex?2.5:w+4,h+4,ex?w+4:2.5),M(fc||0x2b2b2b));
  const cv=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:artTex(seed,w,h),roughness:.9}));
  if(ex){fr.position.set(x+sg*1.25,y,z);cv.position.set(x+sg*2.56,y,z);cv.rotation.y=sg*Math.PI/2;}
  else{fr.position.set(x,y,z+sg*1.25);cv.position.set(x,y,z+sg*2.56);cv.rotation.y=sg>0?0:Math.PI;}
  fr.castShadow=false;world.add(fr,cv);};
 const pegTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#d8c9a8';g.fillRect(0,0,w,h);g.fillStyle='rgba(60,45,30,.75)';for(let y=8;y<h;y+=16)for(let x=8;x<w;x+=16){g.beginPath();g.arc(x,y,2.2,0,7);g.fill();}},1,1);
 const disk=(x,y,z,r,mat)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,24),mat);m.rotation.z=Math.PI/2;m.position.set(x,y,z);world.add(m);return m;};

 // ---------- bedroom 260x263: bed head on west wall
 box(0,33,6,215,100,M(0x8d7a68),0);
 rbox(6,33,188,215,38,M(0xcfc6b8),0,3);rbox(8,35,186,213,18,M(0xfbf8f2),38,8);rbox(70,35,186,213,19,M(0xe6dccb),38,8);
 rbox(10,46,40,116,12,M(0xa5b7bd),56,6);rbox(10,132,40,202,12,M(0x9bb09a),56,6);
 for(const [z0,z1] of [[37,122],[126,211]]){box(188,z0,189.4,z1,31,M(0xe9e0cf),3);box(189.4,z0+30,190.8,z1-30,2.6,MET(),28);box(188,z0,189.6,z0+1,31,GRV,3);}
 box(0,1,38,32,48,M(0xf4efe7),0);box(0,217,38,255,48,M(0xf4efe7),0);cyl(19,16,8,10,M(0xfff3d0),48);cyl(19,236,8,10,M(0xfff3d0),48);
 // ---------- dressing room 186x263
 // vanity: wall-to-wall counter on slim end panels (no cabinet below), boxes tucked underneath, portable organizers on top
 box(272,0,458,45,3,M(0xf0ede6),72);box(272,0,276,45,72,M(0xf3ece0),0);box(454,0,458,45,72,M(0xf3ece0),0);
 rbox(280,6,320,40,22,M(0xd8c7a8),0,3);rbox(283,9,317,37,16,M(0xe9e1d3),22,3);rbox(412,8,450,40,24,M(0xc9b79a),0,3);rbox(415,11,447,36,18,M(0xe3d3b8),24,3);
 rbox(410,6,440,22,14,M(0xe6dccb),0,2);cyl(300,26,12,20,M(0xc9b48a),0,undefined,16);
 for(const [bx0,bx1] of [[282,318],[414,448]])box(bx0,39.2,bx1,40,3,M(0x8a7458),10);
 {const acr=new THREE.MeshStandardMaterial({color:0xdff0f4,transparent:true,opacity:.5,roughness:.15});
  const tower=(x0,x1)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,34,26),acr);m.position.set((x0+x1)/2,92,22);m.castShadow=true;world.add(m);for(const yy of [86,97])box(x0+1,35,x1-1,35.8,.8,M(0x8aa3ad),yy);for(let k=0;k<4;k++)cyl(x0+5+k*5,22,1.1,8,M([0xc0392b,0xe08a9a,0xb5651d,0x8a3a4a][k]),109);};
  tower(282,310);tower(426,454);
  box(313,8,327,28,1.5,M(0xe8dcc9),75);[[317,14,0xd9b072,12],[322,14,0xe0a8b0,9],[319,22,0x9db89d,11]].forEach(a=>cyl(a[0],a[1],2.2,a[3],M(a[2]),76.5));
  cyl(338,30,3.5,9,WHITE,75);for(const dz of [-1.2,0,1.2])cyl(338+dz,30+dz*.4,.35,8,M(0x333333),84);
  // jewelry tree + ring tray
  cyl(412,22,8,1.4,M(0xe8dcc9),75);cyl(412,22,.9,42,MET(),76);[[0,106,9],[1,97,11],[2,88,13]].forEach(a=>{const d=cyl(412,22,a[2],.8,acr,a[1]);for(let k=0;k<4;k++){const t=new THREE.Mesh(new THREE.TorusGeometry(1.6,.5,6,12),M(0xd9b072,{metalness:.7,roughness:.3}));t.position.set(412+Math.cos(k*1.6)*(a[2]-3),a[1]+1.4,22+Math.sin(k*1.6)*(a[2]-3));world.add(t);}});
  box(380,8,402,24,1.2,M(0xe8dcc9),75);[[386,16],[392,16],[398,16]].forEach(a=>{const t=new THREE.Mesh(new THREE.TorusGeometry(2,.6,6,12),M(0xd9b072,{metalness:.7,roughness:.3}));t.rotation.x=Math.PI/2;t.position.set(a[0],77,a[1]);world.add(t);});
  const dm=new THREE.Mesh(new THREE.CylinderGeometry(15,15,1.6,36),M(0xe9f1f6,{metalness:.1,roughness:.08}));dm.rotation.x=Math.PI/2;dm.position.set(365,95,10);world.add(dm);
  const rg=new THREE.Mesh(new THREE.TorusGeometry(15.5,.9,8,36),new THREE.MeshBasicMaterial({color:0xfff0c8}));rg.position.set(365,95,11);world.add(rg);cyl(365,10,.9,20,MET(),75);}
 cyl(365,66,17,3,M(0xf1e6d3),44);cyl(365,66,16,41,M(0xe3d3b8),3);
 // wardrobes: 3 bays x 44 each side (z50-182); upper part open (hanging + shelves), lower part drawers
 {const WARD=(xb,dir,west)=>{const X=u=>xb+dir*u;const bx=(u0,u1,z0,z1,h,mat,y0)=>{const a=X(u0),b=X(u1);return box(Math.min(a,b),z0,Math.max(a,b),z1,h,mat,y0||0);};
   const Wd=M(0xe3d1af),IN=M(0xd9c6a2),DR=M(0xe9d9b8),HD=MET(),CL=[0xc9bfae,0x6f8a8f,0xe3d9c6,0x8a6a5a,0x3e4a52,0xd6a7a0,0xa4b49a,0xf0ece2];
   const Z=west?[50,122,180]:[50,92,136,180],C=west?[86]:[72,115,159],hw=west?33:20;
   bx(0,2,50,182,240,IN,0);for(const z of Z)bx(0,60,z,z+2,240,Wd,0);bx(0,60,50,182,3,Wd,237);if(west)bx(0,60,50,182,2,Wd,90);else bx(0,60,92,136,2,Wd,90);
   for(const c of C)for(const y0 of ((west||c===115)?[2,31,60]:[2])){bx(58,60,c-hw,c+hw,27,DR,y0);bx(60,61.4,c-6,c+6,1.4,HD,y0+20);}
   if(west){bx(2,58,52,120,1.5,Wd,150);bx(2,58,52,120,1.5,Wd,195);bx(24,25.5,52,120,1.5,HD,213);
    for(let k=0;k<10;k++)bx(14,38,55+k*6.3,57.6+k*6.3,62,M(CL[(k*3+xb)%8]),148);
    for(let s=0;s<3;s++)bx(8,48,56+s*21,72+s*21,16+((s*7)%9),M(CL[(s+xb)%8]),92);
    for(let s=0;s<3;s++)bx(8,48,56+s*21,72+s*21,18,M(CL[(s*2+3)%8]),152);
    bx(10,50,56,118,20,M(0xc9b48a),197);}
   else{bx(2,58,94,136,1.5,Wd,150);bx(2,58,94,136,1.5,Wd,195);bx(2,58,138,180,1.5,Wd,118);
   bx(24,25.5,52,92,1.5,HD,213);bx(24,25.5,138,180,1.5,HD,213);
   // double-hang bays (z50-92, z136-180): upper rod y213 (clothes y135-211), shelf y118, lower rod y112 (clothes y35-110), one drawer tier at the bottom
   for(let k=0;k<6;k++){bx(14,38,55+k*6.3,57.6+k*6.3,76,M(CL[(k*3+xb)%8]),135);bx(14,38,55+k*6.3,57.6+k*6.3,72,M(CL[(k*5+1)%8]),37);}
   for(let k=0;k<6;k++){bx(14,38,141+k*6.3,143.6+k*6.3,76,M(CL[(k*5+2)%8]),135);bx(14,38,141+k*6.3,143.6+k*6.3,72,M(CL[(k*3+4)%8]),37);}
   bx(2,58,52,92,1.5,Wd,118);bx(24,25.5,52,92,1.5,HD,112);bx(24,25.5,138,180,1.5,HD,112);
   for(let s=0;s<3;s++)bx(8,48,97+s*13,107+s*13,16+((s*7)%9),M(CL[(s+xb)%8]),92);
   for(let s=0;s<3;s++)bx(8,48,97+s*13,107+s*13,18,M(CL[(s*2+3)%8]),152);
   bx(10,50,97,133,20,M(0xc9b48a),197);}};
  WARD(272,1,true);WARD(458,-1,false);
  // dehumidifying electronic closet 60W x 62D x 185H in the south end of the west wardrobe (z122-182); hinge on the south edge (opens ~180deg flat against the side)
  box(272.5,122,334,182,185,M(0xe9e6df),0);box(334,123,335.6,181,181,M(0x2d3236,{roughness:.25}),2);box(335.6,128,336.4,134,150,MET(),20);box(335.6,170,336.6,176,3,M(0x6fd0a0,{emissive:0x2a7a55,emissiveIntensity:.8}),165);box(335.6,150,336.2,172,10,M(0xdfe3e6),165-14);box(272,122,334,182,52,M(0xe3d1af),185);

  COLF.push([272,50,335,182],[398,50,458,182]);}
 // ---------- bath 190x263
 {const s=rrPath(new THREE.Shape(),160,72,26);s.holes.push(rrPath(new THREE.Path(),140,52,20));
  const geo=new THREE.ExtrudeGeometry(s,{depth:50,bevelEnabled:false,curveSegments:24});geo.rotateX(-Math.PI/2);const t=new THREE.Mesh(geo,M(0xfdfdfb,{roughness:.35}));t.position.set(579,0,41);add(t);}
 rbox(510,12,648,68,6,M(0xfdfdfb,{roughness:.35}),0,20);plane(510,12,648,68,6.2,M(0xdde9ef,{roughness:.2}));
 COLF.push([500,4,658,78]);
 cyl(654.4,60,1.2,118,MET(),52);box(640,59,654.4,61,2,MET(),168);cyl(640,60,9,1.5,MET(),166);cyl(654.4,60,2.8,6,MET(),95);
 cyl(600,118,5,.4,M(0x999999),.35);
 for(const y of [60,100,140]){box(472,4,498,84,2,OAKL,y);cyl(480,20,3,12,M(0xd8c7a8),y+2);cyl(488,50,2.5,10,M(0x9db89d),y+2);cyl(482,72,3,9,M(0xf2f0ea),y+2);}
 // floating vanity 90x46 with vessel basin and mirror
 box(470,95,516,185,22,WHITE,50);box(470,95,516,185,3,M(0xf0ede6),72);cyl(493,140,17,10,M(0xfbfdff),75);cyl(473,140,1.6,16,MET(),75);box(516,125,517.4,155,2,MET(),64);
 box(470,102,485,178,90,WHITE,105);box(485,102,486.4,178,90,MIR,105);box(485.5,139.6,487,140.4,90,M(0xb5b5b5),105);box(470,102,486.6,103.4,1.6,MET(),105);
 // 5.1 side surrounds (wireless): north = wall mount on the partition, south = floor stand in front of the window
 {const sm=M(0x2b2f33);box(468,275,486,290,22,sm,112);disk(477,0,0,0,sm);const t=new THREE.Mesh(new THREE.CylinderGeometry(5,5,1,20),M(0x23282b));t.rotation.x=Math.PI/2;t.position.set(477,123,290.5);world.add(t);
  cyl(477,527,10,1.5,MET(),2);cyl(477,527,1.4,100,MET(),3.5);box(468,520,486,535,22,sm,103.5);const t2=new THREE.Mesh(new THREE.CylinderGeometry(5,5,1,20),M(0x23282b));t2.rotation.x=Math.PI/2;t2.position.set(477,114.5,519.5);world.add(t2);COLF.push([466,518,488,537]);}
 // stick vacuum on a wall dock, living SE corner of the TV wall
 {const vm=M(0x2d3236),vo=M(0xe3d3b8);box(653.6,526,655.5,536,24,vm,92);cyl(650,531,2.2,100,vo,8);cyl(650,531,3.6,30,vm,70);box(646,527,654,535,3,vm,4);cyl(650,531,3,10,M(0x6fd0a0,{emissive:0x2a7a55,emissiveIntensity:.8}),46);box(644,528,652,534,4,vm,6);}
 // wall-hung toilet on east wall
 rbox(590,160,640,198,34,WHITE,10,16);cyl(615,179,18,2.5,M(0xe8e8e6),44);box(654.6,166,655.5,192,16,MET(),100);
 box(611.5,223,655.5,263,90,M(0xe6dccb),0);
 // ---------- study (west, z275-420)
 box(3,278,203,338,4,M(0xdcc39a),70);box(3,278,7,338,70,OAKL,0);box(199,278,203,338,70,OAKL,0);box(101,278,105,338,70,OAKL,0);box(7,278,199,282,40,M(0xcdb283),30);box(3,278,203,298,2,M(0xcdb283),135);box(3,278,7,298,37,M(0xcdb283),135);box(199,278,203,298,37,M(0xcdb283),135);
 
 box(45,285,95,287,32,DARK,74);box(25,315,65,331,1.4,M(0xf0efec),74);
 {const lb=M(0xcfd4d8);box(131,313,163,335,1.6,lb,74);const sc=new THREE.Mesh(new THREE.BoxGeometry(32,21,1),new THREE.MeshStandardMaterial({color:0x23282b,roughness:.4}));sc.position.set(147,74+1.6+9.5,313.5);sc.rotation.x=-.28;sc.castShadow=true;world.add(sc);
  cyl(193,291,5,1.5,M(0x333333),74);cyl(193,291,.8,24,M(0x333333),74);box(177,295,193,297,1.2,M(0x333333),96);cyl(177,296,4,2.5,M(0xfff3b0),94);
  cyl(109,292,3.5,9,M(0x4a5156),74);cyl(107,311,3.2,8,WHITE,74);box(167,317,187,332,.6,M(0xfff6a8),74);}
 {const chair=(cx,cz)=>{const bk=M(0x2f3437),bm=M(0x4a5156);cyl(cx,cz,26,3,bk,5,undefined,5);cyl(cx,cz,3,30,M(0x666666),8);box(cx-22,cz-20,cx+22,cz+20,6,bk,44);box(cx-20,cz+14,cx+20,cz+18,60,bm,48);box(cx-22,cz+14,cx+22,cz+20,10,bk,44);box(cx-12,cz+14,cx+12,cz+20,26,bk,92);box(cx-26,cz-14,cx-22,cz+12,3,bk,66);box(cx+22,cz-14,cx+26,cz+12,3,bk,66);};
  chair(55,372);
  const bg=M(0xe3d3b8),wh=M(0xf6f4ef);cyl(150,372,24,3,wh,5,undefined,5);cyl(150,372,3,32,M(0xb5b5b5,{metalness:.6}),8);cyl(150,372,22,6,bg,40);
  const bk=new THREE.Mesh(new THREE.CylinderGeometry(31,31,36,32,1,true,-1.25,2.5),new THREE.MeshStandardMaterial({color:0xe3d3b8,roughness:.8,side:THREE.DoubleSide}));bk.position.set(150,70,372);bk.castShadow=true;world.add(bk);cyl(150,372,22,8,bg,47);}
 // display cabinet: 2 bays (87 wide) x 220 high: 4 glass tiers on top, 2 deep drawers below; third bay left free for an art piece
 {const wd=M(0xf3ece0),X0=206,X1=293,Z0=278,Z1=318;
  box(X0,Z0,X1,Z1,70,wd,0);box(X0,Z0,X1,Z0+2,150,M(0xdcd2bd),70);box(X0,Z0,X0+3,Z1,150,wd,70);box(X1-3,Z0,X1,Z1,150,wd,70);box(249,Z0,252,Z1,150,wd,70);box(X0,Z0,X1,Z1,3,wd,217);
  for(const y of [107,144,181])box(X0+3,Z0+2,X1-3,Z1-2,1.5,M(0xdbeaf3),y);
  for(const y0 of [2,36]){box(X0+1,Z1,X1-1,Z1+1,31,M(0xe9e0cf),y0);box(X0+30,Z1+1,X1-30,Z1+2.4,1.6,MET(),y0+23);}
  const gm=new THREE.Mesh(new THREE.BoxGeometry(X1-X0-6,147,1),glassM());gm.position.set((X0+X1)/2,143.5,Z1+.5);world.add(gm);
  for(let t=0;t<4;t++){const yb=72+t*37;cyl(222,298,4,12-(t%2)*3,M([0xd9a06a,0x6e8fb3,0x9db89d,0xe6c9a0][t]),yb);cyl(270,298,3.5+(t%2),9+t*2,M([0xe0a8b0,0xf2f0ea,0x8a7458,0xb5651d][t]),yb);box(236,288,256,306,6,M(0xe9e0cf),yb);}
  box(298,284,330,312,85,M(0xf6f4ef),0);const sp=new THREE.Mesh(new THREE.SphereGeometry(10,24,16),M(0xd9a441,{metalness:.5,roughness:.35}));sp.position.set(314,97,298);sp.castShadow=true;world.add(sp);
  const tk=new THREE.Mesh(new THREE.TorusGeometry(9,2.2,12,32),M(0x2d3236,{metalness:.3,roughness:.4}));tk.position.set(314,111,298);tk.rotation.x=Math.PI/2;world.add(tk);
  COLF.push([206,278,293,318],[298,284,330,312]);}
 // ---------- genkan: e-closet, shoe cabinet, shoe bench (all north side)
 box(100,432,230,456,216,M(0xe3d3b8),0);box(6,432,100,467,45,OAKL,0);box(6,432,100,467,4,M(0xefe2ca),45);
 // slim tip-out shoe cabinet (24 deep) x100-230; full-length mirror on the free wall x245-295
 box(245,432,295,433.6,160,MIR,20);box(243.5,431.6,296.5,433.8,3,M(0x8a7458),178);box(243.5,431.6,296.5,433.8,3,M(0x8a7458),17);box(243.5,431.6,245,433.8,164,M(0x8a7458),17);box(295,431.6,296.5,433.8,164,M(0x8a7458),17);

 // pegboard above the shoe bench (west end)
 box(6,432,100,433.5,98,M(0xd8c9a8),104);{const pp=new THREE.Mesh(new THREE.PlaneGeometry(94,98),new THREE.MeshStandardMaterial({map:pegTex,roughness:.9}));pp.position.set(53,153,433.7);world.add(pp);}
 for(const [hx,hy] of [[16,185],[32,185],[62,185],[84,185],[22,140],[90,150]]){const h=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,7,8),MET());h.rotation.x=Math.PI/2;h.position.set(hx,hy,437);world.add(h);}
 box(17,434,47,440,38,M(0x8a7458),128);cyl(32,436,3,8,M(0x333333),166);                 // tote bag
 cyl(66,436,1.3,64,M(0x2a3a4a),121);box(62,435,70,438,3,M(0x2a3a4a),184);                 // umbrella
 cyl(84,436,5,5,M(0x3e4a52),180);box(82,434,96,437.5,2,M(0xc0392b),152);                  // cap + key tag
 box(50,433.8,93,443,1.8,OAKL,148);cyl(58,438,4,7,M(0x9db89d),149.8);box(68,435,82,441,6,M(0xe9e0cf),149.8);
 box(22,433.8,62,445,1.8,OAKL,110);rbox(26,436,46,443,8,M(0xc9b48a),112,2);box(50,436,60,443,4,M(0xe9e1d3),112);
 
 for(const x of [36,66])box(x,467,x+1,467.8,40,M(0xa88b5e),3);
 // helmet shelf at the top of the pegboard (bottom y195 = 50cm above a seated head), 30 deep, two helmets
 box(8,433.5,98,463.5,2.5,OAKL,195);for(const hx of [34,72]){const hm=new THREE.Mesh(new THREE.SphereGeometry(13.5,20,14),M(hx<50?0x2d3236:0xdcdad2,{roughness:.35}));hm.scale.set(1.05,.95,1.2);hm.position.set(hx,208.5,448);hm.castShadow=true;world.add(hm);box(hx-9,456,hx+9,462,10,M(0x1a1a1a,{roughness:.2}),202);}box(100,456,101,456.8,212,GRV,2);box(165,456,166,456.8,212,GRV,2);box(230,456,231,456.8,212,GRV,2);for(const x of [112,176])box(x,456,x+40,457.4,2.4,MET(),105);
 // ---------- living (east)
 // north bookshelf 80 wide: lower = ONE closed storage bay, upper = open shelves with books
 box(620,278,655,358,112,M(0xd8c7a8),0);box(619.6,280,620.4,356,106,M(0xcfba94),3);box(619,347,621,349,32,MET(),50);
 box(653,278,655,358,113,OAKD,112);box(620,278,655,280,113,OAKD,112);box(620,356,655,358,113,OAKD,112);box(620,278,655,358,2,OAKD,223);
 for(const y of [112,142,172,202])box(620,280,653,356,2,M(0xb99a70),y);
 {const r=rnd(77),BC=[0xc0b8a8,0x8a9a8a,0xa86a4a,0x5a6e80,0xd9c9a8,0x3e4a52,0xb08a5a,0x7a8f7a,0xd8d0c2,0x9a4a3a,0xe3d3b8,0x6a5a7a];
  [114,144,174,204].forEach((yb,si)=>{let zc=282;const top=si===3,mx=top?15:23;while(zc<350){if(!top&&si===1&&zc>312&&zc<326){zc=326;continue;}if(si===0&&zc>298&&zc<350){zc=350;continue;}
    const w=2+r()*2.8,h=(top?11:17)+r()*(mx-(top?11:17)),d=18+r()*3;if(zc+w>354)break;box(651-d,zc,651,zc+w,h,M(BC[(r()*BC.length)|0]),yb);zc+=w+(r()<.12?3:.15);}});
  cyl(636,319,6,9,M(0xf2f0ea),144);plant(636,319,3,153);
  cyl(640,338,5,16,M(0xdbeaf3,{roughness:.1}),204);box(628,300,650,303,12,M(0x8a7458),204);box(628,290,650,293,12,M(0xe9e0cf),204);}
 COLF.push([620,278,655,358]);
 // TV cabinet extended over the old vacuum position (z360-520); vinyl turntable in the middle, a speaker at each end
 box(611,360,655,520,50,M(0xe6d6b8),0);box(611,360,655,520,2,OAKL,50);for(const zz of [400,440,480])box(610.6,zz-.4,611.4,zz+.4,46,GRV,2);
 // 5.1: slim sub behind the north grille door, AVR behind the middle door (vent slots), center speaker under the TV
 box(610.5,364,611.3,396,28,DARK,10);for(let k=0;k<6;k++)box(610.3,368+k*5,610.9,370+k*5,22,M(0x555a60),13);box(610.5,408,611.3,432,3,DARK,24);for(let k=0;k<5;k++)box(610.3,410+k*4.5,610.9,411.5+k*4.5,2,M(0x555a60),24);cyl(610.3,421,1.2,1.2,M(0x6fd0a0,{emissive:0x2a7a55,emissiveIntensity:.8}),40);
 {const cs=M(0x2b2f33);box(628,410,650,470,17,cs,52);disk(627.6,60,425,5,M(0x23282b));disk(627.6,60,455,5,M(0x23282b));disk(627.5,60,440,2.2,M(0x7a7a7a));box(628,410,630,470,17,M(0x1d2023),52);}
 box(610.7,484,611.5,516,18,DARK,6);cyl(597,500,16,8,M(0x3a4044),2);cyl(597,500,14,1.2,M(0x23282b),10);cyl(604,500,2.5,.8,M(0x9db89d),10.2);
 box(649,388,653,492,63,DARK,72);
 box(621,303,654,345,10,M(0x3a3226),114);cyl(634,324,14,1.2,M(0x23282b),124);cyl(634,324,13.4,.7,M(0x111111),125.2);cyl(634,324,4,.9,M(0xc0392b),125.9);box(641,336,650,338,1,MET(),126);cyl(647,339,2,4,MET(),125);
 for(const zc of [375,505]){box(626,zc-11,650,zc+11,36,M(0x4a3a2c),52);disk(625.6,66,zc,7,M(0x23282b));disk(625.5,80,zc,2.6,M(0x6a6a6a));}
 // ---------- vacuum cabinet moved to the genkan (see below)
 // two-seater sofa 150x90 facing east (TV wall)
 rbox(430,345,520,495,40,M(0x6f8a6a),0,8);rbox(430,350,452,490,85,M(0x5f7a5b),0,6);rbox(452,358,518,420,12,M(0x7f9c7a),40,6);rbox(452,420,518,482,12,M(0x7f9c7a),40,6);
 rbox(452,345,520,358,58,M(0x6f8a6a),0,6);rbox(452,482,520,495,58,M(0x6f8a6a),0,6);const pil=rbox(456,362,482,388,26,M(0xb97f5e),52,4);pil.rotation.y=.3;
 // reading chair (DYVLINGE) NE corner next to the bookshelf + floor lamp
 {const cc=0xd8cbb0,cm=M(cc);cyl(582,310,26,2,M(0xb5b5b5,{metalness:.7}),3,undefined,5);cyl(582,310,3,20,M(0xb5b5b5,{metalness:.7}),5);
  rbox(548,280,617,341,12,cm,31,12);
  const bk=new THREE.Mesh(new THREE.CylinderGeometry(33,33,40,32,1,true,Math.PI-1.5,3),new THREE.MeshStandardMaterial({color:cc,roughness:.95,side:THREE.DoubleSide}));bk.position.set(582,48,311);bk.castShadow=true;world.add(bk);
  rbox(552,281,612,291,28,cm,44,5);}
 {const lm=M(0x444444,{metalness:.5,roughness:.4});cyl(531,293,11,2,lm,0);cyl(531,293,1.2,148,lm,2);const sh=new THREE.Mesh(new THREE.CylinderGeometry(8,12,20,24,1,true),new THREE.MeshStandardMaterial({color:0xfff1d6,emissive:0xffe2a8,emissiveIntensity:.5,side:THREE.DoubleSide,roughness:.9}));sh.position.set(531,160,293);world.add(sh);}
 plant(575,515,11);plant(612,520,8);
 // ---------- wall art
 [70,124,178].forEach((z,i)=>art(4.6,160,z,38,56,'+x',i+1,0x3a3226));
 
 art(4.6,150,380,70,50,'+x',2,0xdcc39a);art(314,172,275,34,48,'+z',5,0x2b2b2b);
 
 art(583,165,275,52,72,'+z',10,0x3a3226);
 art(655.5,150,179,28,40,'-x',12,0xdcc39a);
})();


// ===== lighting (night mode + markers)
const NL=new THREE.Group();NL.visible=false;scene.add(NL);
[[250,230,490,16769720,0.8,330],[150,230,350,16773852,1.0,380],[470,230,420,16767392,1.0,460],[531,150,293,16766600,0.35,220],[635,150,420,16763024,0.4,220],[120,230,125,16767392,0.85,380],[365,230,130,16773852,0.9,300],[565,230,130,16773852,0.9,300],[19,70,16,16766600,0.3,180],[19,70,236,16766600,0.3,180],[365,110,40,16773852,0.6,200],[270,150,298,16773852,0.5,200]].forEach(a=>{const l=new THREE.PointLight(a[3],a[4],a[5],1.2);l.position.set(a[0],a[1],a[2]);NL.add(l);});
const MK=new THREE.Group();MK.visible=false;scene.add(MK);
const mkd=(x,z,r,c)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,32),new THREE.MeshBasicMaterial({color:c}));m.rotation.x=-Math.PI/2;m.position.set(x,118,z);MK.add(m);const q=new THREE.Mesh(new THREE.RingGeometry(r,r+2,32),new THREE.MeshBasicMaterial({color:0x7a5a00}));q.rotation.x=-Math.PI/2;q.position.set(x,118.2,z);MK.add(q);};
[[250,490,0,22],[150,350,0,24],[470,420,0,32],[120,125,0,30],[365,130,0,16]].forEach(p=>mkd(p[0],p[1],p[3]*.5,0xffc233));[[19,16],[19,236],[365,40],[565,100]].forEach(p=>mkd(p[0],p[1],5,0xffc233));
// light strips as emissive bars (visible in night views)
const strips=[[208,279,291,283,218],[345,8,385,12,120],[471,100,473,180,170],[622,282,626,520,228],[2,40,6,210,108],[345,533,650,537,238]];
const SG=new THREE.Group();SG.visible=false;scene.add(SG);
strips.forEach(a=>{const w=a[2]-a[0],d=a[3]-a[1];const m=new THREE.Mesh(new THREE.BoxGeometry(w,2,d),new THREE.MeshBasicMaterial({color:0xffd27a}));m.position.set(a[0]+w/2,a[4],a[1]+d/2);SG.add(m);});
let nightNow=false;function setNight(on){nightNow=on;setExt(on);NL.visible=on;SG.visible=on;hemi.intensity=on?.12:.55;sun.intensity=on?0:.6;scene.background=new THREE.Color(on?0x1d1c20:0xe4e2dd);}
window.setNight=setNight;


// ===== exterior scenery (balcony, street, neighbours, hills, sky)
const EXT=new THREE.Group();scene.add(EXT);const EXM=[];
function XM(day,night,dmap,nmap){const m=new THREE.MeshBasicMaterial({color:day,map:dmap||null});EXM.push({m,day,night,dmap:dmap||null,nmap:nmap||null});return m;}
function setExt(on){for(const e of EXM){e.m.color.setHex(on?e.night:e.day);e.m.map=on?(e.nmap||e.dmap):e.dmap;e.m.needsUpdate=true;}
 skyM.map=on?skyN:skyD;skyM.needsUpdate=true;}
function rnd(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function mkTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
// sky
const skyD=mkTex(512,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5d9fdc');gr.addColorStop(.5,'#a9d0ee');gr.addColorStop(.62,'#e3f0f7');gr.addColorStop(1,'#e3f0f7');g.fillStyle=gr;g.fillRect(0,0,w,h);const r=rnd(7);g.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<26;i++){const x=r()*w,y=h*(.28+r()*.22),rx=20+r()*50;for(let k=0;k<5;k++){g.beginPath();g.ellipse(x+k*rx*.4,y+(r()-.5)*8,rx*.6,rx*.2,0,0,7);g.fill();}}});
const skyN=mkTex(512,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#070b24');gr.addColorStop(.55,'#1b2350');gr.addColorStop(.64,'#3b3f6a');gr.addColorStop(1,'#3b3f6a');g.fillStyle=gr;g.fillRect(0,0,w,h);const r=rnd(3);g.fillStyle='#fff';for(let i=0;i<140;i++){g.globalAlpha=.4+r()*.6;g.fillRect(r()*w,r()*h*.55,1.6,1.6);}g.globalAlpha=1;g.fillStyle='#fffbe0';g.beginPath();g.arc(w*.3,h*.2,10,0,7);g.fill();});
const skyM=new THREE.MeshBasicMaterial({map:skyD,side:THREE.BackSide,depthWrite:false});
const sky=new THREE.Mesh(new THREE.SphereGeometry(7500,32,16),skyM);sky.position.set(330,0,270);sky.renderOrder=-1;EXT.add(sky);
const GY=-650;
const gnd=new THREE.Mesh(new THREE.PlaneGeometry(16000,16000),XM(0x7fa859,0x1a2a1c));gnd.rotation.x=-Math.PI/2;gnd.position.set(330,GY,270);EXT.add(gnd);
function xbox(x0,x1,y0,y1,z0,z1,day,night,mats){const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mats||XM(day,night));m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);EXT.add(m);return m;}
const RR=rnd(20261);const rr=(a,b)=>a+RR()*(b-a);
// ---- road (one lane + shoulders), driveway, yard paving
xbox(-4000,4600,GY,GY+1,2110,2550,0x56585c,0x15161b);
xbox(-4000,4600,GY,GY+3,2098,2110,0xcfc9bb,0x2c2d35);xbox(-4000,4600,GY,GY+3,2550,2562,0xcfc9bb,0x2c2d35);
for(let x=-3900;x<4600;x+=260)xbox(x,x+120,GY+1,GY+1.6,2326,2334,0xf2e9a8,0x8a8760);
xbox(380,620,GY,GY+2,990,2110,0xb9b4a8,0x2a2b32);        // driveway


// ---- instanced vegetation
const TR=[],BU=[],FL=[],TK=[];
function tree(x,z,s,y){y=y===undefined?GY:y;TK.push([x,y,z,s]);TR.push([x,y+s*1.9,z,s*(1+RR()*.4),RR()]);}
function bush(x,z,s,y){BU.push([x,(y===undefined?GY:y)+s*.6,z,s,RR()]);}
function flower(x,z,y){FL.push([x,(y===undefined?GY:y)+8,z,rr(5,9),RR()]);}
const GREENS=[0x3f7d3a,0x4f8f45,0x2f6a37,0x66a04e,0x558b3e],FLW=[0xe8467c,0xf2c230,0xffffff,0xb06ad8,0xff8a3d,0xe05a5a];
function buildVeg(){const c=new THREE.Color();
 let im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),XM(0xffffff,0x2b3f33),TR.length);const mt=new THREE.Matrix4();
 TR.forEach((t,i)=>{mt.compose(new THREE.Vector3(t[0],t[1],t[2]),new THREE.Quaternion(),new THREE.Vector3(t[3],t[3]*.85,t[3]));im.setMatrixAt(i,mt);c.setHex(GREENS[(t[4]*GREENS.length)|0]);im.setColorAt(i,c);});EXT.add(im);
 im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.06,.09,1,6),XM(0x6b5441,0x1a1412),TK.length);
 TK.forEach((t,i)=>{mt.compose(new THREE.Vector3(t[0],t[1]+t[3]*.95,t[2]),new THREE.Quaternion(),new THREE.Vector3(t[3],t[3]*1.9,t[3]));im.setMatrixAt(i,mt);});EXT.add(im);
 im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),XM(0xffffff,0x2b3f33),BU.length);
 BU.forEach((t,i)=>{mt.compose(new THREE.Vector3(t[0],t[1],t[2]),new THREE.Quaternion(),new THREE.Vector3(t[3],t[3]*.65,t[3]));im.setMatrixAt(i,mt);c.setHex(GREENS[(t[4]*GREENS.length)|0]);im.setColorAt(i,c);});EXT.add(im);
 im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),XM(0xffffff,0x44444f),FL.length);
 FL.forEach((t,i)=>{mt.compose(new THREE.Vector3(t[0],t[1],t[2]),new THREE.Quaternion(),new THREE.Vector3(t[3],t[3],t[3]));im.setMatrixAt(i,mt);c.setHex(FLW[(t[4]*FLW.length)|0]);im.setColorAt(i,c);});EXT.add(im);}
// ---- sloped sheet-metal roofs (front/back pitch): brick-red / light-green / steel-grey, random per house
const RIB=mkTex(64,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle='#c9c9c9';g.fillRect(i*8,0,2,h);g.fillStyle='#e6e6e6';g.fillRect(i*8+2,0,1,h);}});RIB.wrapS=RIB.wrapT=THREE.RepeatWrapping;RIB.repeat.set(1,1);
const ROOFC=[[0xb5523b,0x2c1714],[0x9fd1a8,0x2b3a2e],[0x8d9399,0x25282b]];
function gableRoof(x0,x1,z0,z1,y,rise,seed){const c=ROOFC[((rnd(seed)()*3)|0)%3],zm=(z0+z1)/2;
 const m=XM(c[0],c[1],RIB,RIB);m.side=THREE.DoubleSide;
 const g=new THREE.BufferGeometry(),w=x1-x0;
 const P=[x0,y,z0, x1,y,z0, x1,y+rise,zm, x0,y+rise,zm,  x0,y+rise,zm, x1,y+rise,zm, x1,y,z1, x0,y,z1];
 const U=[0,0, w/40,0, w/40,1, 0,1,  0,1, w/40,1, w/40,0, 0,0];
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
 EXT.add(new THREE.Mesh(g,m));
 const ge=XM(0xd9d2c3,0x24262e);ge.side=THREE.DoubleSide;
 for(const xx of [x0,x1]){const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute([xx,y,z0+8,xx,y,z1-8,xx,y+rise-4,zm],3));t.setIndex([0,1,2]);EXT.add(new THREE.Mesh(t,ge));}
 xbox(x0-2,x1+2,y+rise,y+rise+5,zm-7,zm+7,0x777b80,0x222427);}
// ---- houses (3 storeys, detached, big yards)
function facade(night,seed,base,floors,cols){const r=rnd(seed);return mkTex(cols*64,floors*72,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let f=0;f<floors;f++){const y=h-(f+1)*72;
  for(let c=0;c<cols;c++){const x=c*64+13,lit=night&&r()<.4;
   if(f===0&&c===0){g.fillStyle=night?'#2a2d36':'#9a9da3';g.fillRect(x-6,y+16,50,56);for(let k=0;k<10;k++){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-6,y+16+k*5.6,50,1);}continue;}
   g.fillStyle=lit?'#ffd98a':(night?'#1a1f30':'#8fb4cc');g.fillRect(x,y+14,38,36);g.fillStyle=night?'#555':'#f1eee6';g.fillRect(x-2,y+50,42,4);
   g.strokeStyle='rgba(60,60,60,.7)';g.lineWidth=1.5;g.beginPath();g.moveTo(x+19,y+14);g.lineTo(x+19,y+50);g.stroke();
   if(f===1&&r()<.5){g.strokeStyle=night?'#777':'#555';g.lineWidth=2;g.strokeRect(x-6,y+40,50,22);}}}
 });}
const BASES=['#efe6d2','#e3d3b6','#f3efe4','#d9d2c3','#ecd9c8','#dfe5d6','#f0e0c0'];
function house(x,z,w,dep,dir,seed,roof){const r=rnd(seed),base=BASES[(r()*BASES.length)|0],cols=Math.max(3,Math.round(w/110)),fl=3,h=fl*330;
 const td=facade(false,seed,base,fl,cols),tn=facade(true,seed,base,fl,cols);
 const side=XM(0xe5dccb,0x24262e),topm=XM(0xb8b3a6,0x1a1c24),front=XM(0xffffff,0x9aa0b8,td,tn);
 const mats=dir<0?[side,side,topm,side,side,front]:[side,side,topm,side,front,side];
 xbox(x,x+w,GY,GY+h,z,z+dep,0,0,mats);
 gableRoof(x,x+w,z-30,z+dep+30,GY+h,110,seed*3+1);
 // yard in front: wall + trees/flowers
 const zf=dir<0?z-20:z+dep+20;const sgn=dir<0?-1:1;
 for(let k=0;k<5+((r()*4)|0);k++)tree(x-150+r()*(w+300),zf+sgn*(100+r()*450),rr(65,115));
 for(let k=0;k<8;k++)bush(x-100+r()*(w+200),zf+sgn*(40+r()*300),rr(35,60));
 for(let k=0;k<28;k++)flower(x+r()*w,zf+sgn*(20+r()*120));
}
// across the road (3 houses) + a few down the street
for(let k=-2;k<=3;k++)house(k*660,3130,660,700,-1,100+k+10,((k*7)&1)?1:0);
// side neighbours on our row (large gaps)

const EXTW=[0xc9c2b2,0x24262e],EXTR=[0xb2ada0,0x1e2026];
// ---- our row (連棟 / attached): neighbours on both sides share party walls; each has 3 floors, a balcony per floor, a 1F rear extension, a front yard
function rowHouse(x,seed){const r=rnd(seed),base=BASES[(r()*BASES.length)|0],cols=6;
 const td=facade(false,seed,base,3,cols),tn=facade(true,seed,base,3,cols),side=XM(0xe5dccb,0x24262e),topm=XM(0xb8b3a6,0x1a1c24),front=XM(0xffffff,0x9aa0b8,td,tn);
 xbox(x,x+660,GY,GY+933,0,540,0,0,[side,side,topm,side,side,front].map((m,i)=>i===4?front:m));
 gableRoof(x,x+660,-40,1010,GY+933,150,seed);
 {const y0=GY+647;const td2=facade(false,seed+5,base,2,cols),tn2=facade(true,seed+5,base,2,cols),fr2=XM(0xffffff,0x9aa0b8,td2,tn2);xbox(x,x+660,GY,y0,540,990,0,0,[side,side,topm,side,fr2,side]);
  xbox(x,x+660,y0,y0+15,540,990,0xcfc8b8,0x2e3038);xbox(x,x+660,y0+15,y0+80,975,990,0xe4dccb,0x2a2b32);for(let xx=x+10;xx<x+660;xx+=18)xbox(xx,xx+2,y0+80,y0+110,980,984,0x3c4146,0x15171a);
  xbox(x,x+8,y0,GY+933,540,990,0xe4dccb,0x2a2b32);xbox(x+652,x+660,y0,GY+933,540,990,0xe4dccb,0x2a2b32);}
 extBox(x,x+660,-300,0,seed+77);}
for(const k of [-2,-1,1,2,3])rowHouse(k*660,900+k);
// front yards of the whole row (each 660 wide, 1100 deep) with low walls; ours gets the car + lawn
function yard(x0,seed,ours){const r=rnd(seed);xbox(x0+2,x0+658,GY,GY+1.4,990,2090,ours?0x8fbe5e:0x7fae58,0x203222);
 xbox(x0,x0+660,GY,GY+70,2090,2106,0xe4dccb,0x24262e);xbox(x0,x0+8,GY,GY+70,990,2106,0xe4dccb,0x24262e);
 for(let k=0;k<5+((r()*3)|0);k++)tree(x0+60+r()*540,1060+r()*980,rr(70,115));
 for(let k=0;k<12;k++)bush(x0+30+r()*600,1030+r()*1030,rr(32,58));
 for(let k=0;k<50;k++)flower(x0+20+r()*620,1000+r()*1080);
 for(let x=x0+14;x<x0+650;x+=18)if(!(ours&&x>380&&x<620))flower(x,2078);}
for(let k=-2;k<=3;k++)yard(k*660,700+k,k===0);
// rear lane + rear yards, our own front yard, flower beds
for(let k=0;k<70;k++)tree(rr(-2400,3600),rr(2580,3100),rr(70,125));for(let k=0;k<60;k++)bush(rr(-2400,3600),rr(2570,3100),rr(35,60));

// ---- REAR: 防火巷 (200 wide) between back-to-back rows; each row's 1F is extended 300 rearward (kitchen), roofs are flat
function rearFacade(night,seed,base){const r=rnd(seed),floors=3,cols=6;return mkTex(cols*64,floors*72,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let i=0;i<60;i++){g.fillStyle='rgba(90,80,60,'+(r()*.07)+')';g.fillRect(r()*w,r()*h,3+r()*10,20+r()*60);}
 for(let f=0;f<floors;f++){const y=h-(f+1)*72;
  // wide sliding window with steel grille (cells 0-1)
  const lit=night&&r()<.5;g.fillStyle=lit?'#ffd98a':(night?'#1a1f30':'#8fb4cc');g.fillRect(10,y+14,100,38);
  g.strokeStyle='rgba(50,50,50,.85)';g.lineWidth=1.6;g.strokeRect(10,y+14,100,38);for(let k=1;k<7;k++){g.beginPath();g.moveTo(10+k*100/7,y+14);g.lineTo(10+k*100/7,y+52);g.stroke();}g.beginPath();g.moveTo(10,y+33);g.lineTo(110,y+33);g.stroke();
  // small bathroom window (cell 2-3), frosted
  g.fillStyle=(night&&r()<.5)?'#fff0c0':(night?'#2a2f3a':'#c9d6dc');g.fillRect(140,y+22,34,24);g.strokeStyle='#666';g.strokeRect(140,y+22,34,24);
  // AC outdoor unit on bracket (cell 4)
  if(r()<.75){g.fillStyle=night?'#4a4d52':'#dcdfe2';g.fillRect(208,y+34,52,30);g.strokeStyle='#777';g.strokeRect(208,y+34,52,30);g.beginPath();g.arc(228,y+49,10,0,7);g.stroke();g.fillStyle=night?'#222':'#9aa';g.fillRect(205,y+64,58,3);}
  // vertical pipes (cell 5)
  g.fillStyle=night?'#3a3d42':'#8a8f94';g.fillRect(318,y,5,72);g.fillRect(340,y,3,72);
  // laundry pole on top floor
  if(f===2&&r()<.7){g.strokeStyle='#555';g.lineWidth=2;g.beginPath();g.moveTo(150,y+8);g.lineTo(330,y+8);g.stroke();for(let k=0;k<5;k++){g.fillStyle=['#e86a6a','#5b9bd5','#f4f4f4','#f0c64a','#6fbf8a'][(k+seed)%5];g.fillRect(160+k*30,y+10,18,28);}}
  // floor slab line
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y,w,2);}
 });}

const RBASES=['#cfc7b4','#d8cdb8','#c4bfae','#d4c5b0','#bfbcb0'];
xbox(-4000,4600,GY,GY+1.5,-500,-300,0x9a9a94,0x1c1d24);   // alley floor (200 wide)
xbox(-4000,4600,GY+1.5,GY+3,-402,-398,0x6f7478,0x14161a); // drain channel
// our own 1F kitchen extension (x0-660, 300 deep, flat roof w/ parapet)
function extBox(x0,x1,zA,zB,seed){const r=rnd(seed);xbox(x0,x1,GY,GY+330,zA,zB,EXTW[0],EXTW[1]);xbox(x0,x1,GY+330,GY+346,zA,zB,EXTR[0],EXTR[1]);
 xbox(x0-2,x1+2,GY+346,GY+386,zA,zA+8,EXTW[0],EXTW[1]);xbox(x0-2,x1+2,GY+346,GY+386,zB-8,zB,EXTW[0],EXTW[1]);xbox(x0-2,x0+6,GY+346,GY+386,zA,zB,EXTW[0],EXTW[1]);xbox(x1-6,x1+2,GY+346,GY+386,zA,zB,EXTW[0],EXTW[1]);
 // kitchen vent hoods + flex pipes on the rear wall, drain pipe
 for(let k=0;k<2;k++){const vx=x0+80+r()*(x1-x0-160);xbox(vx,vx+34,GY+190,GY+224,zA<zB&&zA>-400?zA-12:zB,zA<zB&&zA>-400?zA:zB+12,0x8a8f94,0x30343a);}
 for(let k=0;k<3;k++){const px=x0+60+r()*(x1-x0-120),zz=(zA>-400?zA-2:zB+2);xbox(px,px+7,GY,GY+346,zz-4,zz+4,0x9a9f94,0x30343a);}
 // pots / buckets on the extension roof
 const pm=XM(0xc86f4a,0x3a2a22),lm=XM(0x4f8a4a,0x15261a);for(let k=0;k<4;k++){const px=x0+40+r()*(x1-x0-80),pz=zA+40+r()*(zB-zA-80);const p=new THREE.Mesh(new THREE.CylinderGeometry(11,8,20,12),pm);p.position.set(px,GY+356,pz);EXT.add(p);const l=new THREE.Mesh(new THREE.IcosahedronGeometry(15,1),lm);l.position.set(px,GY+380,pz);EXT.add(l);}}
extBox(0,660,-300,0,1);
window.__ROOFO=[];{const rc=(x0,x1,y0,y1,z0,z1)=>{const m=xbox(x0,x1,y0,y1,z0,z1,0xd9d2c3,0x2a2b32);window.__ROOFO.push(m);return m;};rc(-2,662,262,282,-10,540);rc(-2,662,282,322,-10,2);rc(-2,6,282,322,-10,540);rc(654,662,282,322,-10,540);rc(-2,662,282,322,534,542);}
// neighbours' back-to-back row (x -2000..2600, each 660 wide): 1F extension z-800..-500, upper floors rise from z=-800 with the same rear details
for(let i=0;i<6;i++){const x=-1320+i*660,w=660,seed=500+i;const r=rnd(seed);
 extBox(x,x+w,-800,-500,seed);
 const td=rearFacade(false,seed,RBASES[(r()*RBASES.length)|0]),tn=rearFacade(true,seed,RBASES[(r()*RBASES.length)|0]);const side=XM(0xc9c2b2,0x24262e),topm=XM(0xaaa69c,0x1a1c24),front=XM(0xffffff,0x9aa0b8,td,tn);
 xbox(x,x+w,GY,GY+933,-1500,-800,0,0,[side,side,topm,side,front,side]);
 gableRoof(x,x+w,-1520,-780,GY+933,115,600+i);
}
// our yard: lawn trees, flower beds, low wall





// parked car on the driveway
xbox(430,570,GY+22,GY+66,1380,1570,0x2c4d7a,0x2c4d7a);xbox(445,555,GY+66,GY+104,1410,1530,0x2c4d7a,0x2c4d7a);xbox(380,620,GY,GY+2,990,2110,0xb9b4a8,0x2a2b32);
// street lamps + utility poles
for(const x of [-400,900,2000]){xbox(x-4,x+4,GY,GY+820,2576,2584,0x555a60,0x20232a);xbox(x-4,x+4,GY+810,GY+818,2480,2584,0x555a60,0x20232a);xbox(x-18,x+18,GY+796,GY+808,2476,2504,0xfff6d0,0xffe9a0);}
for(const [xa,xb] of [[-2400,-1400],[2700,3700]])for(let k=0;k<40;k++){tree(rr(xa,xb),rr(-1500,3300),rr(80,140));if(k%2)bush(rr(xa,xb),rr(-1500,3300),rr(40,70));}
// ---- mountains (Wenshan): forest ridges with instanced trees
function hill(x,z,rx,ry,rz,day,night,n){const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,14,0,Math.PI*2,0,Math.PI/2),XM(day,night));m.scale.set(rx,ry,rz);m.position.set(x,GY,z);EXT.add(m);
 for(let k=0;k<n;k++){const u=Math.sqrt(RR())*.97,ph=RR()*Math.PI*2,hy=ry*Math.sqrt(1-u*u);tree(x+rx*u*Math.cos(ph),z+rz*u*Math.sin(ph),rr(90,170),GY+hy-60);}}
hill(-300,-2900,2800,2000,1300,0x4a7a42,0x16241a,260);hill(2000,-3300,2600,2400,1300,0x42723c,0x14221a,260);hill(-2600,-3200,1900,1700,1000,0x4f8046,0x182820,160);
hill(300,5200,3200,2600,1400,0x4a7a42,0x16241a,320);hill(-2400,4800,2000,1800,1000,0x4f8046,0x182820,160);hill(3000,5000,2200,2000,1000,0x42723c,0x14221a,200);
hill(330,-6200,5000,2800,1200,0x5f8f84,0x1c2a32,0);hill(330,7000,5200,2700,1200,0x5f8f84,0x1c2a32,0);
// ---- house body + balcony restored from the balcony plan (balcony x235-660, z540-945; planter z945-990; stairwell x0-235)
const CR=[0xe9e3d6,0x2a2b32],GRY=[0xb9b2a4,0x30323a],WHT=[0xf4f4f6,0x6a6e78],STL=[0x8e949a,0x30343a],WD=[0xcaa87c,0x3a3226],STN=[0xc9c4b8,0x34363e];
const XB=(x0,x1,y0,y1,z0,z1,c)=>xbox(x0,x1,y0,y1,z0,z1,c[0],c[1]);
{const td=facade(false,950,'#efe6d2',2,6),tn=facade(true,950,'#efe6d2',2,6),sd=XM(0xe5dccb,0x24262e),tp=XM(0xb8b3a6,0x1a1c24),fr=XM(0xffffff,0x9aa0b8,td,tn);
 xbox(0,660,GY,-22,0,540,0,0,[sd,sd,tp,sd,sd,sd]);xbox(0,660,GY,-22,540,990,0,0,[sd,sd,tp,sd,fr,sd]);}   // 1F-2F fully solid, front facade at the balcony line
XB(235,660,-22,-3,540,990,GRY);XB(0,235,-22,-3,540,990,GRY);

// walls: west, east, stairwell east + south
XB(-8,0,-3,262,540,990,CR);XB(660,668,-3,262,540,990,CR);XB(235,242,-3,262,540,830,CR);XB(0,242,-3,262,822,830,CR);
// roof: slab over stairwell/corridor (hatch for roof ladder), translucent awning over balcony
XB(0,235,262,280,540,836,CR);XB(58,235,262,280,836,891,CR);XB(0,235,262,280,891,990,CR);
{const aw=new THREE.MeshBasicMaterial({color:0xcfe6f2,transparent:true,opacity:.4,depthWrite:false,side:THREE.DoubleSide});const p=new THREE.Mesh(new THREE.BoxGeometry(425,3,450),aw);p.position.set(447.5,264,765);EXT.add(p);
 for(const z of [540,660,780,900,990])XB(235,660,260,266,z-3,z+3,STL);}
// planter bed (既有花圃台) full width in front, h70, with shrubs/flowers
XB(0,660,-3,70,945,990,[0xd8cfbc,0x2c2e36]);XB(4,656,70,73,949,986,[0x5b4632,0x1e1a16]);
for(let x=40;x<=620;x+=70){bush(x,968,24,73);for(let k=0;k<5;k++)flower(x+rr(-28,28),968+rr(-14,14),66+rr(0,12));}
for(let x=5;x<=655;x+=22){flower(x,955,73);}
// stairwell: left as a solid block for now (1F-2F filled solid; stairs to be designed later)
XB(0,235,-3,262,540,830,CR);
// roof ladder in corridor (against west wall, x3-58 / z836-891)
for(const z of [842,884])XB(3,7,0,300,z-1.5,z+1.5,STL);for(let y=20;y<300;y+=30)XB(3,7,y,y+3,842,884,STL);
// --- washer + counter + sink + wall shelf along stairwell wall (x=242)
XB(242,307,-3,32,638,703,[0xe6dccb,0x44403a]);XB(242,307,32,117,638,703,WHT);
{const dm=XM(0x3a4650,0x1a2028);const d=new THREE.Mesh(new THREE.CylinderGeometry(20,20,3,24),dm);d.rotation.z=Math.PI/2;d.position.set(308,75,670);EXT.add(d);}
XB(242,302,-3,85,708,783,[0xf2ede4,0x3e3b36]);XB(242,302,85,89,708,783,[0xdad3c4,0x3a3a3f]);
for(const y0 of [5,31,57])XB(302,303.5,y0,y0+22,711,780,[0xd3c7b0,0x34322d]);
XB(242,302,-3,85,783,828,[0xf2ede4,0x3e3b36]);XB(250,293,85,87,790,821,[0xeaf3fa,0x30383f]);XB(244,252,89,118,803,809,STL);
XB(242,273,124,128,638,783,WD);for(const [z,c] of [[650,0xd86a4a],[672,0x4a8fbf],[700,0x6aae6a],[735,0xe0b84a]])XB(250,262,128,150,z,z+14,[c,0x30323a]);
// --- work table across the aisle (x368-428, z708-828) + lower shelf + baskets
XB(368,428,76,80,708,828,WD);for(const [x,z] of [[370,710],[424,710],[370,824],[424,824]])XB(x-1,x+2,-3,76,z-1,z+2,STL);
XB(368,428,22,25,708,828,WD);for(const z of [714,758])XB(374,420,25,48,z,z+40,[0xc6a46a,0x3a3226]);
// --- outdoor table + 2 stools by the planter
XB(335,420,70,74,892,942,[0xefe9dc,0x3a3a3f]);for(const [x,z] of [[339,896],[414,896],[339,938],[414,938]])XB(x-1,x+2,-3,70,z-1,z+2,STL);
for(const x of [360,395]){const s=new THREE.Mesh(new THREE.CylinderGeometry(12,12,3,16),XM(0xefe9dc,0x3a3a3f));s.position.set(x,41,874);EXT.add(s);XB(x-1,x+1,-3,40,873,875,STL);}
// --- drying zone: 4 rods (x453-643) staggered high/low, with hanging clothes
for(const [z,y] of [[725,205],[765,188],[805,205],[845,188]]){XB(453,600,y,y+2.5,z-1.2,z+1.2,STL);for(const x of [455,598])XB(x-.8,x+.8,y,262,z-.8,z+.8,STL);
 const cc=[0xe86a6a,0x5b9bd5,0xf2f2f2,0xf0c64a,0x6fbf8a,0xb48ad9,0xf4a261];for(let k=0;k<4;k++){const w=24+((k*7+z)%4)*8,h=48+((k*11+z)%3)*14;XB(468+k*28,468+k*28+w*.8,y-h,y,z-.8,z+.8,[cc[(k+z)%7],0x34343c]);}}
// --- waterproof storage cabinet 80x55 at the east wall
XB(575,655,-3,120,885,940,[0xe6e0d2,0x34322d]);XB(575,655,118,122,885,940,[0xcfc8b8,0x30302e]);
XB(565,635,0,55,548,578,WHT);{const f=new THREE.Mesh(new THREE.CylinderGeometry(17,17,3,20),XM(0x555a60,0x1a1c20));f.rotation.x=Math.PI/2;f.position.set(600,28,546.5);EXT.add(f);}
// --- outdoor camping storage: own Metro-type wire shelves (122x46x183) with sun/rain covers; 2 on the east wall (x609-655, z620-864), 2 in the roofed corridor (x62-230, z897-943)
{const CV=[0xaeb4ba,0x2a2e34],CVD=[0x6f757c,0x20242a],STP=[0x3a3f46,0x15181c];
 const cover=(x0,z0,x1,z1,front)=>{XB(x0,x1,8,183,z0,z1,CV);XB(x0-.5,x1+.5,176,184,z0-.5,z1+.5,CVD);XB(x0-.5,x1+.5,8,14,z0-.5,z1+.5,CVD);
  for(const t of [.25,.75]){if(front==='w')XB(x0-1.2,x0,14,176,z0+(z1-z0)*t-1.5,z0+(z1-z0)*t+1.5,STP);else XB(x0+(x1-x0)*t-1.5,x0+(x1-x0)*t+1.5,14,176,z1,z1+1.2,STP);}
  for(const y of [60,110,160]){if(front==='w')XB(x0-.6,x0,y,y+2,z0+2,z1-2,CVD);else XB(x0+2,x1-2,y,y+2,z1,z1+.6,CVD);}
  for(const [x,z] of [[x0+2,z0+2],[x1-2,z0+2],[x0+2,z1-2],[x1-2,z1-2]])XB(x-1,x+1,-3,8,z-1,z+1,STP);};
 cover(609,620,655,742,'w');cover(609,742,655,864,'w');
 cover(62,897,184,943,'n');cover(184,897,230,943,'n');
 COLF.push([609,620,655,864],[62,897,230,943]);}
COLF.push([565,548,635,578],[242,638,307,703],[242,708,302,783],[242,783,302,828],[368,708,428,828],[335,892,420,942],[575,885,655,940],[3,836,58,891],[0,945,660,990]);
buildVeg();
EXT.visible=false;

// ===== views
const V={
 free:{p:[2100,1500,3800],t:[330,120,520],cut:260,fov:46},
 top:{p:[330,1500,560],t:[330,0,265],cut:115,fov:30},
 sw:{p:[-480,880,1250],t:[330,0,260],cut:115,fov:32},
 se:{p:[1140,880,1250],t:[330,0,260],cut:115,fov:32},
 nw:{p:[-480,880,-560],t:[330,0,280],cut:115,fov:32},
 ne:{p:[1140,880,-560],t:[330,0,280],cut:115,fov:32},
 entry:{p:[15,155,480],t:[336,95,490],cut:260,fov:88},
 living:{p:[412,190,290],t:[600,40,470],cut:260,fov:72},
 living2:{p:[412,190,300],t:[650,60,420],cut:260,fov:72},
 av:{p:[345,215,420],t:[600,55,430],cut:260,fov:78},
 study:{p:[335,170,412],t:[40,60,335],cut:260,fov:86},
 bedroom:{p:[256,175,256],t:[40,40,110],cut:260,fov:84},
 bath:{p:[480,160,250],t:[600,50,60],cut:260,fov:72},
 balst:{p:[300,190,640],t:[640,70,760],cut:260,fov:78},
 balco:{p:[340,170,850],t:[110,85,915],cut:260,fov:80},
 wd:{p:[337,150,95],t:[460,125,118],cut:260,fov:88},
 closet:{p:[365,165,255],t:[365,100,20],cut:260,fov:64},
 mk:{p:[365,125,115],t:[365,82,10],cut:260,fov:62},
 lt:{p:[330,1500,560],t:[330,0,265],cut:115,fov:30,night:true,mk:true},
 nl:{p:[412,190,290],t:[600,40,470],cut:260,fov:72,night:true},
 nb:{p:[256,175,256],t:[40,40,110],cut:260,fov:84,night:true},
 ns:{p:[335,170,412],t:[40,60,335],cut:260,fov:86,night:true},
 bal:{p:[1900,650,3300],t:[660,260,700],cut:260,fov:46},
 out:{p:[470,165,505],t:[470,50,1200],cut:260,fov:84},
 outn:{p:[545,165,120],t:[545,95,-450],cut:260,fov:80},
 no:{p:[470,165,505],t:[470,50,1200],cut:260,fov:84,night:true},
 nbo:{p:[545,165,120],t:[545,95,-450],cut:260,fov:80,night:true}
};
let cur=null,tgt=new THREE.Vector3(330,0,260),sph=new THREE.Spherical();
function setView(n){if(n==='walk'){cur=n;document.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===n));if(!walk.on)enterWalk();return;}if(walk.on)exitWalk();const v=V[n];if(!v)return;cur=n;(window.__ROOFO||[]).forEach(m=>m.visible=(n!=='free'));setHint();setNight(!!v.night);MK.visible=!!v.mk;buildWalls(v.cut);camera.fov=v.fov;camera.updateProjectionMatrix();camera.position.set(...v.p);tgt.set(...v.t);camera.lookAt(tgt);syncSph();document.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===n));renderer.render(scene,camera);}
const IS_TOUCH=('ontouchstart' in window)||navigator.maxTouchPoints>0;
function setHint(){const h=document.getElementById('hint');if(h)h.textContent=IS_TOUCH?'單指拖曳旋轉・雙指縮放／平移・雙擊重置視角':'拖曳旋轉・滾輪縮放・右鍵或 Shift＋拖曳平移・雙擊重置視角';}
function syncSph(){const o=camera.position.clone().sub(tgt);sph.setFromVector3(o);}
function upd(){camera.position.setFromSpherical(sph).add(tgt);camera.lookAt(tgt);renderer.render(scene,camera);}

// ===== first-person walk
const jm={x:0,y:0},jl={x:0,y:0};
const BODY=Math.max(140,Math.min(210,+(new URLSearchParams(location.search).get('h'))||180)),EYE=BODY-11,SITEYE=Math.round(BODY*.444); // 身高 180cm → 站姿眼高 169、坐姿眼高(座面以上) 80
const walk={lying:false,on:false,x:30,z:495,yaw:-Math.PI/2,pitch:0,keys:{},last:0,eye:EYE,seat:null,near:null,turn:0};
const SEATS=[{n:'書桌椅',x:55,z:372,yaw:0,y:50},{n:'小圓椅',x:150,z:372,yaw:0,y:52},{n:'閱讀椅',x:582,z:310,yaw:Math.PI,y:43},{n:'沙發',x:486,z:420,yaw:-Math.PI/2,y:52,r:80},{n:'穿鞋椅',x:53,z:455,yaw:Math.PI,y:49},{n:'床',x:170,z:124,yaw:Math.PI/2,y:56,r:90,lie:{x:60,z:124,yaw:-Math.PI/2,eye:78,pitch:.7}},{n:'馬桶',x:615,z:179,yaw:Math.PI/2,y:56,r:40},{n:'浴缸（泡澡）',x:590,z:41,yaw:Math.PI/2,y:64,eye:64+Math.round(BODY*.29),r:105},{n:'化妝椅',x:365,z:66,yaw:0,y:47},{n:'陽台圓凳',x:360,z:874,yaw:Math.PI,y:44},{n:'陽台圓凳',x:395,z:874,yaw:Math.PI,y:44}];
camera.rotation.order='YXZ';
function inBox(b,x,z,R){return x>b[0]-R&&x<b[2]+R&&z>b[1]-R&&z<b[3]+R;}
function blocked(x,z){const R=15;for(const b of COLW)if(inBox(b,x,z,R))return true;for(const b of COLF)if(inBox(b,x,z,R*.6))return true;
 if(x>8&&x<652&&z>8&&z<532)return false;
 if(x>245&&x<318&&z>=532&&z<560)return false;           // balcony door passage
 if(x>257&&x<652&&z>=545&&z<975)return false;           // balcony
 if(x>8&&x<652&&z>=835&&z<975)return false;              // corridor to the ladder
 return true;}
function standUp(){const s=walk.seat;if(!s)return;const bx=Math.sin(s.yaw),bz=Math.cos(s.yaw);
 for(const d of [50,65,80,95,110,130])for(const a of [0,.52,-.52,1.05,-1.05,1.57,-1.57,2.1,-2.1,2.6,-2.6,3.14]){const c=Math.cos(a),n=Math.sin(a);const x=s.x+(bx*c-bz*n)*d,z=s.z+(bx*n+bz*c)*d;if(!blocked(x,z)){walk.x=x;walk.z=z;walk.seat=null;walk.lying=false;return;}}
 walk.seat=null;walk.lying=false;}
function toggleSit(){if(!walk.on)return;if(walk.seat){standUp();}else if(walk.near){walk.seat=walk.near;walk.lying=false;walk.turn=.7;}}
function toggleLie(){const q=walk.seat;if(!walk.on||!q||!q.lie)return;walk.lying=!walk.lying;walk.turn=.9;}
function sitUI(){const l=document.getElementById('wlie');if(l){if(walk.seat&&walk.seat.lie){l.style.display='block';const t=walk.lying?'🪑 坐起來（L）':'🛏️ 躺下（L）';if(l.textContent!==t)l.textContent=t;}else l.style.display='none';}
 const b=document.getElementById('wsit');if(!b)return;let t='';if(walk.seat)t='🧍 起身（按 E 或直接移動）';else if(walk.near)t='💺 坐下：'+walk.near.n+'（按 E）';if(t){if(b.textContent!==t)b.textContent=t;b.style.display='block';}else b.style.display='none';}
function wApply(){camera.position.set(walk.x,walk.eye,walk.z);camera.rotation.set(walk.pitch,walk.yaw,0);}
function wFrame(ts){if(!walk.on)return;const dt=Math.min(.05,(ts-(walk.last||ts))/1000);walk.last=ts;const k=walk.keys;
 if(walk.seat&&(k.w||k.s||k.a||k.d||k.ArrowUp||k.ArrowDown||Math.hypot(jm.x,jm.y)>.35))standUp();
 const sp=(k.Shift?260:130)*dt;let f=0,s=0;if(k.w||k.ArrowUp)f++;if(k.s||k.ArrowDown)f--;if(k.d)s++;if(k.a)s--;f+=-jm.y;s+=jm.x;const mg=Math.hypot(f,s);if(mg>1){f/=mg;s/=mg;}
 walk.yaw-=jl.x*2.2*dt;walk.pitch=Math.max(-1.2,Math.min(1.2,walk.pitch-jl.y*1.5*dt));
 if(k.ArrowLeft)walk.yaw+=1.8*dt;if(k.ArrowRight)walk.yaw-=1.8*dt;
 const fx=-Math.sin(walk.yaw),fz=-Math.cos(walk.yaw),rx=Math.cos(walk.yaw),rz=-Math.sin(walk.yaw);
 let dx=(fx*f+rx*s)*sp,dz=(fz*f+rz*s)*sp;
 if(walk.seat){const q=walk.seat,L=walk.lying?q.lie:q,e=Math.min(1,dt*6);walk.x+=(L.x-walk.x)*e;walk.z+=(L.z-walk.z)*e;if(walk.turn>0){walk.turn-=dt;let d=L.yaw-walk.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));walk.yaw+=d*Math.min(1,dt*6);const tp_=walk.lying?L.pitch:0;walk.pitch+=(tp_-walk.pitch)*Math.min(1,dt*4);}}
 else{if(dx&&!blocked(walk.x+dx,walk.z))walk.x+=dx;if(dz&&!blocked(walk.x,walk.z+dz))walk.z+=dz;
  let ns=null,bd=0;for(const q of SEATS){const d=Math.hypot(walk.x-q.x,walk.z-q.z);if(d<(q.r||90)&&(!ns||d<bd)){ns=q;bd=d;}}walk.near=ns;}
 sitUI();
 const te=walk.seat?(walk.lying?walk.seat.lie.eye:(walk.seat.eye||walk.seat.y+SITEYE)):EYE;walk.eye+=(te-walk.eye)*Math.min(1,dt*(walk.seat?5:8));
 doorsStep(walk.x,walk.z,dt);wApply();renderer.render(scene,camera);requestAnimationFrame(wFrame);}
function enterWalk(){walk.on=true;DOORWALK=true;document.body.classList.add('walking');CEIL.visible=true;buildWalls(260);setNight(walkNight);MK.visible=false;camera.fov=78;camera.updateProjectionMatrix();wApply();walk.last=0;requestAnimationFrame(wFrame);
 const h=document.getElementById('hint');if(h)h.textContent='第一人稱（走近門會自動開）：W/A/S/D 或 ↑↓ 走・←→ 轉身・滑鼠拖曳看・Shift 跑・靠近椅子／床／馬桶／浴缸按 E 坐下（床上按 L 躺下，移動即起身）・N 日夜・Esc 離開（身高 '+BODY+'cm）';}
function exitWalk(){walk.on=false;walk.seat=null;walk.near=null;sitUI();DOORWALK=false;doorsDefault();document.body.classList.remove('walking');jm.x=jm.y=jl.x=jl.y=0;CEIL.visible=false;setHint();}
let walkNight=false;
const CEIL=new THREE.Mesh(new THREE.PlaneGeometry(700,600),new THREE.MeshStandardMaterial({color:0xf3f1ec,roughness:1}));CEIL.rotation.x=Math.PI/2;CEIL.position.set(330,262,270);CEIL.visible=false;scene.add(CEIL);
window.__pos=()=>[walk.x,walk.z,walk.yaw,walk.pitch];
function tp(x,z,yaw,pitch){walk.x=x;walk.z=z;walk.yaw=yaw;walk.pitch=pitch||0;walk.seat=null;walk.eye=EYE;if(!walk.on){setView('walk');}doorsStep(x,z,10);wApply();}
window.__walk=(x,z,yaw,pitch,night)=>{walkNight=!!night;tp(x,z,yaw,pitch);setNight(walkNight);renderer.render(scene,camera);};
window.addEventListener('keydown',e=>{if(!walk.on)return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(k==='Escape'){setView('sw');return;}
 if(k==='n'){walkNight=!walkNight;setNight(walkNight);return;}if(k==='e'){toggleSit();return;}if(k==='l'){toggleLie();return;}walk.keys[k]=true;if(e.shiftKey)walk.keys.Shift=true;if(k.startsWith('Arrow')||k===' ')e.preventDefault();});
window.addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;walk.keys[k]=false;if(k==='Shift')walk.keys.Shift=false;});
const TP={'玄關':[60,495,-Math.PI/2],'客廳':[440,300,-Math.PI/2],'書房':[300,380,Math.PI/2],'臥室':[200,235,Math.PI/2],'更衣間':[365,215,0],'陽台':[300,690,Math.PI],'浴室':[515,230,-Math.PI/2]};
window.__tp=n=>{const a=TP[n];if(a)tp(a[0],a[1],a[2],0);};
// ===== virtual joysticks
(function(){const qs=location.search;if(('ontouchstart' in window)||navigator.maxTouchPoints>0||/joy=1/.test(qs))document.body.classList.add('touch');
 function joy(id,out){const el=document.getElementById(id),kn=el.firstElementChild;const R=52;let pid=null,cx=0,cy=0;
  function set(e){let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d;}kn.style.transform=`translate(${dx}px,${dy}px)`;out.x=dx/R;out.y=dy/R;}
  el.addEventListener('pointerdown',e=>{if(pid!==null)return;pid=e.pointerId;try{el.setPointerCapture(pid);}catch(_){}const r=el.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;set(e);e.preventDefault();});
  el.addEventListener('pointermove',e=>{if(e.pointerId===pid){set(e);e.preventDefault();}});
  const end=e=>{if(e.pointerId!==pid)return;pid=null;kn.style.transform='';out.x=0;out.y=0;};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);}
 joy('jl',jm);joy('jr',jl);
 {const b=document.getElementById('wsit');if(b)b.addEventListener('click',toggleSit);const l=document.getElementById('wlie');if(l)l.addEventListener('click',toggleLie);}
 document.getElementById('wn').addEventListener('click',()=>{walkNight=!walkNight;setNight(walkNight);});
 document.getElementById('wx').addEventListener('click',()=>setView('sw'));
 window.__joy=(a,b,c,d)=>{jm.x=a;jm.y=b;jl.x=c;jl.y=d;};
})();
// orbit controls: mouse (drag / wheel / right-drag) + touch (1 finger rotate, 2 fingers pinch-zoom + pan)
let drag=null;const el=renderer.domElement;const pts=new Map();let pinch=null;
el.addEventListener('contextmenu',e=>e.preventDefault());
const maxR=()=>cur==='free'?9000:3000;
function panBy(dx,dy){const right=new THREE.Vector3().setFromMatrixColumn(camera.matrix,0),up=new THREE.Vector3().setFromMatrixColumn(camera.matrix,1);const k=sph.radius*.0015;tgt.addScaledVector(right,-dx*k).addScaledVector(up,dy*k);}
el.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pts.size===1)drag={x:e.clientX,y:e.clientY,b:e.button};
 else if(pts.size===2&&!walk.on){drag=null;const [p,q]=[...pts.values()];pinch={d:Math.hypot(p.x-q.x,p.y-q.y)||1,mx:(p.x+q.x)/2,my:(p.y+q.y)/2};}
 try{el.setPointerCapture(e.pointerId);}catch(_){}});
const endP=e=>{pts.delete(e.pointerId);pinch=null;if(pts.size===1){const p=[...pts.values()][0];drag={x:p.x,y:p.y,b:0};}else drag=null;};
el.addEventListener('pointerup',endP);el.addEventListener('pointercancel',endP);
el.addEventListener('pointermove',e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(walk.on){if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;walk.yaw-=dx*.004;walk.pitch=Math.max(-1.2,Math.min(1.2,walk.pitch-dy*.004));return;}
 if(pts.size>=2&&pinch){const [p,q]=[...pts.values()];const d=Math.hypot(p.x-q.x,p.y-q.y)||1,mx=(p.x+q.x)/2,my=(p.y+q.y)/2;
  sph.radius=Math.max(30,Math.min(maxR(),sph.radius*pinch.d/d));panBy(mx-pinch.mx,my-pinch.my);pinch.d=d;pinch.mx=mx;pinch.my=my;upd();return;}
 if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
 if(drag.b===2||e.shiftKey){panBy(dx,dy);}
 else{sph.theta-=dx*.006;sph.phi=Math.max(.05,Math.min(Math.PI-.05,sph.phi-dy*.006));}upd();});
el.addEventListener('wheel',e=>{e.preventDefault();if(walk.on)return;sph.radius=Math.max(30,Math.min(maxR(),sph.radius*(1+Math.sign(e.deltaY)*.08)));upd();},{passive:false});
el.addEventListener('dblclick',()=>{if(!walk.on&&cur&&cur!=='walk')setView(cur);});
const tnb=document.getElementById('tn');if(tnb)tnb.addEventListener('click',()=>{if(walk.on){walkNight=!walkNight;setNight(walkNight);}else{setNight(!nightNow);upd();}});
window.__lie=()=>toggleLie();window.__sit=i=>{walk.near=SEATS[i];toggleSit();};window.__toggleSit=toggleSit;window.__state=()=>({lying:walk.lying,pitch:walk.pitch,seat:walk.seat&&walk.seat.n,near:walk.near&&walk.near.n,x:walk.x,z:walk.z,eye:walk.eye,BODY,EYE,SITEYE});window.__SEATS=SEATS;window.__blocked=blocked;
window.setView=setView;window.__ready=true;
resize();setView('sw');
document.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.v)));
document.querySelectorAll('[data-tp]').forEach(b=>b.addEventListener('click',()=>window.__tp(b.dataset.tp)));
})();
