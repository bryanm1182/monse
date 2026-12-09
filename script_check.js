
'use strict';
const NAME='Monse';
const FINAL_1='Que tengas un día increíble.';
const FINAL_2='Te deseo alegría, salud y muchos momentos bonitos en este nuevo año.';
const WALDO_SRC='waldo_dog.webp';
const canvas=document.getElementById('art');
const ctx=canvas.getContext('2d');
const W=410,H=590,COLS=94,ROWS=116,CW=W/COLS,CH=H/ROWS;
const dpr=Math.min(3,Math.max(2,window.devicePixelRatio||1));
canvas.width=W*dpr; canvas.height=H*dpr; ctx.scale(dpr,dpr);
const off=document.createElement('canvas'); off.width=W; off.height=H; const g=off.getContext('2d');
const sample=document.createElement('canvas'); sample.width=COLS; sample.height=ROWS; const sg=sample.getContext('2d',{willReadFrequently:true});
const title=document.getElementById('title'), sub=document.getElementById('sub'), action=document.getElementById('action'), note=document.getElementById('note'), track=document.getElementById('track'), bar=document.getElementById('bar');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x); return x*x*(3-2*x)};
const easeOutCubic=x=>1-Math.pow(1-clamp(x),3);
const mix=(a,b,t)=>a+(b-a)*t;
let seed=91; function rand(){seed=(seed*1664525+1013904223)>>>0; return seed/4294967296;}
const chars=' .,:;+=*01oxOX#%@';
const cells=Array.from({length:COLS*ROWS},()=>({c:rand(),p:rand()}));
const stars=Array.from({length:120},()=>({x:rand()*W,y:rand()*H,tw:rand()*7,z:.35+rand()*.65}));
const sparkChars=['.','*','+','✦'];
const sparks=Array.from({length:240},()=>({a:rand()*Math.PI*2,v:40+rand()*250,p:rand(),c:['#f8a1cb','#dbc4ff','#fff3ba','#8fd9ff'][Math.floor(rand()*4)]}));
const waldoImg=new Image(); waldoImg.src=WALDO_SRC;
const flowerPalettes={pink:['#ffd0e5','#f189b6','#a33871','#fff0f7'],red:['#ffaf90','#ed6072','#8f2848','#ffd5c2'],purple:['#e4d8ff','#ae8bf0','#5c479f','#f3ebff'],blue:['#d4efff','#73b2ef','#3957a8','#e9f8ff'],white:['#fff7df','#eef1ff','#92a0c4','#ffffff'],yellow:['#fff4b9','#f4cb69','#b07b3a','#fffbe0']};

function grad(x1,y1,x2,y2,stops){const a=g.createLinearGradient(x1,y1,x2,y2); for(const [p,c] of stops) a.addColorStop(p,c); return a;}
function ell(x,y,rx,ry,fill,angle=0){g.beginPath(); g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),angle,0,Math.PI*2); g.fillStyle=fill; g.fill();}
function poly(points, fill){g.beginPath(); g.moveTo(points[0][0],points[0][1]); for(let i=1;i<points.length;i++) g.lineTo(points[i][0],points[i][1]); g.closePath(); g.fillStyle=fill; g.fill();}

const bouquet={
  centerX:205, centerY:420, angleBase:-0.18,
  flowers:[
    {x:-12,y:-258,z:4,size:42,type:'rose',pal:'pink',tilt:.18,appear:.04},
    {x:-86,y:-225,z:-38,size:39,type:'daisy',pal:'purple',tilt:-.36,appear:.15},
    {x:92,y:-232,z:18,size:41,type:'rose',pal:'red',tilt:.42,appear:.23},
    {x:22,y:-304,z:-18,size:44,type:'lily',pal:'white',tilt:.18,appear:.34},
    {x:-126,y:-190,z:34,size:35,type:'tulip',pal:'pink',tilt:-.55,appear:.44},
    {x:128,y:-196,z:-35,size:36,type:'daisy',pal:'blue',tilt:.52,appear:.52},
    {x:-65,y:-315,z:44,size:30,type:'rose',pal:'yellow',tilt:.1,appear:.6},
    {x:84,y:-332,z:28,size:34,type:'tulip',pal:'red',tilt:.28,appear:.67},
    {x:-112,y:-128,z:28,size:34,type:'rose',pal:'red',tilt:.18,appear:.74},
    {x:116,y:-138,z:-18,size:37,type:'lily',pal:'white',tilt:.45,appear:.8},
    {x:0,y:-150,z:56,size:39,type:'rose',pal:'pink',tilt:.52,appear:.86},
    {x:0,y:-352,z:-24,size:28,type:'daisy',pal:'purple',tilt:.14,appear:.92},
    {x:-150,y:-172,z:-24,size:22,type:'daisy',pal:'white',tilt:.18,appear:.96},
    {x:150,y:-178,z:18,size:25,type:'tulip',pal:'pink',tilt:.35,appear:.98},
    {x:58,y:-88,z:-34,size:25,type:'daisy',pal:'blue',tilt:.08,appear:1}
  ]
};
const vase={topY:-84,bottomY:64,widthTop:64,widthBottom:44,depthTop:26,depthBottom:18};

function project(x,y,z,angle){
  const ca=Math.cos(angle), sa=Math.sin(angle);
  const xr=x*ca+z*sa;
  const zr=-x*sa+z*ca;
  const p=1+zr*0.0028;
  return {x:bouquet.centerX+xr*p,y:bouquet.centerY+y*p,z:zr,p};
}
function strokeCurve(points, color, width, alpha=1){
  g.save(); g.globalAlpha=alpha; g.beginPath(); g.moveTo(points[0].x,points[0].y);
  for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i]; const cx=(a.x+b.x)/2, cy=(a.y+b.y)/2; g.quadraticCurveTo(a.x,a.y,cx,cy);} 
  const last=points[points.length-1], prev=points[points.length-2]; g.quadraticCurveTo(prev.x,prev.y,last.x,last.y);
  g.strokeStyle=color; g.lineWidth=width; g.lineCap='round'; g.lineJoin='round'; g.stroke(); g.restore();
}
function drawLeafAt(base, angle, size, side){
  g.save(); g.translate(base.x, base.y); g.rotate(angle + side*0.26);
  g.beginPath(); g.moveTo(0,0);
  g.bezierCurveTo(-size*.35,-size*.25,-size*.55,-size*.85,0,-size);
  g.bezierCurveTo(size*.55,-size*.85,size*.35,-size*.25,0,0); g.closePath();
  g.fillStyle=grad(-size*.5,0,size*.5,-size,[[0,'#204239'],[.5,'#41835a'],[.8,'#88ba80'],[1,'#c5e0a2']]); g.fill();
  g.beginPath(); g.moveTo(0,0); g.lineTo(0,-size*.92); g.strokeStyle='#a9c98b'; g.lineWidth=1; g.stroke();
  g.restore();
}
function drawPetal(x,y,a,len,w,pal,light){
  g.save(); g.translate(x,y); g.rotate(a);
  g.beginPath(); g.moveTo(0,4);
  g.bezierCurveTo(-w,-len*.22,-w*1.15,-len*.82,-w*.22,-len);
  g.bezierCurveTo(w*.35,-len*1.04,w*1.1,-len*.72,w*.74,-len*.38);
  g.quadraticCurveTo(w*.36,-len*.1,0,4); g.closePath();
  const tint=grad(0,0,0,-len,[[0,pal[2]],[.22,pal[2]],[.5,pal[1]],[.86,light?pal[3]:pal[0]],[1,pal[3]]]);
  g.fillStyle=tint; g.fill();
  g.beginPath(); g.moveTo(0,-2); g.quadraticCurveTo(-w*.12,-len*.48,w*.08,-len*.88); g.lineWidth=.9; g.strokeStyle=pal[0]+'72'; g.stroke();
  g.restore();
}
function drawFlower(f, angle, progress){
  if(progress<=0.02) return;
  const p=flowerPalettes[f.pal];
  const pos=project(f.x,f.y,f.z,angle);
  const scale=pos.p*(0.35+0.65*smooth(progress));
  const rot=f.tilt + Math.sin(angle+f.x*.01)*0.1;
  g.save(); g.translate(pos.x,pos.y); g.scale(scale,scale); g.rotate(rot);
  if(f.type==='rose'){
    for(let layer=0;layer<4;layer++){
      const petals=7+(layer%2), size=f.size*(1-layer*.205);
      for(let j=0;j<petals;j++){
        const a=j*Math.PI*2/petals + layer*.75;
        drawPetal(Math.sin(a)*size*.12,-Math.cos(a)*size*.12,a,size*.92,size*.45,p,j%3===0);
      }
    }
    ell(0,0,f.size*.16,f.size*.14,p[2]);
    for(let j=0;j<4;j++) drawPetal(0,0,j*1.5,f.size*.28,f.size*.16,p,false);
  } else if(f.type==='tulip'){
    for(let j=-2;j<=2;j++) drawPetal(j*f.size*.14,f.size*.32,j*.34,f.size*1.4,f.size*.39,p,j===0);
    drawPetal(0,f.size*.35,.1,f.size*1.1,f.size*.42,p,true);
  } else {
    const petals=f.type==='lily'?6:(f.type==='daisy'?12:9);
    for(let j=0;j<petals;j++) drawPetal(0,0,j*Math.PI*2/petals,f.size,f.type==='lily'?f.size*.33:f.size*.22,p,j%2===0);
    const core=g.createRadialGradient(-f.size*.05,-f.size*.08,1,0,0,f.size*.27);
    core.addColorStop(0,'#fff7b8'); core.addColorStop(.5,'#e6be59'); core.addColorStop(1,'#946332');
    ell(0,0,f.size*.25,f.size*.24,core);
    for(let j=0;j<14;j++){const a=j*2.3; ell(Math.cos(a)*f.size*.16,Math.sin(a)*f.size*.16,1.5,1.7,j%2?'#ffed9f':'#a87438');}
  }
  g.restore();
}
function drawVase(angle, alpha, build){
  if(alpha<=0) return;
  const a=angle;
  const topL=project(-vase.widthTop,vase.topY,vase.depthTop,a), topR=project(vase.widthTop,vase.topY,vase.depthTop,a);
  const topLB=project(-vase.widthTop,vase.topY,-vase.depthTop,a), topRB=project(vase.widthTop,vase.topY,-vase.depthTop,a);
  const botL=project(-vase.widthBottom,vase.bottomY,vase.depthBottom,a), botR=project(vase.widthBottom,vase.bottomY,vase.depthBottom,a);
  const botLB=project(-vase.widthBottom,vase.bottomY,-vase.depthBottom,a), botRB=project(vase.widthBottom,vase.bottomY,-vase.depthBottom,a);
  g.save(); g.globalAlpha=alpha;
  poly([[topLB.x,topLB.y],[topRB.x,topRB.y],[botRB.x,botRB.y],[botLB.x,botLB.y]], grad(bouquet.centerX-80,bouquet.centerY-30,bouquet.centerX+80,bouquet.centerY+80,[[0,'#26234c'],[.22,'#7e79c9'],[.46,'#d1d0f1'],[.67,'#827bc8'],[1,'#312d60']]));
  g.beginPath();
  g.moveTo(topL.x,topL.y); g.bezierCurveTo(topL.x-20,topL.y+30,botL.x-20,botL.y-20,botL.x,botL.y);
  g.lineTo(botR.x,botR.y); g.bezierCurveTo(botR.x+20,botR.y-20,topR.x+20,topR.y+30,topR.x,topR.y); g.closePath();
  g.fillStyle=grad(bouquet.centerX-100,bouquet.centerY-20,bouquet.centerX+100,bouquet.centerY+120,[[0,'#3f3779'],[.3,'#c7c6ec'],[.55,'#8b83d5'],[1,'#2f2b5d']]);
  g.fill();
  ell((topL.x+topR.x)/2,(topL.y+topR.y)/2,Math.abs(topR.x-topL.x)/2,11*topL.p,'#d5d5f1');
  ell((topLB.x+topRB.x)/2,(topLB.y+topRB.y)/2,Math.abs(topRB.x-topLB.x)/2,9*topLB.p,'#2b2949');
  g.strokeStyle='rgba(244,242,255,.28)'; g.lineWidth=1.2; strokeCurve([{x:topL.x,y:topL.y+2},{x:(topL.x+topR.x)/2,y:(topL.y+topR.y)/2+10},{x:topR.x,y:topR.y+2}],g.strokeStyle,1.2,.8);
  g.restore();
}
function drawBouquet(t, buildProgress){
  const angle=bouquet.angleBase + t*0.55;
  const revealY=mix(H+10,78,smooth(buildProgress));
  g.save(); g.beginPath(); g.rect(0,revealY,W,H-revealY); g.clip();
  const items=[];
  for(const f of bouquet.flowers){
    const p=project(f.x,f.y,f.z,angle);
    items.push({kind:'flower',z:p.z,data:f,p});
  }
  items.sort((a,b)=>a.z-b.z);
  // back stems
  for(const item of items){
    const f=item.data, p=item.p;
    const local=clamp((buildProgress-f.appear+0.18)/0.26);
    if(local<=0) continue;
    const base=project(0,vase.topY+5,0,angle);
    const ctrl=project(f.x*.38,vase.topY+(f.y-vase.topY)*.5-22,f.z*.32,angle);
    const end={x:mix(base.x,p.x,local), y:mix(base.y,p.y,local), z:0};
    strokeCurve([base,ctrl,end], grad(base.x,base.y,end.x,end.y,[[0,'#21493e'],[.55,'#76a169'],[1,'#a2c984']]), Math.max(1.6,3.8*p.p));
    if(local>.42){
      const leafProg=smooth((local-.32)/.68);
      const leafBase1={x:mix(base.x,ctrl.x,.52),y:mix(base.y,ctrl.y,.52)};
      const leafBase2={x:mix(base.x,ctrl.x,.28),y:mix(base.y,ctrl.y,.28)};
      drawLeafAt(leafBase1,-1.45 + (f.x<0?-.15:.15), 42*leafProg*p.p, f.x<0?-1:1);
      drawLeafAt(leafBase2,-1.2 + (f.x<0?.25:-.25), 34*leafProg*p.p, f.x<0?1:-1);
    }
  }
  drawVase(angle, smooth((buildProgress-.02)/.28), buildProgress);
  for(const item of items){
    const f=item.data;
    const p=item.p;
    const local=smooth((buildProgress-f.appear+0.12)/0.26);
    if(local<=0) continue;
    drawFlower(f, angle, local);
  }
  g.restore();
}
function drawWaldoSticker(frontFace){
  if(!waldoImg.complete || !waldoImg.naturalWidth) return;
  const padX=12, padY=14;
  const x=Math.min(frontFace[0].x,frontFace[1].x,frontFace[2].x,frontFace[3].x)+padX;
  const y=Math.min(frontFace[0].y,frontFace[1].y,frontFace[2].y,frontFace[3].y)+padY;
  const maxW=Math.max(Math.abs(frontFace[1].x-frontFace[0].x),Math.abs(frontFace[2].x-frontFace[3].x))-padX*2;
  const maxH=Math.max(Math.abs(frontFace[3].y-frontFace[0].y),Math.abs(frontFace[2].y-frontFace[1].y))-padY*2;
  g.save();
  g.beginPath();
  g.moveTo(frontFace[0].x+8,frontFace[0].y+6); g.lineTo(frontFace[1].x-8,frontFace[1].y+6); g.lineTo(frontFace[2].x-8,frontFace[2].y-8); g.lineTo(frontFace[3].x+8,frontFace[3].y-8); g.closePath();
  g.clip();
  g.fillStyle='rgba(255,250,255,.88)'; g.fillRect(x-6,y-6,maxW+12,maxH+12);
  const iw=waldoImg.naturalWidth, ih=waldoImg.naturalHeight, scale=Math.min(maxW/iw,maxH/ih);
  const dw=iw*scale, dh=ih*scale;
  g.globalAlpha=.9;
  g.drawImage(waldoImg,x+(maxW-dw)/2,y+(maxH-dh)/2,dw,dh);
  g.globalAlpha=1;
  g.strokeStyle='rgba(71,56,90,.26)'; g.lineWidth=1; g.strokeRect(x-4,y-4,maxW+8,maxH+8);
  g.restore();
}
function drawRibbonLoop(x,y,dir){
  g.save(); g.translate(x,y); g.scale(dir,1);
  g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(-54,-6,-70,-70,-28,-58); g.bezierCurveTo(-9,-50,4,-17,0,0); g.closePath();
  g.fillStyle=grad(-50,-50,0,0,[[0,'#eff3ff'],[.28,'#b3c0ff'],[.62,'#645ea9'],[1,'#dde3ff']]); g.fill();
  g.beginPath(); g.moveTo(-8,-7); g.bezierCurveTo(-27,-18,-46,-46,-33,-42); g.bezierCurveTo(-22,-39,-12,-22,-8,-7); g.fillStyle='#261f47'; g.fill();
  g.restore();
}
function drawGift(time, open, fade){
  const lift=14*smooth(open), split=44*smooth((open-.25)/.75), lidRise=98*smooth(open);
  const cx=205, cy=292 + Math.sin(time*2)*2*(1-open) - lift;
  g.save(); g.globalAlpha=1-fade;
  // box shadow
  ell(cx,cy+120,112,18,'rgba(130,88,172,.18)');
  // front and side faces
  const front=[{x:cx-86-split,y:cy-10},{x:cx+86+split,y:cy-10},{x:cx+72+split,y:cy+114},{x:cx-72-split,y:cy+114}];
  const left=[{x:cx-112-split,y:cy-28},{x:cx-86-split,y:cy-10},{x:cx-72-split,y:cy+114},{x:cx-98-split,y:cy+96}];
  const right=[{x:cx+86+split,y:cy-10},{x:cx+112+split,y:cy-28},{x:cx+98+split,y:cy+96},{x:cx+72+split,y:cy+114}];
  poly(left, grad(cx-112,cy,cx-72,cy+90,[[0,'#8d3468'],[.5,'#f296c7'],[1,'#782956']]));
  poly(right, grad(cx+72,cy,cx+112,cy+90,[[0,'#a53b78'],[.56,'#f186bc'],[1,'#592249']]));
  poly(front, grad(cx-80,cy,cx+80,cy+120,[[0,'#f5b0d7'],[.33,'#ea77b2'],[.64,'#b53c74'],[1,'#71224d']]));
  drawWaldoSticker(front);
  // ribbons on box
  poly([{x:cx-11-split,y:cy-10},{x:cx+11+split,y:cy-10},{x:cx+7+split,y:cy+114},{x:cx-7-split,y:cy+114}],grad(cx-12,cy,cx+12,cy,[[0,'#8e94d0'],[.45,'#edf1ff'],[1,'#8c93d3']]));
  poly([{x:cx-86-split,y:cy+34},{x:cx+86+split,y:cy+34},{x:cx+83+split,y:cy+54},{x:cx-83-split,y:cy+54}],grad(cx-86,cy+40,cx+86,cy+40,[[0,'#8f95d4'],[.42,'#eef1ff'],[1,'#8e95d7']]));
  // lid
  const lidAlpha=1-smooth((open-.8)/.2)*.1;
  g.save(); g.translate(cx, cy-38-lidRise); g.rotate(-0.22*smooth(open)); g.globalAlpha=lidAlpha;
  const top=[[-118,-26],[0,-72],[118,-26],[0,18]];
  poly([[-118,-26],[0,18],[0,42],[-118,-2]], grad(-118,0,0,0,[[0,'#e680b8'],[.55,'#f9b5db'],[1,'#cb659d']]));
  poly([[0,18],[118,-26],[118,-2],[0,42]], grad(0,0,118,0,[[0,'#bf5f92'],[.55,'#ef8fc1'],[1,'#934572']]));
  poly(top, grad(-100,-60,100,0,[[0,'#ffd8ea'],[.45,'#e37fb5'],[1,'#8a3d68']]));
  poly([[-12,-70],[10,-76],[118,-26],[95,-18],[0,-58],[-95,-18],[-118,-26]], '#ccd5fb');
  drawRibbonLoop(-2,-48,1); drawRibbonLoop(2,-48,-1); ell(0,-48,15,12,'#e5ebff');
  g.restore();
  // open flaps accents
  if(open>.45){
    g.globalAlpha=smooth((open-.45)/.55);
    poly([{x:cx-100-split,y:cy-4},{x:cx-142-split*1.3,y:cy-40},{x:cx-128-split*1.3,y:cy+12},{x:cx-93-split,y:cy+18}],grad(cx-140,cy-10,cx-90,cy+10,[[0,'#ffd6ea'],[.5,'#c17db2'],[1,'#7b3965']]));
    poly([{x:cx+100+split,y:cy-4},{x:cx+142+split*1.3,y:cy-40},{x:cx+128+split*1.3,y:cy+12},{x:cx+93+split,y:cy+18}],grad(cx+90,cy-10,cx+140,cy+10,[[0,'#7c3862'],[.5,'#d78dbb'],[1,'#ffd7eb']]));
  }
  g.restore();
}
function drawBackground(t){
  ctx.fillStyle='#040408'; ctx.fillRect(0,0,W,H);
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='8px monospace';
  for(const st of stars){
    const a=(.08+.28*(.5+.5*Math.sin(st.tw+t*.9)))*st.z;
    ctx.fillStyle=`rgba(212,209,255,${a})`;
    ctx.fillText(st.z>.88?'+':'.',st.x,st.y);
  }
}
function drawBurst(t){
  if(t<0||t>2.6) return;
  for(const sp of sparks){
    const u=t-sp.p*.34; if(u<0) continue;
    const alpha=clamp(1-u/2.1); const x=205+Math.cos(sp.a)*sp.v*u*.68; const y=278+Math.sin(sp.a)*sp.v*u*.78+32*u*u;
    ctx.globalAlpha=alpha; ctx.fillStyle=sp.c; ctx.font='9px monospace'; ctx.fillText(sparkChars[Math.min(3,Math.floor(sp.p*4))],x,y);
  }
  ctx.globalAlpha=1;
}
function renderAscii(time){
  sg.clearRect(0,0,COLS,ROWS); sg.drawImage(off,0,0,COLS,ROWS);
  const data=sg.getImageData(0,0,COLS,ROWS).data;
  ctx.font=`600 ${CH*1.1}px ui-monospace,monospace`; ctx.textAlign='center'; ctx.textBaseline='middle';
  const flick=Math.floor(time*6);
  for(let i=0;i<cells.length;i++){
    const k=i*4, a=data[k+3]/255; if(a<.12) continue;
    const r=data[k], gr=data[k+1], b=data[k+2]; const lum=(r*.23+gr*.6+b*.17)/255; if(lum<.05) continue;
    const cell=cells[i]; let v=cell.c; if(cell.p>.93) v=(v+flick*.11)%1;
    const idx=Math.min(chars.length-1, Math.floor((lum*.86+v*.14)*(chars.length-1)));
    ctx.fillStyle=`rgba(${Math.min(255,Math.pow(r/255,.86)*255*1.14+6)|0},${Math.min(255,Math.pow(gr/255,.86)*255*1.14+6)|0},${Math.min(255,Math.pow(b/255,.86)*255*1.14+6)|0},${a})`;
    ctx.fillText(chars[idx], (i%COLS+.5)*CW, (Math.floor(i/COLS)+.5)*CH);
  }
}
let start=null, last=0, raf=0, hiddenAt=0, phase='ready';
const OPEN=2.8, BUILD=15.6, HOLD=3.6, TOTAL=OPEN+BUILD+HOLD;
function finish(){
  if(phase==='done') return; phase='done';
  title.textContent=`¡Feliz cumpleaños, ${NAME}!`; sub.textContent=FINAL_1; note.textContent=FINAL_2;
  action.textContent='Volver a ver ↻'; action.hidden=false; track.hidden=true; canvas.style.cursor='default';
}
function begin(){
  start=performance.now(); phase='playing';
  title.textContent=`¡Feliz cumpleaños, ${NAME}!`; sub.textContent='Abriendo tu sorpresa…'; note.textContent=''; action.hidden=true; track.hidden=false; bar.style.width='0%';
}
function draw(ms){
  raf=requestAnimationFrame(draw); if(ms-last<1000/24) return; last=ms;
  const time=ms/1000; const elapsed=start===null?0:(ms-start)/1000; const e=reduced && phase==='playing'?TOTAL:elapsed;
  drawBackground(reduced?0:time); g.clearRect(0,0,W,H);
  if(phase==='ready'){
    drawGift(time,0,0);
  } else {
    const openP=clamp(e/OPEN); const giftFade=smooth((e-OPEN+0.6)/1.4);
    if(e<OPEN+.9) drawGift(time,openP,giftFade*.75);
    const buildP=clamp((e-OPEN)/BUILD);
    if(e>OPEN*0.75){ drawBouquet(time-OPEN, buildP); }
    if(e>0.58) drawBurst(e-.68);
    if(e>=OPEN && sub.textContent!=='Tu florero se está construyendo…') sub.textContent='Tu florero se está construyendo…';
    if(e>=OPEN+BUILD && sub.textContent!==FINAL_1) sub.textContent=FINAL_1;
    bar.style.width=(clamp(e/TOTAL)*100)+'%';
    if(e>=TOTAL) finish();
  }
  renderAscii(reduced?0:time);
}
action.addEventListener('click',()=>{ if(phase==='ready'||phase==='done') begin(); });
canvas.addEventListener('click',()=>{ if(phase==='ready') begin(); else if(phase==='done') begin(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden){cancelAnimationFrame(raf); raf=0; hiddenAt=performance.now();} else if(!raf){ if(start!==null && phase==='playing') start+=performance.now()-hiddenAt; last=0; raf=requestAnimationFrame(draw); } });
raf=requestAnimationFrame(draw);
