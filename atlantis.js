"use strict";
// A continuous underwater landscape with asymmetric, meandering swim
// streets. These roads are traced directly along the actual illustrated
// currents. Three neighborhood loops meet at real, gentle junctions; no
// geometric tiles, no outside highway, and no road dead ends.
const ATL_SCALE=1.5;
const ATL_POINTS={
 westTop:[287,212],northCave:[446,158],northReef:[660,234],northJunction:[879,245],temple:[1108,194],eastTop:[1327,231],
 academy:[330,344],leftGarden:[300,527],southWestJunction:[592,531],pearl:[704,506],center:[806,479],centerChannel:[880,369],
 palace:[1102,550],eastJunction:[1370,525],rightPass:[1310,359],eastBend:[1474,554],rightBottom:[1444,625],lowerRight:[1346,740],shipwreck:[933,778],lowerReef:[505,698]
};
const ATL_ROADS=[
 ['westTop','E','northCave',[[327,181],[388,161]]],
 ['northCave','E','northReef',[[522,176],[588,207]]],
 ['northReef','E','northJunction',[[731,247],[812,248]]],
 ['northJunction','E','temple',[[940,221],[1000,198],[1058,190]]],
 ['temple','E','eastTop',[[1170,209],[1234,233],[1280,239]]],
 ['westTop','S','academy',[[283,238],[308,273],[330,307]]],
 ['academy','S','leftGarden',[[314,373],[274,404],[225,435],[197,464],[219,493],[261,514]]],
 ['leftGarden','E','southWestJunction',[[380,526],[459,517],[529,522]]],
 ['southWestJunction','E','pearl',[[638,523],[677,514]]],
 ['pearl','E','center',[[761,484]]],
 ['northJunction','S','centerChannel',[[898,276],[909,312],[896,341]]],
 ['centerChannel','S','center',[[848,408],[821,444]]],
 ['center','E','palace',[[883,498],[951,519],[1017,542]]],
 ['palace','E','eastJunction',[[1185,551],[1260,538],[1338,519]]],
 ['eastTop','S','rightPass',[[1291,258],[1310,286],[1320,319]]],
 ['rightPass','S','eastJunction',[[1299,391],[1320,422],[1355,453],[1365,478]]],
 // The lower reef entrance really forks EAST. Split off the bend so the
 // on-screen right arrow and a right swipe both enter the visible channel.
 ['eastJunction','E','eastBend',[[1410,528],[1445,535]]],
 ['eastBend','S','rightBottom',[[1477,576],[1468,598]]],
 ['rightBottom','S','lowerRight',[[1402,650],[1361,686],[1340,715]]],
 ['lowerRight','W','shipwreck',[[1302,760],[1235,764],[1160,750],[1080,746],[1001,759]]],
 ['shipwreck','W','lowerReef',[[850,797],[764,800],[680,790],[603,761],[542,736],[512,714]]],
 ['southWestJunction','S','lowerReef',[[609,559],[586,600],[548,635],[520,665]]]
];
const ATL_NAMES=['Coral','Finn','Pearl','Kai','Marina','Nico','Luna','Reef','Mira','Caspian'];
const ATL_COLORS=['#e8af78','#65bad9','#a986d5','#72c6aa','#e88d9b','#77c5be'];
const ATL_STOPS=[['northCave',9,-8],['temple',24,-13],['academy',-35,34],['leftGarden',-24,-12],['pearl',35,-12],['rightPass',37,40],['rightBottom',45,12],['shipwreck',14,-10],['lowerReef',-39,39],['centerChannel',-34,24]];
const ATL_KELP=[[41,232,95],[286,150,78],[433,326,104],[735,199,90],[1060,133,89],[1180,173,80],[1430,148,78],[1653,289,98],[1410,351,86],[1246,464,77],[845,617,107],[1113,700,84],[1475,740,84],[430,867,112],[1355,862,98],[236,647,84],[68,613,91]];
const ATL_LEVEL={name:'Atlantis Adventure',theme:'atlantis',art:'atlantis',sticker:'Ocean Explorer',icon:'🐢',note:'Explore the winding coral currents and ferry merfolk to the palace',w:2508,h:1411.5,x:[],y:[],roadWidth:68,blocked:[],spawn:[0,0],spawnDir:'W',kids:ATL_NAMES.map((_,i)=>[i,0]),palette:['#248e9c','#71c9c7','#70cfcc']};
LEVELS.push(ATL_LEVEL);
const atlantisScene=document.getElementById('art-atlantis'),atlantisAtlas=document.getElementById('atlantisAtlas'),atlantisLife=document.getElementById('atlantisLife');
sceneImages.atlantis=atlantisScene;
const isAtlantis=()=>config.theme==='atlantis';
function configureAtlantisGraph(){
 const ids=Object.fromEntries(Object.keys(ATL_POINTS).map((k,i)=>[k,i]));
 nodes=Object.values(ATL_POINTS).map(([x,y])=>({x:x*ATL_SCALE,y:y*ATL_SCALE,adj:{}}));
 edges=[];edgeGeometries=new Map();school=ids.palace;config.spawnNode=ids.center;
 for(const [start,d,end,via=[]] of ATL_ROADS){
  const u=ids[start],v=ids[end],a=nodes[u],b=nodes[v];
  if(a.adj[d]!=null||b.adj[opp[d]]!=null)throw Error('Atlantis lane port conflict: '+start+' '+end);
  a.adj[d]=v;b.adj[opp[d]]=u;edges.push([u,v,d]);
  const raw=[ATL_POINTS[start],...via,ATL_POINTS[end]].map(([x,y])=>({x:x*ATL_SCALE,y:y*ATL_SCALE}));
  const points=[];let length=0;
  const push=(x,y)=>{const prev=points.at(-1);if(prev)length+=Math.hypot(x-prev.x,y-prev.y);points.push({x,y,distance:length})};
  push(raw[0].x,raw[0].y);
  for(let i=0;i<raw.length-1;i++){
   const p0=raw[Math.max(i-1,0)],p1=raw[i],p2=raw[i+1],p3=raw[Math.min(i+2,raw.length-1)],n=Math.max(3,Math.ceil(Math.hypot(p2.x-p1.x,p2.y-p1.y)/7));
   for(let j=1;j<=n;j++){const t=j/n,t2=t*t,t3=t2*t,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);push(f('x'),f('y'))}
  }
  edgeGeometries.set(edgeKey(u,v),{u,v,d,points,length});
 }
 stops=ATL_STOPS.map(([key,dx,dy],i)=>({node:ids[key],name:ATL_NAMES[i],color:ATL_COLORS[i%6],sprite:2+i%6,dx:dx*ATL_SCALE,dy:dy*ATL_SCALE}));
}
function drawAtlantisLand(){
 a.fillStyle='#238ca1';a.fillRect(0,0,W,H);
 if(nyReady(atlantisScene)){a.drawImage(atlantisScene,0,0,W,H);return;}
 // The original illustrated background already shows soft natural current
 // borders. A fallback still displays the exact same valid route graph.
 a.save();a.beginPath();for(const [u,v] of edges){const pts=edgePath(u,v);a.moveTo(pts[0].x,pts[0].y);for(const p of pts.slice(1))a.lineTo(p.x,p.y)}a.lineCap='round';a.lineJoin='round';a.strokeStyle='#a7ede4';a.lineWidth=94;a.stroke();a.strokeStyle='#35aebb';a.lineWidth=73;a.stroke();a.restore();
}
// Resolve diagonal swipes toward the nearest real channel. Straight arrow
// keys map to the unique upward/downward/horizontal ports as before.
function atlSwipeDirection(dx,dy,fallback){
 const from=state.from==null?state.node:state.to,p=nodes[from],distance=Math.hypot(dx,dy);
 const cardinal=Math.abs(dx)<Math.abs(dy)*.30||Math.abs(dy)<Math.abs(dx)*.30;
 // A cardinal swipe is exact if a matching port exists. Otherwise consider
 // the actual direction of the curved waterway, even for straight swipes.
 if(cardinal&&(state.from!=null||p.adj[fallback]!=null))return fallback;
 let best=fallback,bestDot=.43;
 for(const [d,i] of Object.entries(p.adj)){
  const q=edgePoint(from,i,.20),vx=q.x-p.x,vy=q.y-p.y,dot=(vx*dx+vy*dy)/(Math.hypot(vx,vy)*distance);
  if(dot>bestDot){bestDot=dot;best=d}
 }
 if(state.from!=null){
  const start=nodes[state.from],end=nodes[state.to],vx=end.x-start.x,vy=end.y-start.y,score=(vx*dx+vy*dy)/(Math.hypot(vx,vy)*distance);
  if(score>bestDot+.04)best=state.dir;
  else if(-score>bestDot+.04)best=opp[state.dir];
 }
 return best;
}
let atlButtonSignature='';
function updateAtlantisButtons(){
 const at=state.from==null?state.node:state.to,p=nodes[at];
 const signature=Object.entries(p.adj).map(([d,n])=>d+n).join(':');if(signature===atlButtonSignature)return;atlButtonSignature=signature;
 for(const b of buttons){const d=b.dataset.dir,n=p.adj[d],q=n==null?null:nodes[n];let glyph={N:'▲',S:'▼',W:'◀',E:'▶'}[d],label=(isAtlantis()?'Swim ':'Drive ')+{N:'up',S:'down',W:'left',E:'right'}[d];
  if(q&&(d==='N'||d==='S')&&Math.abs(q.x-p.x)>Math.abs(q.y-p.y)*.42){glyph=d==='N'?(q.x>p.x?'↗':'↖'):(q.x>p.x?'↘':'↙');label+='-'+(q.x>p.x?'right':'left')}
  b.textContent=glyph;b.setAttribute('aria-label',label);b.classList.toggle('no-lane',n==null);
 }
}
function restoreAtlantisButtons(){atlButtonSignature='';for(const b of buttons){const d=b.dataset.dir;b.classList.remove('no-lane');b.textContent={N:'▲',S:'▼',W:'◀',E:'▶'}[d];b.setAttribute('aria-label',{N:'Drive up',S:'Drive down',W:'Drive left',E:'Drive right'}[d]);}}
// Render isolated paper sprites with a small soft shadow; atlas crops are
// prepared offline, so no expensive per-frame pixel filtering is needed.
const ATL_RECTS=[[35, 83, 308, 242], [401, 40, 292, 290], [781, 46, 252, 296], [1135, 38, 236, 299], [63, 387, 253, 311], [413, 378, 257, 317], [774, 387, 260, 310], [1130, 382, 255, 316], [74, 734, 226, 316], [394, 734, 289, 313], [801, 803, 207, 164], [1153, 803, 208, 163]];
function atlSprite(c,index,x,y,width,height,flip=false,anchor='center',rot=0){
 if(!nyReady(atlantisAtlas)||!ATL_RECTS[index])return false;
 const [sx,sy,sw,sh]=ATL_RECTS[index],f=Math.min(width/sw,height/sh),w=sw*f,h=sh*f;
 c.save();c.translate(x,y);c.rotate(rot);if(flip)c.scale(-1,1);c.shadowColor='#164e5960';c.shadowBlur=3;c.shadowOffsetX=2;c.shadowOffsetY=3;
 c.drawImage(atlantisAtlas,sx,sy,sw,sh,-w/2,anchor==='bottom'?-h:-h/2,w,h);c.restore();return true;
}
const atlantisReducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
let atlFrameBounds=null;
const atlVisible=(x,y,r)=>!atlFrameBounds||x+r>atlFrameBounds.left&&x-r<atlFrameBounds.right&&y+r>atlFrameBounds.top&&y-r<atlFrameBounds.bottom;
const ATL_LIFE_RECTS=[[12,63,332,255],[396,57,272,282],[751,69,303,250],[1145,93,244,202],[99,393,179,284],[398,423,289,225],[767,423,271,220],[1100,432,328,209],[99,721,184,318],[391,760,304,269],[778,750,207,280],[1087,817,343,175]];
function atlLife(c,index,x,y,maxW,maxH,{flip=false,rot=0,scaleX=1,scaleY=1,alpha=1,bottom=false}={}){
 if(!nyReady(atlantisLife)||!ATL_LIFE_RECTS[index]||!atlVisible(x,y,Math.max(maxW,maxH)))return;
 const [sx,sy,sw,sh]=ATL_LIFE_RECTS[index],f=Math.min(maxW/sw,maxH/sh),w=sw*f,h=sh*f;
 c.save();c.translate(x,y);c.rotate(rot);c.scale(flip?-scaleX:scaleX,scaleY);c.globalAlpha*=alpha;
 c.drawImage(atlantisLife,sx,sy,sw,sh,-w/2,bottom?-h:-h/2,w,h);c.restore();
}
// Bending individual horizontal slices keeps the roots fixed while the tips
// of the plant flex with a slow current. The same principle animates anemones.
function atlSwayPlant(c,index,x,y,width,height,time,phase){
 if(!nyReady(atlantisLife)||!atlVisible(x,y,Math.max(width,height)))return;
 const [sx,sy,sw,sh]=ATL_LIFE_RECTS[index],f=Math.min(width/sw,height/sh),w=sw*f,h=sh*f,n=12;
 c.save();c.translate(x,y);c.globalAlpha=.94;
 for(let i=0;i<n;i++){
  const u=i/n,v=(i+1)/n,flex=(1-u)**1.65;
  const shift=flex*(Math.sin(time*1.2+phase+u*1.1)*w*.17+Math.sin(time*.52+phase)*w*.065);
  c.drawImage(atlantisLife,sx,sy+sh*u,sw,sh*(v-u)+.7,-w/2+shift,-h+h*u,w,h*(v-u)+.75);
 }
 c.restore();
}
// Habitat coordinates live on reef edges and sandy floor, not on navigation
// nodes. Creatures and decorative animation never participate in collisions.
const ATL_ANEMONES=[[386,475,75],[532,470,81],[760,192,68],[1067,710,72],[1224,680,66],[1560,690,83]];
const ATL_SEAHORSES=[[212,376,63],[606,390,67],[1494,385,63],[1089,685,59]];
const ATL_CRABS=[[191,185,45,20],[580,487,52,30],[1093,505,50,25],[1150,723,44,22]];
const ATL_OCTOPUSES=[[196,140,66],[704,430,74],[1516,154,60],[646,727,70]];
const ATL_BUBBLE_SOURCES=[[206,117],[374,121],[700,414],[1531,116],[136,710],[649,696],[1120,505],[1518,681],[1020,759],[125,950]];
// Gentle palette cycling along the existing navigable water channels.
let atlChannels;
function atlCurrentDepth(c,t){
 if(!atlChannels){
  const path=new Path2D(),samples=[];
  for(const [u,v] of edges){
   const pts=edgePath(u,v);
   if(pts.length<2)continue;
   path.moveTo(pts[0].x,pts[0].y);
   for(const p of pts){path.lineTo(p.x,p.y);samples.push(p)}
  }
  // Reserve the whole moving silhouette plus a margin around each channel.
  const reef=[];
  for(const [px,py] of [[100,330],[467,410],[1133,440],[850,714],[780,175],[1010,420],[1225,480],[1570,340],[108,810],[395,920],[790,678],[1110,929],[1530,899]]){
   const x=px*ATL_SCALE,y=py*ATL_SCALE;
   if(samples.every(p=>Math.hypot(x-p.x,Math.max(0,Math.abs(y-98-p.y)-98))>158))reef.push({x,y});
  }
  atlChannels={path,reef};
 }
 c.save();c.lineCap='round';c.lineJoin='round';
 const stroke=(width,color,dash=[],speed=0)=>{
  c.lineWidth=width;c.strokeStyle=color;c.setLineDash(dash);c.lineDashOffset=-t*speed;c.stroke(atlChannels.path);
 };
 stroke(54,'rgba(6,64,99,.15)');
 stroke(41,'rgba(82,225,226,.19)');
 stroke(24,'rgba(167,255,237,.16)',[74,108],36);
 stroke(5,'rgba(224,255,246,.34)',[19,72],36);
 c.restore();
}
function atlShadow(c,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w,h);
 const shade=c.createRadialGradient(0,0,0,0,0,1);
 shade.addColorStop(0,'rgba(3,44,76,.42)');shade.addColorStop(1,'rgba(3,44,76,0)');
 c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
}
// Screen-space water depth: distant haze and soft edge falloff, without moving roads.
function atlDepthFinish(c){
 const v=cameraOffset(),w=vw/zoom,h=vh/zoom;
 if(!(w>0&&h>0))return;
 c.save();const g=c.createRadialGradient(v.left+w*.5,v.top+h*.42,Math.min(w,h)*.23,v.left+w*.5,v.top+h*.5,Math.hypot(w,h)*.56);
 g.addColorStop(0,'rgba(108,238,231,0)');g.addColorStop(.65,'rgba(12,85,125,.06)');g.addColorStop(1,'rgba(8,48,91,.27)');
 c.fillStyle=g;c.fillRect(v.left,v.top,w,h);c.restore();
}
function drawAtlantisAtmosphere(c,t){
 const still=atlantisReducedMotion?.matches;
 if(still)t=0;
 const view=cameraOffset();
 const dx=still?0:view.left+vw/zoom/2-W/2,dy=still?0:view.top+vh/zoom/2-H/2;
 atlCurrentDepth(c,t);
 atlFrameBounds={left:view.left,right:view.left+vw/zoom,top:view.top,bottom:view.top+vh/zoom};
 // Distant silhouettes drift more slowly than the reef.
 c.save();c.translate(dx*.24,dy*.24);
 cross(4,11,58,28,.25,420,false,.23,20);
 cross(7,11,74,18,.69,325,true,.15,26);
 c.restore();
 const haze=c.createLinearGradient(0,0,0,H);
 haze.addColorStop(0,'rgba(157,255,247,.17)');
 haze.addColorStop(.42,'rgba(48,167,195,.03)');
 haze.addColorStop(1,'rgba(5,51,112,.23)');
 c.fillStyle=haze;c.fillRect(0,0,W,H);
 // Swaying fronds and anemones anchored to the actual reef artwork.
 for(let i=0;i<ATL_KELP.length;i++){
  const [x,y,size]=ATL_KELP[i];atlSwayPlant(c,8,x*ATL_SCALE,y*ATL_SCALE,size*ATL_SCALE,size*ATL_SCALE,t,i*1.67);
 }
 for(let i=0;i<ATL_ANEMONES.length;i++){
  const [x,y,size]=ATL_ANEMONES[i];atlSwayPlant(c,9,x*ATL_SCALE,y*ATL_SCALE,size*ATL_SCALE,size*ATL_SCALE,t*.78,4+i*2.2);
 }
 // A few curious residents live within the scenery: seahorses hover,
 // crabs scuttle sideways, and octopuses peek up and settle between rocks.
 for(let i=0;i<ATL_SEAHORSES.length;i++){
  const [x,y,size]=ATL_SEAHORSES[i],p=t*.83+i*2.6;
  atlLife(c,4,(x+Math.sin(p*.8)*9)*ATL_SCALE,(y+Math.sin(p)*10)*ATL_SCALE,size*ATL_SCALE,size*ATL_SCALE,{rot:Math.sin(p)*.10,flip:i%2===1,alpha:.93});
 }
 for(let i=0;i<ATL_CRABS.length;i++){
  const [x,y,size,span]=ATL_CRABS[i],p=t*.48+i*2.15,step=Math.sin(p);
  atlLife(c,3,(x+span*step)*ATL_SCALE,(y+Math.abs(Math.sin(t*6+i))*1.7)*ATL_SCALE,size*ATL_SCALE,size*.76*ATL_SCALE,{flip:Math.cos(p)<0,rot:Math.sin(t*5+i)*.035});
 }
 for(let i=0;i<ATL_OCTOPUSES.length;i++){
  const [x,y,size]=ATL_OCTOPUSES[i],p=t*.42+i*2.25,peek=(Math.sin(p)+1)/2;
  atlLife(c,2,x*ATL_SCALE,(y+18-48*peek)*ATL_SCALE,size*ATL_SCALE,size*ATL_SCALE,{rot:Math.sin(p)*.08,scaleY:1+.08*Math.sin(p*2),alpha:.92});
 }
 // Graceful transient wildlife in the middle distance. Each has independent
 // timing, speed and route, so the ocean continues to breathe while parked.
 function cross(i,index,duration,pause,baseY,size,flip,alpha,amplitude=28){
  const p=(t+i*11.37+duration*.22)%(duration+pause);if(p>duration)return;
  const u=p/duration,x=flip?W+size-u*(W+size*2):-size+u*(W+size*2),y=H*baseY+Math.sin(t*.63+i*1.7)*amplitude;
  const fade=Math.min(1,u*10,(1-u)*10),swim=Math.sin(t*(index===0?2.5:3.3)+i);
  atlLife(c,index,x,y,size,size*.78,{flip,rot:Math.sin(t*.71+i)*.045,scaleY:1+swim*(index===0?.13:.045),alpha:alpha*fade});
 }

 cross(1,0,34,16,.36,175,true,.76,38);
 cross(2,7,26,28,.72,145,false,.58,30);
 cross(3,5,22,12,.18,150,false,.78,22);
 cross(5,6,25,13,.60,140,true,.84,22);
 // Translucent-looking jellyfish rise and gently pulse, each in its own
 // vertical water column. Their tentacle sway is visibly asynchronous.
 for(let i=0;i<5;i++){
  const period=24+i*2.8,phase=(t+i*7.3+4)%period,u=phase/period;
  const x=-dx*.075+W*(.11+i*.191)+Math.sin(t*.44+i*2)*32,y=-dy*.075+H+90-u*(H+180),size=74+(i%3)*17,pulse=Math.sin(t*2.7+i*1.5);
  atlLife(c,i%2?10:1,x,y,size,size*1.32,{alpha:.62*Math.min(1,u*9,(1-u)*8),rot:Math.sin(t*.9+i)*.13,scaleX:1+.11*pulse,scaleY:1-.10*pulse});
 }
 // Light beams drift over reefs and the moving water. Color is intentionally
 // kept faint so the current indicators retain their contrast.
 c.save();c.globalCompositeOperation='screen';
 for(let i=0;i<8;i++){
  const x=dx*.18+(i-.55)*W/8+Math.sin(t*.19+i)*68,alpha=.068+.024*Math.sin(t*.47+i);
  const grad=c.createLinearGradient(x,0,x+160,H*1.18);grad.addColorStop(0,`rgba(195,255,246,${alpha*2})`);grad.addColorStop(1,'rgba(195,255,246,0)');
  poly(c,[[x-60,0],[x+14,0],[x+380,H*1.18],[x+250,H*1.18]],grad,null);
 }
 // Slowly shifting dappled light on the sea floor (not a flashing effect).
 for(let i=0;i<23;i++){
  const x=(i*181.7+Math.sin(t*.22+i)*30)%W,y=(i*119.3+Math.cos(t*.16+i)*24)%H,rx=38+(i%4)*15,ry=15+(i%3)*7;
  c.save();c.globalAlpha=.045+.022*Math.sin(t*.53+i);c.strokeStyle='#bfffee';c.lineWidth=2.4;c.beginPath();c.ellipse(x,y,rx,ry,Math.sin(t*.13+i)*.35,0,Math.PI*1.45);c.stroke();c.restore();
 }
 c.restore();
 // Rising bubble streams from coral caves and vents, plus suspended marine
 // particles. Distinct sizes and rates give a layered underwater feel.
 const bubble=(x,y,r,alpha)=>{c.save();c.globalAlpha=alpha;ellipse(c,x,y,r,r*1.14,'#a8fff51d','#ddffff',1.45);ellipse(c,x-r*.28,y-r*.37,r*.25,r*.20,'#ffffff',null);c.restore()};
 for(let i=0;i<ATL_BUBBLE_SOURCES.length;i++){
  const [px,py]=ATL_BUBBLE_SOURCES[i];
  for(let k=0;k<6;k++){
   const u=((t*(.19+(i%3)*.035)+k/6+i*.13)%1),x=px*ATL_SCALE+Math.sin(u*5+i)*10+(k%2?3:-3),y=py*ATL_SCALE-u*(88+i%3*44),r=(2.8+k%3*1.6+u*3);
   bubble(x,y,r,.68*Math.min(1,u*8,(1-u)*5));
  }
 }
 for(let i=0;i<34;i++){
  const u=((t*(16+i%6*3)+i*137.27)%(H+130))/(H+130),x=(i*173.9+90)%W+Math.sin(t*.7+i*2)*13,y=H+45-u*(H+130),r=4+i%6;
  bubble(x-dx*.13,y-dy*.13,r*1.35,(.25+.22*Math.sin(i*1.3)**2)*Math.min(1,u*10,(1-u)*8));
 }
 for(let i=0;i<76;i++){
  const x=((i*73.87+t*(2+i%3*.8))%W),y=(i*91.67+Math.sin(t*.38+i)*19)%H;
  ellipse(c,x,y,1+i%3*.5,1+i%3*.5,'rgba(203,255,237,'+(.16+.12*Math.sin(t*.6+i)**2)+')',null);
 }
 // Near reef moves faster than the map. Limit travel to preserve clearance.
 for(const [i,{x,y}] of atlChannels.reef.entries()){
  if(!atlVisible(x,y,250))continue;
  const fx=x-32*Math.tanh((dx+W/2-x)/260),fy=y-17*Math.tanh((dy+H/2-y)/200);
  atlShadow(c,fx+6,fy,81,22);
  atlSwayPlant(c,8,fx,fy,112,177+i%3*9,t*.8,i*2);
  atlSwayPlant(c,9,fx+(i%2?40:-40),fy+5,78,71,t,i);
 }
 // The earlier individual migrating fish remain in the lively world too.
 for(let i=0;i<4;i++){
  const duration=25+i*3.7,period=duration+12+i*2,phase=(t+i*13.7)%period;
  if(phase>duration)continue;
  const progress=phase/duration,flip=i%2===1,x=flip?W+95-progress*(W+190):-95+progress*(W+190),y=H*(.11+i*.21)+Math.sin(t*.85+i*2.7)*22;
  c.save();c.globalAlpha=.76;atlSprite(c,10+i%2,x,y,76-i*5,45-i*2,flip,'center',Math.sin(t*3+i)*.035);c.restore();
 }
}
function atlMarker(c,p,color,t,active=false){
 const r=active?20+Math.sin(t*3)*2:15;
 if(active)ellipse(c,p.x,p.y,r+8,r+8,'#fff3c375','#fffbde',2.4);
 ellipse(c,p.x,p.y,r,r,color,'#fff5da',4);ellipse(c,p.x,p.y,r*.28,r*.28,'#fff1d8',null);
}
function drawAtlantisTurtle(c,p,t,dir=state.dir,got=state.got){
 const moving=state?.from!=null, bob=Math.sin(t*(moving?5:2.2))*2.6;
 const heading=p.angle??state.atlHeading??{E:0,W:Math.PI,N:-Math.PI/2,S:Math.PI/2}[dir];if(p.angle!=null)state.atlHeading=p.angle;const vertical=Math.abs(Math.sin(heading))>.53,flip=Math.cos(heading)<0;const angle=vertical?heading+Math.PI/2:Math.asin(Math.sin(heading))*(flip?-1:1);
 atlShadow(c,p.x+9,p.y+39-bob,80,32);
 const size=vertical?152:161, x=p.x,y=p.y+bob;
 if(!atlSprite(c,vertical?1:0,x,y,size,size*.82,flip,'center',angle)){
  ellipse(c,x,y,48,31,'#7fa74d','#326d4b',3);ellipse(c,x+45,y-4,20,19,'#a6c875','#3d805a',2);ellipse(c,x+51,y-8,2.7,3,'#284c40');
 }
 // Two most recent riders remain visible on the turtle's shell. Count all
 // ten in the HUD rather than cramming miniature figures over the controls.
 const riders=[...got].slice(-2);
 riders.forEach((i,k)=>{
   let dx=vertical?(k-(riders.length-1)/2)*29:(flip?1:-1)*16+(k-(riders.length-1)/2)*33;
   atlSprite(c,stops[i].sprite,x+dx,y-12,46,58,flip,'bottom',Math.sin(t*2+i)*.025);
 });
 if(moving){for(let i=0;i<3;i++){const back=[-Math.cos(heading),-Math.sin(heading)];const f=((t*1.4+i/3)%1),bx=x+back[0]*(45+f*42)+Math.sin(i*3+t)*5,by=y+back[1]*(45+f*42);c.save();c.globalAlpha=(1-f)*.4;ellipse(c,bx,by,3+f*4,3+f*4,null,'#caffff',1.3);c.restore()}}
}
function drawAtlantisWorld(c,p,t){
 if(atlantisReducedMotion?.matches)t=0;
 atlDepthFinish(c);
 if(!freeDrive){
  const dest=nodes[school];atlMarker(c,dest,'#e8be5a',t,state.target===school);text(c,'♛',dest.x,dest.y,17,'#684a30');
  for(let i=0;i<stops.length;i++){
   if(state.got.has(i))continue;
   const s=stops[i],q=nodes[s.node];atlMarker(c,q,'#f18b70',t,state.target===s.node);
   const x=q.x+s.dx,y=q.y+s.dy+Math.sin(t*2.6+i)*2.4;
   if(!atlSprite(c,s.sprite,x,y,82,101,s.dx<0,'bottom'))text(c,'🧜',x,y-30,60);
   const w=Math.max(54,s.name.length*8+16),ly=y-100;
   rr(c,x-w/2,ly-9,w,19,5,'#fff1d6','#b99863',1.2);text(c,s.name,x,ly,14,'#66523c');
  }
 }
 drawAtlantisTurtle(c,p,t);updateAtlantisButtons();
}
function drawAtlantisPreview(c){
 const w=760,h=500,scale=Math.min(w/W,h/H),x=(w-W*scale)/2,y=(h-H*scale)/2;
 c.fillStyle='#67c7ca';c.fillRect(0,0,w,h);c.drawImage(land,x,y,W*scale,H*scale);c.save();c.translate(x,y);c.scale(scale,scale);
 for(const s of stops){const p=nodes[s.node];ellipse(c,p.x,p.y,17,17,'#f58f71','#fff5db',5)}
 const p=nodes[config.spawnNode];atlSprite(c,0,p.x,p.y,185,150);c.restore();
}
