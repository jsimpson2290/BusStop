"use strict";
const CLOUD_LEVEL={name:'Cloudtop Kingdom',theme:'cloud',sticker:'Sky Garden Explorer',icon:'☁️',note:'A magical garden among the clouds',w:CLOUD_LAYOUT.width,h:CLOUD_LAYOUT.height,x:[],y:[],roadWidth:CLOUD_LAYOUT.roadWidth,art:'cloud',spawnDir:CLOUD_LAYOUT.spawnDir,kids:CLOUD_LAYOUT.pickup.map((_,i)=>[i,0]),kidOffsets:CLOUD_LAYOUT.pickup.map(p=>[p.dx,p.dy]),palette:['#a8d8ec','#d4eaf4','#eac68d']};
LEVELS.push(CLOUD_LEVEL);
const isCloudPilot=()=>config.theme==='cloud';
const cloudIslands=document.getElementById('cloudIslands'),cloudAtlas=document.getElementById('cloudAtlas'),cloudMillArt=document.getElementById('cloudMillArt'),cloudSkyArt=document.getElementById('cloudSkyArt');
const cloudDeck=document.createElement('canvas'),cloudDeckCtx=cloudDeck.getContext('2d');
const cloudGarden=document.getElementById('cloudGarden'),cloudDecor=document.getElementById('cloudDecor'),cloudGrass=document.getElementById('cloudGrass');
const CLOUD_GARDEN_RECTS=[[29,30,515,430],[593,85,395,365],[1041,74,460,378],[32,541,472,424],[534,556,467,399],[1038,532,469,426]],CLOUD_DECOR_RECTS=[[35,26,312,308],[406,35,279,301],[739,64,325,254],[1146,45,241,286],[11,382,338,299],[372,457,336,187],[732,432,338,217],[1105,429,332,220],[20,732,334,318],[373,769,333,254],[725,814,351,158],[1104,761,331,249]];
const cloudAcademyArt=document.getElementById('cloudAcademyArt');
const CLOUD_ACADEMY_RECT=[];
const cloudGardenArts=[cloudGarden,cloudDecor,cloudGrass,cloudSkyArt,cloudAcademyArt];
let cloudPlacedDecor=[];
let CLOUD_ISLAND_RECTS=[[0,0,512,512],[512,0,512,512],[1024,0,512,512],[0,512,512,512],[512,512,512,512],[1024,512,512,512]],CLOUD_SPRITE_RECTS=[[3,52,433,355],[465,5,335,415],[903,3,294,413],[59,421,318,398],[436,425,371,407],[895,419,309,409],[90,831,326,407],[456,840,364,400],[882,828,330,410]];
function configureCloudGraph(){
 const ids=Object.fromEntries(Object.keys(CLOUD_LAYOUT.points).map((k,i)=>[k,i]));
 nodes=Object.values(CLOUD_LAYOUT.points).map(([x,y])=>({x,y,adj:{}}));
 edges=[];edgeGeometries=new Map();school=ids[CLOUD_LAYOUT.school];config.spawnNode=ids[CLOUD_LAYOUT.spawn];
 for(const [s,d,e,via=[]] of CLOUD_LAYOUT.roads){
  const u=ids[s],v=ids[e];if(nodes[u].adj[d]!=null||nodes[v].adj[opp[d]]!=null)throw Error('Garden road conflict '+s+' '+e);
  nodes[u].adj[d]=v;nodes[v].adj[opp[d]]=u;edges.push([u,v,d]);
  const raw=[CLOUD_LAYOUT.points[s],...via,CLOUD_LAYOUT.points[e]],points=[];let length=0;
  function add(x,y){const p=points.at(-1);if(p)length+=Math.hypot(x-p.x,y-p.y);points.push({x,y,distance:length})}
  add(...raw[0]);for(let i=0;i<raw.length-1;i++){
   const p0=raw[Math.max(0,i-1)],p1=raw[i],p2=raw[i+1],p3=raw[Math.min(i+2,raw.length-1)],n=Math.max(4,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/8));
   for(let j=1;j<=n;j++){const t=j/n,t2=t*t,t3=t2*t,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);add(f(0),f(1))}
  }edgeGeometries.set(edgeKey(u,v),{u,v,d,points,length});
 }
 stops=CLOUD_LAYOUT.pickup.map(p=>({...p,node:ids[p.node]}));
}
// Rectangle fitting uses pre-measured alpha bounds; all art is kept at its
// original aspect ratio. The exact same sprite is used for HUD and rider.
function cloudPiece(c,img,rects,i,x,y,w,h,opts={}){
 if(!nyReady(img))return false;
 const rect=rects[i]||(()=>{const cols=3,rows=img===cloudIslands?2:3,sw=img.naturalWidth/cols,sh=img.naturalHeight/rows;return[(i%cols)*sw,Math.floor(i/cols)*sh,sw,sh]})();
 const [sx,sy,sw,sh]=rect,k=Math.min(w/sw,h/sh);
 const dw=sw*k,dh=sh*k;c.save();c.translate(x,y);c.rotate(opts.angle||0);c.scale(opts.flip?-1:1,opts.scaleY||1);c.globalAlpha*=opts.alpha??1;c.drawImage(img,sx,sy,sw,sh,-dw/2,opts.bottom?-dh:-dh/2,dw,dh);c.restore();return true;
}
function cloudSprite(c,i,x,y,w,h,opts={}){return cloudPiece(c,cloudAtlas,CLOUD_SPRITE_RECTS,i,x,y,w,h,opts)}
function cloudRider(c,s,x,y,w,h,opts={}){if(!cloudSprite(c,s.sprite,x,y,w,h,opts)){c.save();c.translate(x,y);child(c,0,0,s.color,0);c.restore()}}
function cloudGardenPiece(c,i,x,y,w,h,opts={}){
 return cloudPiece(c,cloudGarden,CLOUD_GARDEN_RECTS,i,x,y,w,h,opts);
}
function cloudDecorPiece(c,i,x,y,w,h,opts={}){
 if(!nyReady(cloudDecor))return false;
 const sw=cloudDecor.naturalWidth/4,sh=cloudDecor.naturalHeight/3;
 const rects=CLOUD_DECOR_RECTS.length?CLOUD_DECOR_RECTS:Array.from({length:12},(_,k)=>[(k%4)*sw,Math.floor(k/4)*sh,sw,sh]);
 return cloudPiece(c,cloudDecor,rects,i,x,y,w,h,opts);
}
function cloudIsland(c,i){
 const q=CLOUD_LAYOUT.islands[i];
 if(q.node==='academy'){
  cloudDrawAcademy(c,q);
  return;
 }
 if(cloudGardenPiece(c,q.sprite,q.x,q.y,q.w,q.h))return;
 ellipse(c,q.x,q.y+q.h*.28,q.w*.47,q.h*.21,'#a9c67d',null);
 building(c,q.x,q.y+q.h*.16,180,80,'#f8d3ab','#a799c8',i===5?'school':'house');
}
function cloudPuff(c,x,y,r,alpha=1){
 c.save();c.translate(x,y);c.globalAlpha*=alpha;
 // Soft layered paper silhouettes with lavender undersides.
 const g=c.createLinearGradient(0,-r*.48,0,r*.48);g.addColorStop(0,'#fffef7');g.addColorStop(.62,'#fff9f5');g.addColorStop(1,'#d6dbea');
 c.fillStyle=g;c.beginPath();c.moveTo(-r*.95,r*.22);c.bezierCurveTo(-r*1.15,-r*.08,-r*.73,-r*.43,-r*.47,-r*.29);c.bezierCurveTo(-r*.42,-r*.79,r*.18,-r*.91,r*.31,-r*.38);c.bezierCurveTo(r*.7,-r*.52,r*1.06,-r*.18,r*.96,r*.16);c.bezierCurveTo(r*1.22,r*.53,-r*.96,r*.55,-r*.95,r*.22);c.closePath();c.shadowColor='#6279a425';c.shadowBlur=r*.1;c.shadowOffsetY=r*.11;c.fill();c.restore()
}
// The illustrated sky lives on its own scrolling layer. Alternating the
// normal image and its horizontal reflection joins identical edge pixels,
// making a continuous right-to-left strip without a hard reset or seam.
const CLOUD_SKY_SPEED=46;
let cloudSkyTravel=0,cloudSkyClock=null;
function cloudSkyPhase(t){
 if(t>0){
  if(cloudSkyClock!=null&&cloudMotion()&&!document.hidden)cloudSkyTravel+=Math.min(.20,Math.max(0,t-cloudSkyClock))*CLOUD_SKY_SPEED;
  cloudSkyClock=t;
 }
 return cloudSkyTravel;
}
function cloudSkyTile(c,left,flipped){
 c.save();c.translate(left+(flipped?W:0),0);if(flipped)c.scale(-1,1);
 // Slight subpixel extension prevents a hairline gap when the camera is
 // zoomed. Neighboring images still meet on their identical mirrored edge.
 if(nyReady(cloudSkyArt))c.drawImage(cloudSkyArt,-.35,0,W+.7,H);
 else {const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#88c9ea');g.addColorStop(.5,'#b7dbee');g.addColorStop(1,'#e4d8f2');c.fillStyle=g;c.fillRect(-.35,0,W+.7,H)}
 c.restore()
}
function cloudBackdrop(c,travel=0,visible=()=>true){
 const offset=((travel%(2*W))+2*W)%(2*W),tile=Math.floor(offset/W),shift=offset%W;
 cloudSkyTile(c,-shift,tile%2===1);
 cloudSkyTile(c,W-shift,tile%2===0);
 // A slightly faster lower-altitude cloud band ensures recognizable passing wisps
 // are always visible through the academy opening as well as the perimeter.
 // Wrap well outside the world so no cloud ever pops in or out on screen.
 const span=W+440,drift=(travel*1.24)%span;
 for(let i=0;i<8;i++){
  const x=-220+((i*span/8+119-drift+span)%span),y=[804,920,756,869,955,810,895,770][i],r=[91,126,71,113,86,108,70,122][i];
  if(visible(x,y,r*1.25))cloudPuff(c,x,y,r,.66+(i%3)*.07)
 }
 // Broad distant wisps pass above and below the garden at a gentler speed.
 const far=(travel*.68)%span;
 for(let i=0;i<7;i++){
  const x=-220+((i*span/7+214-far+span)%span),y=i%2?H-26:50,r=82+(i%3)*24;
  if(visible(x,y,r*1.25))cloudPuff(c,x,y,r,.38);
 }
}
function drawCloudSky(c,t){
 const v=cameraOffset(),right=v.left+vw/zoom,bottom=v.top+vh/zoom;
 cloudBackdrop(c,cloudSkyPhase(t),(x,y,r)=>x+r>=v.left&&x-r<=right&&y+r>=v.top&&y-r<=bottom)
}
// Soft, broad, continuous meadow. The outside contour is intentionally far
// from the entire road graph. The sole sky opening is in a planted interior
// courtyard, surrounding the cloud academy, never on a driving path.
const CLOUD_LAND_BORDER=[[75,740],[110,355],[285,150],[605,76],[1010,104],[1440,43],[1800,90],[2130,113],[2500,200],[2740,360],[2867,665],[2892,1040],[2820,1450],[2650,1727],[2390,1840],[1950,1900],[1500,1930],[1050,1907],[630,1870],[267,1885],[83,1710],[48,1400],[60,1070]];
function cloudLandPath(){
 const p=new Path2D(),a=CLOUD_LAND_BORDER;
 p.moveTo((a[0][0]+a.at(-1)[0])/2,(a[0][1]+a.at(-1)[1])/2);
 for(let i=0;i<a.length;i++){const q=a[i],r=a[(i+1)%a.length];p.quadraticCurveTo(q[0],q[1],(q[0]+r[0])/2,(q[1]+r[1])/2)}p.closePath();return p;
}
function cloudDistanceToSegment(x,y,p,q){
 const vx=q.x-p.x,vy=q.y-p.y,f=clamp(((x-p.x)*vx+(y-p.y)*vy)/(vx*vx+vy*vy||1),0,1);
 return Math.hypot(x-p.x-f*vx,y-p.y-f*vy);
}
function cloudGardenDistance(x,y){
 let best=Infinity;
 for(const g of edgeGeometries.values())for(let i=1;i<g.points.length;i++)
  best=Math.min(best,cloudDistanceToSegment(x,y,g.points[i-1],g.points[i]));
 return best;
}
function cloudBorderDistance(x,y){
 let d=Infinity;
 for(let i=0;i<CLOUD_LAND_BORDER.length;i++){
  const [ax,ay]=CLOUD_LAND_BORDER[i], [bx,by]=CLOUD_LAND_BORDER[(i+1)%CLOUD_LAND_BORDER.length];
  d=Math.min(d,cloudDistanceToSegment(x,y,{x:ax,y:ay},{x:bx,y:by}));
 }return d;
}
function cloudDrawGround(c,path){
 c.save();c.translate(0,14);c.shadowBlur=24;c.shadowColor='#7585af55';c.fillStyle='#b6b6a1';c.fill(path);c.restore();
 c.save();c.translate(0,6);c.fillStyle='#a8b377';c.fill(path);c.restore();
 c.save();c.clip(path);
 c.fillStyle='#9ebc68';c.fillRect(0,0,W,H);
 if(nyReady(cloudGrass)){
  const pat=c.createPattern(cloudGrass,'repeat');
  if(pat){pat.setTransform(new DOMMatrix().scale(.56));c.save();c.globalAlpha=.76;c.fillStyle=pat;c.fillRect(0,0,W,H);c.restore()}
 }
 // Gentle colored paper patches give the wide meadow some visual depth.
 seed=321724;for(let i=0;i<180;i++){const x=rnd()*W,y=rnd()*H,r=90+rnd()*150;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%3===0?'#e6e3a01c':i%3===1?'#55752912':'#f8f5b116');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 c.restore();c.save();c.lineWidth=8;c.strokeStyle='#c5d084';c.stroke(path);c.restore();
}
// The ring of garden is real solid ground; the center reveals the same
// papercraft sky as the perimeter. No steering geometry crosses the opening.
function cloudAcademySkyPath(){
 const {x,y,rx,ry}=CLOUD_LAYOUT.academyWalk.sky,p=new Path2D();
 p.ellipse(x,y,rx,ry,0,0,Math.PI*2);p.closePath();return p;
}
function cloudPaintAcademySky(c){
 const p=cloudAcademySkyPath();
 // The opening is genuinely transparent in the terrain layer, revealing the
 // exact same moving sky behind it as the outer edges. Keep the planted rim.
 c.save();c.strokeStyle='#75964e54';c.lineWidth=30;c.stroke(p);c.strokeStyle='#dce1a4';c.lineWidth=15;c.stroke(p);c.restore();
 c.save();c.globalCompositeOperation='destination-out';c.fillStyle='#fff';c.fill(p);c.restore();
 // Thin paper depth stays attached to the stationary meadow.
 c.save();c.clip(p);c.strokeStyle='#8da4b67b';c.lineWidth=14;c.stroke(p);c.strokeStyle='#f8f3db';c.lineWidth=3;c.stroke(p);c.restore();
}
function cloudDrawAcademy(c,q){
 if(nyReady(cloudAcademyArt)){
  const rect=CLOUD_ACADEMY_RECT.length?CLOUD_ACADEMY_RECT[0]:[0,0,cloudAcademyArt.naturalWidth,cloudAcademyArt.naturalHeight];
  cloudPiece(c,cloudAcademyArt,[rect],0,q.x,q.y,q.w,q.h);
  return;
 }
 // A safe visual fallback if the new illustration is still loading.
 cloudPuff(c,q.x,q.y+112,201,1);
 cloudPuff(c,q.x-146,q.y+97,84,.96);cloudPuff(c,q.x+146,q.y+98,84,.96);
 cloudGardenPiece(c,q.sprite,q.x,q.y-22,q.w*.88,q.h*.82);
}
// A gently curved, solid rainbow walkway. Both sides are raised ivory
// borders, and its color bands follow a single continuous walking surface.
function cloudBridgePoint(t,offset=0){
 const p=CLOUD_LAYOUT.academyWalk;
 return [CLOUD_LAYOUT.points.academy[0]+Math.sin(t*Math.PI)*12+offset,p.startY+(p.bridgeTopY-p.startY)*t];
}
function cloudBridgeRibbon(c,left,right,col,dy=0){
 const points=[];
 for(let i=0;i<=28;i++){let t=i/28,[x,y]=cloudBridgePoint(t);const w=CLOUD_LAYOUT.academyWalk.bridgeWidth*(1-.24*t);points.push([x+left*w,y+dy])}
 for(let i=28;i>=0;i--){let t=i/28,[x,y]=cloudBridgePoint(t);const w=CLOUD_LAYOUT.academyWalk.bridgeWidth*(1-.24*t);points.push([x+right*w,y+dy])}
 poly(c,points,col,null)
}
function cloudDrawRainbowBridge(c){
 const {startY,bridgeTopY}=CLOUD_LAYOUT.academyWalk,x=CLOUD_LAYOUT.points.academy[0];
 // Small cream landing meets the actual bus road along its north shoulder.
 rr(c,x-82,startY-2,164,38,16,'#e8d5b0','#c3aa84',2.5);
 rr(c,x-75,startY-3,150,27,13,'#fff3d7','#dfc6a4',1.2);
 cloudBridgeRibbon(c,-.61,.61,'#91a5c488',9);
 cloudBridgeRibbon(c,-.59,.59,'#c8b5c9',5);
 cloudBridgeRibbon(c,-.58,.58,'#fff4e0');
 const colors=['#eda2ab','#f6bd91','#f7dc88','#b8d7a1','#a2d5e5','#b7b5e1','#d9aadb'];
 for(let i=0;i<colors.length;i++)cloudBridgeRibbon(c,-.495+i*.99/7,-.495+(i+1)*.99/7,colors[i]);
 // Delicate shine and pale solid rails give the footbridge a tactile feel.
 for(let side of [-1,1]){
  const pts=[];for(let i=0;i<=28;i++){const t=i/28,[bx,by]=cloudBridgePoint(t),w=CLOUD_LAYOUT.academyWalk.bridgeWidth*(1-.24*t);pts.push([bx+side*w*.55,by-9])}
  line(c,pts,'#c6a77b',9);line(c,pts,'#fff5dc',5.5);
  for(let t of [.025,.22,.43,.64,.84,.985]){const [bx,by]=cloudBridgePoint(t),w=CLOUD_LAYOUT.academyWalk.bridgeWidth*(1-.24*t),px=bx+side*w*.55;rr(c,px-5,by-17,10,18,4,'#f8ead0','#c5ad8a',1.1);ellipse(c,px,by-18,6,6,'#f7d784','#c5a366',1)}
 }
 // Ribbon ends on a cloud patio, not at the sky edge.
 cloudPuff(c,x-41,bridgeTopY+6,35,.94);cloudPuff(c,x+41,bridgeTopY+6,35,.94);
}
function cloudFrameAcademy(c){
 const q=CLOUD_LAYOUT.academyWalk.sky;
 // A continuous low green border with little blossoms surrounds the opening.
 // Keep the rainbow entrance and the roads unblocked.
 for(let i=0;i<50;i++){
  const ang=i*Math.PI*2/50,co=Math.cos(ang),si=Math.sin(ang);
  const x=q.x+(q.rx+20)*co,y=q.y+(q.ry+20)*si;
  if(Math.abs(x-CLOUD_LAYOUT.points.academy[0])<95&&si>0||cloudGardenDistance(x,y)<R/2+28)continue;
  const w=38+(i%3)*5,h=w*.75;
  if(!cloudDecorPiece(c,i%4===0?2:i%4===1?6:10,x,y,w,h,{flip:i%2===0}))ellipse(c,x,y,w*.42,h*.32,'#779b5f',null);
 }
}
function cloudRoadPaths(c,color,width){
 for(const [u,v] of edges)line(c,geometry(u,v).points.map(p=>[p.x,p.y]),color,width);
}
function cloudDrawRoads(c){
 // Paint all routes as one network, including intersections. Pavers remain
 // inside precisely the same curved steering path the bus actually follows.
 cloudRoadPaths(c,'#77954855',R+55);
 cloudRoadPaths(c,'#d6c99a',R+14);
 cloudRoadPaths(c,'#f0deb9',R+5);
 cloudDeck.width=W;cloudDeck.height=H;
 const d=cloudDeckCtx;
 d.fillStyle='#ead2a7';d.fillRect(0,0,W,H);
 seed=452819;const tileW=44,tileH=34,cols=['#f0dcb9','#f5e4c9','#eed7b7','#f3ddb8','#e9cea8','#f7e7cf','#ecd6b2','#f1d8b5'];
 for(let y=-tileH;y<H+tileH;y+=tileH){
  const row=Math.round(y/tileH),shift=(row%2)*tileW*.5;
  for(let x=-tileW+shift;x<W+tileW;x+=tileW){
   const j=()=>rnd()*2.3-1.15,a=3+rnd()*5,b=3+rnd()*5,pts=[[x+a,y+1.5+j()],[x+tileW-b,y+1.5+j()],[x+tileW-1.5,y+4+rnd()*4],[x+tileW-1.5+j(),y+tileH-5-rnd()*3],[x+tileW-b,y+tileH-1.5+j()],[x+a,y+tileH-1.5+j()],[x+1.5,y+tileH-5],[x+1.5+j(),y+5]];
   poly(d,pts,cols[Math.floor(rnd()*cols.length)],'#cbb08b52',.9);line(d,[pts[0],pts[1]],'#fff7e377',1.2);
  }
 }
 // An alpha mask preserves all junctions and produces no double seams.
 const mask=document.createElement('canvas');mask.width=W;mask.height=H;
 cloudRoadPaths(mask.getContext('2d'),'#fff',R-7);
 d.globalCompositeOperation='destination-in';d.drawImage(mask,0,0);d.globalCompositeOperation='source-over';
 c.drawImage(cloudDeck,0,0);mask.width=mask.height=1;cloudDeck.width=cloudDeck.height=1;
}
function cloudPopulateGarden(c,path){
 seed=89123;cloudPlacedDecor=[];
 const clear=(x,y,w,h,margin=12)=>{
  const r=Math.max(18,Math.max(w,h)*.46),sky=CLOUD_LAYOUT.academyWalk.sky,walk=CLOUD_LAYOUT.academyWalk;
  // Reserve the sky hole, its flower rim, and the pedestrian approach.
  if(((x-sky.x)/(sky.rx+r+38))**2+((y-sky.y)/(sky.ry+r+38))**2<1)return false;
  if(Math.abs(x-CLOUD_LAYOUT.points.academy[0])<walk.bridgeWidth*.64+r+20&&y>walk.bridgeTopY-r&&y<walk.startY+r+40)return false;
  if(!c.isPointInPath(path,x,y)||cloudBorderDistance(x,y)<r+26||cloudGardenDistance(x,y)<R/2+r+margin)return false;
  if(CLOUD_LAYOUT.islands.some(q=>Math.abs(q.x-x)<(q.w+w)*.47+12&&Math.abs(q.y-y)<(q.h+h)*.47+8))return false;
  if(CLOUD_LAYOUT.pickup.some(p=>{const n=CLOUD_LAYOUT.points[p.node];return Math.hypot(x-(n[0]+p.dx),y-(n[1]+p.dy-60))<r+75}))return false;
  if(CLOUD_LAYOUT.treasures.some(d=>Math.hypot(x-d.at[0],y-d.at[1])<r+37))return false;
  if(cloudPlacedDecor.some(p=>Math.hypot((x-p.x)/(w*.41+p.w*.41+4),(y-p.y)/(h*.40+p.h*.40+4))<1))return false;
  return true;
 };
 function add(i,x,y,w,h,margin){
  if(!clear(x,y,w,h,margin))return false;
  cloudPlacedDecor.push({i,x,y,w,h,flip:rnd()<.5,phase:rnd()*6.28});return true;
 }
 // A hand-placed variety of prominent gardens fills the generous spaces
 // between the interconnected loops; garden detail outweighs buildings.
 const designed=[
  [0,815,815,250,244],[4,1090,770,180,170],[8,1055,955,178,170],
  [9,1010,1400,215,175],[8,1175,1500,200,188],[1,965,1560,161,177],
  [0,1950,740,265,258],[4,2190,905,194,184],[8,1770,986,178,174],
  [1,2280,650,145,158],[9,2095,1005,180,150],
  [0,1650,1425,195,194],[8,2200,1370,185,180],
  [4,920,303,194,184],[0,1120,276,201,200],[8,1880,290,193,187],
  [1,2200,353,158,165],[0,2690,1050,161,161],[8,280,875,160,153],
  [1,2650,1380,145,160],[0,820,1810,128,126]
 ];
 for(const [i,x,y,w,h] of designed)add(i,x,y,w,h,0);
 // Larger trees and flower arches take priority over their smaller borders.
 const kinds=[0,1,4,5,7,8,9,0,1,8,4,6,11,2,10];
 for(let pass=0;pass<2;pass++)for(let y=175;y<H-100;y+=137)for(let x=130;x<W-100;x+=151){
  const px=x+(rnd()-.5)*95,py=y+(rnd()-.5)*84,i=kinds[Math.floor(rnd()*kinds.length)],w=(pass===0?148:109)+rnd()*(pass===0?78:43);
  add(i,px,py,w,i===0||i===1||i===8?w*1.02:w*.77,0);
 }
 // Deep beds of paper flowers nestle along the stone lanes, not bridge rails.
 for(const [u,v] of edges){const g=geometry(u,v);
  for(let s of [-1,1])for(let dist=61;dist<g.length-42;dist+=62+rnd()*32){
   const p=edgePoint(u,v,dist/g.length),nx=-Math.sin(p.angle),ny=Math.cos(p.angle),off=R/2+57+rnd()*27,k=[2,6,10,11,2,6,3][Math.floor(rnd()*7)],w=82+rnd()*40;
   add(k,p.x+nx*s*off,p.y+ny*s*off,w,k===3?100:w*.82,0);
  }
 }
 // Fill the perimeter and remaining gaps with smaller greenery, retaining
 // clear, grassy shoulders and the visual separation from the sky.
 for(let y=110;y<H-65;y+=71)for(let x=81;x<W-70;x+=82){
  const px=x+(rnd()-.5)*65,py=y+(rnd()-.5)*62,i=[2,6,10,11][Math.floor(rnd()*4)],w=73+rnd()*45;
  add(i,px,py,w,w*.75,0);
 }
 cloudPlacedDecor.sort((a,b)=>(a.y+a.h/2)-(b.y+b.h/2));
 // Use rendered paper sprite cutouts; the fallback is intentionally grounded.
 for(const [idx,p] of cloudPlacedDecor.entries()){
  p.sway=nyReady(cloudDecor)&&idx%3===0&&[0,8,11].includes(p.i);if(p.sway)continue;
  if(!cloudDecorPiece(c,p.i,p.x,p.y,p.w,p.h,{flip:p.flip})){
   if([0,1,8].includes(p.i))tree(c,p.x,p.y+p.h*.34,p.w/95,p.i%4);
   else {bush(c,p.x,p.y+p.h*.2,p.w/55);for(let k=0;k<5;k++)flower(c,p.x+(k-2)*p.w*.12,p.y+(k%2)*8,['#f6a7cb','#fff1bf','#dcb9e8','#fff8ef','#ffe27e'][k]);}
  }
 }
}
function cloudDrawDynamicGarden(c,T,visible=()=>true){
 for(const p of cloudPlacedDecor)if(p.sway&&visible(p.x,p.y,p.w)){
  // Anchor swaying foliage to its real foot, rather than floating in place.
  const [,,sw,sh]=CLOUD_DECOR_RECTS[p.i],h=sh*Math.min(p.w/sw,p.h/sh);
  cloudDecorPiece(c,p.i,p.x,p.y+h/2,p.w,p.h,{bottom:true,flip:p.flip,angle:.022*Math.sin(T*.72+p.phase)});
 }
}
function drawCloudLand(){
 const path=cloudLandPath();a.clearRect(0,0,W,H);cloudDrawGround(a,path);
 cloudPaintAcademySky(a);cloudDrawRoads(a);cloudPopulateGarden(a,path);
 cloudFrameAcademy(a);cloudDrawRainbowBridge(a);
 for(let i=0;i<CLOUD_LAYOUT.islands.length;i++)cloudIsland(a,i);
}
const CLOUD_PREF='paperTownCloudPrefs1',CLOUD_FOUND='paperTownCloudFinds1';
const cloudPrefs=Object.assign({time:'day',bus:'yellow',music:70,ambient:55,effects:80,motion:true},farmRead(CLOUD_PREF,{}));
if(!['morning','day','evening'].includes(cloudPrefs.time))cloudPrefs.time='day';if(!['yellow','pink','blue'].includes(cloudPrefs.bus))cloudPrefs.bus='yellow';
for(const k of ['music','ambient','effects'])cloudPrefs[k]=clampCloud(Number(cloudPrefs[k]),0,100);
function clampCloud(v,l,h){return Math.min(h,Math.max(l,Number.isFinite(v)?v:l))}
const cloudFound=new Set((Array.isArray(farmRead(CLOUD_FOUND,[]))?farmRead(CLOUD_FOUND,[]):[]).filter(i=>Number.isInteger(i)&&i>=0&&i<CLOUD_LAYOUT.treasures.length));
const cloudMotion=()=>cloudPrefs.motion&&!farmReduced?.matches;
const cloudNow=()=>performance.now()/1000;
let cloudBoards=[],cloudSparkles=[],cloudTrail=[],cloudHeading=0,cloudTouched={},cloudWinAt=0,cloudFinishTimer=null,cloudLastSave=0,cloudLastTone=0,cloudWind=null,cloudWindGain=null;
for(const [id,key] of [['cloudTime','time'],['cloudBusStyle','bus'],['cloudMusic','music'],['cloudAmbient','ambient'],['cloudEffects','effects'],['cloudMotion','motion']]){
 const el=document.getElementById(id);if(el.type==='checkbox')el.checked=cloudPrefs[key];else el.value=cloudPrefs[key];el.addEventListener('input',()=>{cloudPrefs[key]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;farmWrite(CLOUD_PREF,cloudPrefs);if(typeof config!=='undefined')farmApplyMusic()})
}
function cloudMusicLevel(){return .5*cloudPrefs.music/100}
function cloudStopNoise(){if(cloudWindGain&&audio)try{cloudWindGain.gain.setTargetAtTime(0,audio.currentTime,.14)}catch(_){}}
function cloudWindBed(){
 if(!audio||audio.state!=='running'||muted||bookOpen||document.hidden||!cloudPrefs.ambient){cloudStopNoise();return}
 try{if(!cloudWind){const n=audio.sampleRate*4,b=audio.createBuffer(1,n,audio.sampleRate),d=b.getChannelData(0);let s=0;for(let i=0;i<n;i++){s=.988*s+(Math.random()*2-1)*.013;d[i]=s}const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=410;cloudWind=audio.createBufferSource();cloudWind.buffer=b;cloudWind.loop=true;cloudWindGain=audio.createGain();cloudWindGain.gain.value=0;cloudWind.connect(f).connect(cloudWindGain).connect(audio.destination);cloudWind.start()}cloudWindGain.gain.setTargetAtTime(.18*cloudPrefs.ambient/100,audio.currentTime,.25)}catch(_){}
}
function cloudSound(kind,ambient=false){const phrases={feather:[[0,784,784,.21],[.12,1047,1047,.23],[.26,1319,1319,.36]],breeze:[[0,523,659,.26],[.23,784,659,.34]],stars:[[0,1047,1047,.31],[.26,1568,1568,.34]],falls:[[0,880,440,.3],[.12,660,330,.4]],balloon:[[0,523,784,.3],[.21,988,784,.32]],fairy:[[0,659,784,.24],[.2,988,1175,.3]]};
 farmTone(phrases[kind]||phrases.breeze,ambient?cloudPrefs.ambient*.00018:cloudPrefs.effects*.00062)}
function cloudTripKey(free=freeDrive){return 'paperTownCloudTrip1-'+(free?'explore':'school')}
function cloudHasSave(free=false){const s=farmRead(cloudTripKey(free),null);return !!s&&s.version===1&&Number.isInteger(s.node)}
function cloudSaveTrip(){if(!state||state.done||!isCloudPilot()||!state.cloudStarted)return;farmWrite(cloudTripKey(),{version:1,node:state.node,from:state.from,to:state.to,t:state.t,dir:state.dir,got:[...state.got]});cloudLastSave=cloudNow()}
function cloudClearTrip(){try{localStorage.removeItem(cloudTripKey())}catch(_){}}
function cloudRestoreTrip(){
 const s=farmRead(cloudTripKey(),null);if(!s||s.version!==1||!Number.isInteger(s.node)||!nodes[s.node]||!dirs[s.dir]||!Array.isArray(s.got))return;
 state.node=s.node;state.dir=s.dir;state.got=new Set(s.got.filter(i=>Number.isInteger(i)&&i>=0&&i<stops.length));
 if(Number.isInteger(s.from)&&Number.isInteger(s.to)&&nodes[s.from]?.adj[s.dir]===s.to&&Number.isFinite(s.t)&&s.t>=0&&s.t<=1){state.from=s.from;state.to=s.to;state.t=s.t}
 state.cloudStarted=true;updateObjective();const p=position();cam.x=p.x;cam.y=p.y
}
function cloudCancelFinish(){if(cloudFinishTimer!=null)clearTimeout(cloudFinishTimer);cloudFinishTimer=null}
function cloudResetTransient(){cloudCancelFinish();cloudBoards=[];cloudSparkles=[];cloudTrail=[];cloudHeading=null;cloudTouched={};cloudWinAt=0;cloudLastSave=0;cloudLastTone=cloudNow()+6}
function cloudBoard(i){state.cloudStarted=true;cloudBoards.push({i,time:cloudNow(),p:{...nodes[stops[i].node]}});cloudSaveTrip()}
const CLOUD_WALK_TIME=3.1,CLOUD_WALK_GAP=.52;
function cloudFinish(){
 cloudWinAt=cloudNow();farmCloseJournal();setMapOpen(false);completeLevel();
 cloudFinishTimer=setTimeout(()=>{if(isCloudPilot()&&state.done&&!bookOpen){objective.textContent='Everyone has arrived!';chime(true);modal.classList.add('show');document.getElementById('winHome').focus()}cloudFinishTimer=null},cloudMotion()?Math.ceil((.4+CLOUD_WALK_TIME+(stops.length-1)*CLOUD_WALK_GAP+.65)*1000):1100)
}
// Hold the bus still and gently frame the bridge/academy after the drop-off.
function cloudFinalCameraY(p){
 if(!state.done||!cloudWinAt)return p.y;
 const target=(CLOUD_LAYOUT.islands[5].y+p.y)/2-8;
 const f=cloudMotion()?clamp((cloudNow()-cloudWinAt)/.85,0,1):1;
 return p.y+(target-p.y)*f*f*(3-2*f)
}
function cloudWalkPoint(p,f,i){
 const base=CLOUD_LAYOUT.academyWalk,x=CLOUD_LAYOUT.points.academy[0],lane=(i%2===0?-1:1)*10;
 // Unload at the bus door, walk up the curb, cross the rainbow and
 // finish at the center of the academy's front doorway.
 if(f<.19){const t=f/.19;return {x:p.x+44+(x-p.x-44+lane)*t,y:p.y-12+(base.startY-p.y+12)*t}}
 if(f<.83){const t=(f-.19)/.64,[bx,by]=cloudBridgePoint(t,lane);return {x:bx,y:by}}
 const t=(f-.83)/.17;
 return {x:x+lane*(1-t),y:base.bridgeTopY+(base.doorY-base.bridgeTopY)*t}
}
function cloudDrawSchoolWalk(c,p,n){
 const age=n-cloudWinAt;
 if(!cloudMotion())return;
 // Later kids are nearer the viewer, so render the oldest first.
 for(const [i,s] of stops.entries()){
  const f=(age-.4-i*CLOUD_WALK_GAP)/CLOUD_WALK_TIME;
  if(f<0||f>=1)continue;
  const w=cloudWalkPoint(p,f,i),step=Math.sin((age-i*CLOUD_WALK_GAP)*17),scale=1-f*.15,alpha=f>.93?(1-f)/.07:Math.min(1,f*25);
  c.save();c.globalAlpha=alpha;ellipse(c,w.x,w.y+1,17*scale,6*scale,'#706b9350',null);c.restore();
  cloudRider(c,s,w.x,w.y-Math.abs(step)*2.4,63*scale,78*scale,{bottom:true,alpha,angle:step*.027,scaleY:1+.016*Math.cos(age*17)});
 }
 // A welcoming star at the doorway as each child reaches school.
 for(let i=0;i<stops.length;i++){
  const f=age-(.4+i*CLOUD_WALK_GAP+CLOUD_WALK_TIME);
  if(f<0||f>.65)continue;
  c.save();c.globalAlpha=(1-f/.65)*.85;
  for(let j=0;j<5;j++){const a=j*Math.PI*2/5;cloudStar(c,CLOUD_LAYOUT.points.academy[0]+Math.cos(a)*(12+f*26),CLOUD_LAYOUT.academyWalk.doorY-30+Math.sin(a)*(12+f*26),4+(j%2),'#ffec9d')}
  c.restore()
 }
}
function cloudTick(t){
 if(bookOpen||state.done||document.hidden){cloudStopNoise();return}
 if(state.from!=null||state.got.size)state.cloudStarted=true;
 if(state.cloudStarted&&t-cloudLastSave>1.3)cloudSaveTrip();
 cloudWindBed();if(!muted&&cloudPrefs.ambient&&t>cloudLastTone){cloudSound(['breeze','stars','fairy'][Math.floor(Math.random()*3)],true);cloudLastTone=t+13+Math.random()*10}
}
function cloudRefreshUI(){
 farmTools.hidden=false;document.getElementById('discoveryIcon').textContent='🪶';farmDiscoveryCount.textContent=cloudFound.size+'/'+CLOUD_LAYOUT.treasures.length;
 farmBookButton.setAttribute('aria-label','Open Cloudtop feather book, '+cloudFound.size+' of 5 feathers');farmJournal.setAttribute('aria-label','Cloudtop feather book');farmJournal.querySelector('h3').textContent='Golden feather hunt';farmDiscoveryList.replaceChildren();
 for(const [i,d] of CLOUD_LAYOUT.treasures.entries()){const li=document.createElement('li'),sym=document.createElement('span'),label=document.createElement('span'),sub=document.createElement('small');const ic=document.createElement('canvas');ic.width=46;ic.height=46;ic.style.width='37px';ic.style.height='37px';if(cloudSprite(ic.getContext('2d'),7,23,23,40,40))sym.append(ic);else sym.textContent='🪶';label.textContent=d.name;sub.textContent=cloudFound.has(i)?'Discovered!':d.clue;label.append(sub);li.classList.toggle('found',cloudFound.has(i));li.append(sym,label);farmDiscoveryList.append(li)}
}
function cloudTap(sx,sy){
 if(bookOpen||state.done)return;const off=cameraOffset(),x=off.left+sx/zoom,y=off.top+sy/zoom,dist=p=>Math.hypot(x-p[0],y-p[1]);
 const i=CLOUD_LAYOUT.treasures.findIndex((d,i)=>!cloudFound.has(i)&&dist(d.at)<55/Math.min(1,zoom));
 if(i>=0){cloudFound.add(i);farmWrite(CLOUD_FOUND,[...cloudFound]);cloudRefreshUI();cloudSparkles.push({x:CLOUD_LAYOUT.treasures[i].at[0],y:CLOUD_LAYOUT.treasures[i].at[1],t:cloudNow()});cloudSound('feather');notify(cloudFound.size===CLOUD_LAYOUT.treasures.length?'All five golden feathers! Wonderful exploring!':'Found: '+CLOUD_LAYOUT.treasures[i].name+'!');return}
 const q=CLOUD_LAYOUT.islands.find(a=>dist([a.x,a.y])<a.w*.37);
 if(q){const kinds=['breeze','stars','balloon','falls','fairy','stars'],idx=CLOUD_LAYOUT.islands.indexOf(q);cloudTouched[q.node]=cloudNow();cloudSparkles.push({x,y,t:cloudNow()});cloudSound(kinds[idx]);notify(['Whoosh! Feel the mountain breeze.','The stars are waking up!','Ready to float away?','Listen to the sparkling garden fountain.','A little fairy magic!','Welcome to Cloudtop Academy!'][idx])}
}
function cloudGlow(c,x,y,r,color,alpha){c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function cloudStar(c,x,y,r,col){farmStar(c,x,y,r,col)}
function cloudBird(c,x,y,s,t,flip){c.save();c.translate(x,y);c.scale(flip?-s:s,s);const f=Math.sin(t*5)*10;c.fillStyle='#fdf8eb';c.strokeStyle='#768eae';c.lineWidth=2.2;c.beginPath();c.moveTo(-28,-f);c.quadraticCurveTo(-12,-22+f,0,2);c.quadraticCurveTo(11,-22-f,28,f);c.quadraticCurveTo(10,-7,2,8);c.quadraticCurveTo(-15,-7,-28,-f);c.fill();c.stroke();ellipse(c,1,3,7,4,'#f9dfbb',null);c.restore()}
function drawCloudAtmosphere(c,t){
 const T=cloudMotion()?t:0,p=position(),n=cloudNow(),v=cameraOffset(),visible=(x,y,r)=>x+r>=v.left&&x-r<=v.left+vw/zoom&&y+r>=v.top&&y-r<=v.top+vh/zoom;
 // Hot-air balloons and birds remain independent ambient scenery.
 // All moving background clouds are now drawn underneath the terrain.
 for(let i=0;i<3;i++){const f=(T*.007+i*.35)%1,x=95+f*(W-190),y=i===1?H-45:66+i*29+18*Math.sin(f*7+i);if(visible(x,y,130))cloudSprite(c,8,x,y,108,147,{angle:.055*Math.sin(T*.55+i),alpha:.8})}
 for(let i=0;i<4;i++){const f=(T*.028+i*.24)%1,x=-75+f*(W+150),y=i%2?H-26:90+20*Math.sin(f*12+i);if(visible(x,y,40))cloudBird(c,x,y,.69,T+i,i%2===1)}
 cloudDrawDynamicGarden(c,T,visible);
 cloudWindmill(c,T);
 // Butterflies flutter around flowerbeds while lanterns and stars gently glow.
 // Their small flight radius is entirely decorative, outside the bus lanes.
 for(const [i,q] of cloudPlacedDecor.entries()){
  if(!visible(q.x,q.y,120))continue;
  if(q.i===3){cloudGlow(c,q.x,q.y-q.h*.24,19,'#fff0b7',.20+.18*Math.sin(T*1.1+q.phase)**2);continue}
  if(i%5===0&&[0,2,6,8,11].includes(q.i)){
   const x=q.x+Math.sin(T*.8+q.phase)*22,y=q.y-q.h*.31+Math.cos(T*1.1+q.phase)*12,flap=3+5*Math.abs(Math.sin(T*10+q.phase));
   c.save();c.translate(x,y);c.rotate(.25*Math.sin(T+q.phase));const col=['#cf8dd9','#f7bc67','#b3d9f4','#f5a1b6'][i%4];
   ellipse(c,-flap*.65,-2,flap,5,col,'#fff3e1',.8);ellipse(c,flap*.65,-2,flap,5,col,'#fff3e1',.8);
   ellipse(c,-flap*.55,3,flap*.7,3.5,col,null);ellipse(c,flap*.55,3,flap*.7,3.5,col,null);ellipse(c,0,0,1.7,5,'#97736a',null);c.restore();
  }
  if(i%6===1&&[0,2,6,8,11].includes(q.i)){
   const f=(T*.14+q.phase)%1,x=q.x+Math.sin(q.phase)*q.w*.26+Math.sin(f*5+q.phase)*17,y=q.y-q.h*.3-f*44;
   c.save();c.globalAlpha=.6*Math.sin(f*Math.PI);ellipse(c,x,y,2.8,2.4,'#fff7d6',null);c.restore()
  }
 }
 // The garden fountain has animated glints on its water, not a drop-off.
 const fountain=CLOUD_LAYOUT.islands[3],fx=fountain.x,fy=fountain.y+15;
 if(visible(fx,fy,170))for(let i=0;i<16;i++){const f=(T*.45+i*.13)%1,a=i*2.399,x=fx+Math.cos(a)*(12+f*51),y=fy+Math.sin(a)*f*23-24*Math.sin(f*Math.PI);c.save();c.globalAlpha=.25+.56*Math.sin(Math.PI*f);ellipse(c,x,y,2.8,3.8,'#eaffff',null);c.restore()}
 for(let i=0;i<15;i++){const x=1480+Math.sin(i*7.8)*190,y=178+Math.cos(i*3.17)*100;if(!visible(x,y,20))continue;c.save();c.globalAlpha=.22+.58*Math.pow(Math.max(0,Math.sin(T*1.7+i)),3);cloudStar(c,x,y,3+i%4,'#fff5bd');c.restore()}
 for(const [i,d] of CLOUD_LAYOUT.treasures.entries())if(!cloudFound.has(i)&&visible(...d.at,65)){const [x,y]=d.at;cloudGlow(c,x,y,48,'#ffed8e9e',.4);if(!cloudSprite(c,7,x,y+Math.sin(T*1.8+i)*4,53,65,{angle:.08*Math.sin(T+i)}))text(c,'🪶',x,y,41);cloudStar(c,x+24,y-22,5,'#fff6d4')}
 cloudSparkles=cloudSparkles.filter(v=>n-v.t<1.5);for(const s of cloudSparkles){const f=(n-s.t)/1.5;for(let i=0;i<9;i++){const a=i*Math.PI*2/9,r=12+(cloudMotion()?f:0)*58;c.save();c.globalAlpha=1-f;cloudStar(c,s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,6*(1-f)+2,'#fff0a5');c.restore()}}
 if(cloudPrefs.time==='morning'){const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#ffae7966');g.addColorStop(1,'#f8db9b1a');c.fillStyle=g;c.fillRect(0,0,W,H)}
 if(cloudPrefs.time==='evening'){c.fillStyle='#374b865d';c.fillRect(0,0,W,H);for(const q of CLOUD_LAYOUT.islands){cloudGlow(c,q.x,q.y,120,'#ffd484ab',.37);for(let i=0;i<3;i++)cloudGlow(c,q.x-65+i*65,q.y+40,42,'#ffedac',.31)}}
}
function cloudWindmill(c,T){
 // A separate blade-free art layer and a paper fan share the exact hub.
 // Rotating the fan never rotates the building or surrounding landscape.
 if(!nyReady(cloudGarden))return;
 const x=487,y=299;
 c.save();c.translate(x,y);c.scale(.83,.83);c.rotate(T*.39+.65);c.shadowColor='#8364525e';c.shadowBlur=3;c.shadowOffsetY=3;
 for(let i=0;i<4;i++){c.rotate(Math.PI/2);
  poly(c,[[6,-6],[3,-115],[13,-116],[13,-6]],'#cb985c','#a27354',1.7);
  poly(c,[[12,-12],[14,-111],[51,-106],[35,-14]],'#f7e1b8','#b88a59',2.1);
  for(let n=1;n<5;n++)line(c,[[13,-13-n*19],[36+n*3,-13-n*19]],'#d6b48a',2);
  line(c,[[15,-105],[47,-102]],'#fff4dc',2.2)
 }
 c.shadowColor='transparent';ellipse(c,0,0,13,13,'#e7b85c','#ae804d',2.2);ellipse(c,0,0,6,6,'#fff0ae','#d09b49',1.4);c.restore();
}
function cloudBus(c,p,T){
 const heading=p.angle??cloudHeading??({E:0,W:Math.PI,N:-Math.PI/2,S:Math.PI/2}[state.dir]);cloudHeading=heading;
 const move=state.from!=null&&active,bob=cloudMotion()?Math.sin(T*(move?9:2.4))*3.2:0;
 const flip=Math.cos(heading)<0,tilt=flip?heading-Math.PI:heading,rot=Math.atan2(Math.sin(tilt),Math.cos(tilt))*.27;
 ellipse(c,p.x,p.y+20,65,19,'#877e9f45',null);
 c.save();c.translate(p.x,p.y-13+bob);c.rotate(rot);if(cloudPrefs.bus!=='yellow')c.filter=cloudPrefs.bus==='pink'?'hue-rotate(310deg) saturate(1.05)':'hue-rotate(155deg) saturate(.92)';
 if(!cloudSprite(c,0,0,0,178,144,{flip,scaleY:cloudMotion()?1+.025*Math.sin(T*7):1})){rr(c,-57,-25,114,54,14,'#f7c55a','#896c52',4);for(let i=0;i<4;i++)rr(c,-45+i*23,-14,18,23,3,'#b4e2e8','#7a9ca1',2);poly(c,[[-32,-5],[-95,-40],[-68,7],[-32,17]],'#fff3d7','#c3a58a',3)}c.filter='none';c.restore()
}
function drawCloudWorld(c,p,t){
 const T=cloudMotion()?t:0,n=cloudNow(),dest=nodes[school];
 if(cloudMotion()&&!bookOpen&&state.from!=null&&active){const last=cloudTrail.at(-1);if(!last||Math.hypot(last.x-p.x,last.y-p.y)>17)cloudTrail.push({x:p.x,y:p.y,t:n})}
 cloudTrail=cloudTrail.filter(s=>n-s.t<1.8);
 if(cloudMotion())for(const [i,s] of cloudTrail.entries()){const f=(n-s.t)/1.8;c.save();c.globalAlpha=(1-f)*.8;cloudGlow(c,s.x,s.y+8,42,'#fff1a6c7',.58);cloudStar(c,s.x+Math.sin(i*8)*20,s.y-13+Math.cos(i*5)*20,5+(i%3),['#fff6bf','#e8c8ff','#e6fbff'][i%3]);c.restore()}
 marker(c,dest.x,dest.y,'school',state.target===school,T);
 if(!freeDrive)for(const [i,s] of stops.entries()){if(state.got.has(i))continue;const q=nodes[s.node],x=q.x+s.dx,y=q.y+s.dy,bob=cloudMotion()?Math.sin(T*2.4+i)*3:0;marker(c,q.x,q.y,'kid',state.target===s.node,T);cloudRider(c,s,x,y+bob,100,122,{bottom:true});const w=Math.max(68,s.name.length*11+20);rr(c,x-w/2,y-142,w,25,8,'#fff6dd','#b69f97',1.6);text(c,s.name,x,y-129,17,'#554e69')}
 cloudBoards=cloudBoards.filter(b=>n-b.time<.85);if(cloudMotion())for(const b of cloudBoards){const f=clamp((n-b.time)/.85,0,1),s=stops[b.i];cloudRider(c,s,(b.p.x+s.dx)*(1-f)+p.x*f,(b.p.y+s.dy)*(1-f)+p.y*f-30*Math.sin(f*Math.PI),100*(1-f*.55),122*(1-f*.55),{bottom:true,alpha:1-f*.33})}
 cloudBus(c,p,T);
 if(state.done&&cloudWinAt)cloudDrawSchoolWalk(c,p,n);
 updateAtlantisButtons()
}
