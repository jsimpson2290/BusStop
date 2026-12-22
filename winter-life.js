"use strict";
// Winter Wonderland: snowy alpine lanes, connected village loops and winter ambience.
const WINTER_LEVEL=LEVELS.find(l=>l.theme==='winter');
const WINTER_SCALE=2508/WINTER_LAYOUT.width;
Object.assign(WINTER_LEVEL,{note:'Snowy alpine village, skating pond and cozy winding roads',w:WINTER_LAYOUT.width*WINTER_SCALE,h:WINTER_LAYOUT.height*WINTER_SCALE,x:[],y:[],roadWidth:WINTER_LAYOUT.roadWidth*WINTER_SCALE,stamp:WINTER_LAYOUT.stamp,spawnDir:WINTER_LAYOUT.spawnDir||'E',kids:WINTER_LAYOUT.stops.map((_,i)=>[i,0]),kidOffsets:WINTER_LAYOUT.stops.map(([,x,y])=>[x*WINTER_SCALE,y*WINTER_SCALE])});
delete WINTER_LEVEL.ring;
const isWinterPilot=()=>config.theme==='winter';
const winterAtlas=document.getElementById('winterLifeAtlas'),winterScene=document.getElementById('art-winter');
function configureWinterGraph(){
 const ids=Object.fromEntries(Object.keys(WINTER_LAYOUT.points).map((k,i)=>[k,i]));
 nodes=Object.values(WINTER_LAYOUT.points).map(([x,y])=>({x:x*WINTER_SCALE,y:y*WINTER_SCALE,adj:{}}));edges=[];edgeGeometries=new Map();school=ids[WINTER_LAYOUT.school];config.spawnNode=ids[WINTER_LAYOUT.spawn];
 for(const [start,d,end,via=[]] of WINTER_LAYOUT.roads){
  const u=ids[start],v=ids[end];if(u==null||v==null||nodes[u].adj[d]!=null||nodes[v].adj[opp[d]]!=null)throw Error('Winter street conflict: '+start+' '+end);
  nodes[u].adj[d]=v;nodes[v].adj[opp[d]]=u;edges.push([u,v,d]);
  const raw=[WINTER_LAYOUT.points[start],...via,WINTER_LAYOUT.points[end]].map(([x,y])=>({x:x*WINTER_SCALE,y:y*WINTER_SCALE})),points=[];let length=0;
  function add(x,y){const p=points.at(-1);if(p)length+=Math.hypot(x-p.x,y-p.y);points.push({x,y,distance:length})}
  add(raw[0].x,raw[0].y);
  for(let i=0;i<raw.length-1;i++){const p0=raw[Math.max(i-1,0)],p1=raw[i],p2=raw[i+1],p3=raw[Math.min(i+2,raw.length-1)],n=Math.max(4,Math.ceil(Math.hypot(p2.x-p1.x,p2.y-p1.y)/7));for(let j=1;j<=n;j++){const t=j/n,t2=t*t,t3=t2*t,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);add(f('x'),f('y'))}}
  edgeGeometries.set(edgeKey(u,v),{u,v,d,points,length});
 }
 stops=WINTER_LAYOUT.stops.map(([key],i)=>({node:ids[key],name:WINTER_LEVEL.names[i],color:KID_COLORS[i]}));
}
function drawWinterLand(){
 a.fillStyle='#d8e8ed';a.fillRect(0,0,W,H);
 if(nyReady(winterScene)){a.imageSmoothingQuality='high';a.drawImage(winterScene,0,0,W,H);return}
 for(const [u,v] of edges){const ps=edgePath(u,v).map(q=>[q.x,q.y]);line(a,ps,'#e8f4f7',R+18);line(a,ps,'#7292a7',R);line(a,ps,'#829faf',R*.66)}
 const q=nodes[school];building(a,q.x,q.y-45,190,75,'#ce845e','#9d513d','school');
}
const WINTER_PREF_KEY='paperTownWinterPrefs1',WINTER_FIND_KEY='paperTownWinterFinds1';
const winterPrefs=Object.assign({time:'day',bus:'yellow',music:70,ambient:60,effects:80,motion:true},farmRead(WINTER_PREF_KEY,{}));
if(!['morning','day','evening'].includes(winterPrefs.time))winterPrefs.time='day';
if(!['yellow','red','blue'].includes(winterPrefs.bus))winterPrefs.bus='yellow';
for(const k of ['music','ambient','effects'])winterPrefs[k]=Math.max(0,Math.min(100,Number(winterPrefs[k])||0));
const winterFound=new Set((Array.isArray(farmRead(WINTER_FIND_KEY,[]))?farmRead(WINTER_FIND_KEY,[]):[]).filter(i=>Number.isInteger(i)&&i>=0&&i<WINTER_LAYOUT.treasures.length));
const winterMotion=()=>winterPrefs.motion&&!farmReduced?.matches;
const winterNow=()=>performance.now()/1000;
let winterBoards=[],winterSparkles=[],winterTouches={},winterWinAt=0,winterFinishTimer=null,winterLastSave=0,winterLastAmbient=0,winterNoise=null,winterNoiseGain=null,winterHeading=null,winterBounds=null;
for(const [id,key] of [['winterTime','time'],['winterBusStyle','bus'],['winterMusic','music'],['winterAmbient','ambient'],['winterEffects','effects'],['winterMotion','motion']]){
 const el=document.getElementById(id);if(el.type==='checkbox')el.checked=winterPrefs[key];else el.value=winterPrefs[key];
 el.addEventListener('input',()=>{winterPrefs[key]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;farmWrite(WINTER_PREF_KEY,winterPrefs);if(typeof config!=='undefined')farmApplyMusic()});
}
function winterMusicLevel(){return .5*winterPrefs.music/100}
function winterStopNoise(){if(winterNoiseGain&&audio)try{winterNoiseGain.gain.setTargetAtTime(0,audio.currentTime,.13)}catch(_){}}
function winterNoiseBed(){
 if(!audio||audio.state!=='running'||muted||bookOpen||document.hidden||!winterPrefs.ambient){winterStopNoise();return}
 try{if(!winterNoise){const n=audio.sampleRate*3,buf=audio.createBuffer(1,n,audio.sampleRate),data=buf.getChannelData(0);let smooth=0;for(let i=0;i<n;i++){smooth=.965*smooth+(Math.random()*2-1)*.035;data[i]=smooth}const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=440;winterNoise=audio.createBufferSource();winterNoise.buffer=buf;winterNoise.loop=true;winterNoiseGain=audio.createGain();winterNoiseGain.gain.value=0;winterNoise.connect(f).connect(winterNoiseGain).connect(audio.destination);winterNoise.start()}winterNoiseGain.gain.setTargetAtTime(.20*winterPrefs.ambient/100,audio.currentTime,.25)}catch(_){}
}
function winterSound(kind,ambient=false){
 const v=ambient?winterPrefs.ambient*.00019:winterPrefs.effects*.00055;
 const phrases={
  bird:[[0,1280,1780,.11],[.15,1510,1040,.15],[.35,1080,1460,.15]],
  bunny:[[0,530,750,.12],[.17,790,560,.15]],
  fox:[[0,440,392,.19],[.22,490,392,.24]],
  skater:[[0,620,790,.18],[.2,890,640,.24]],
  sled:[[0,440,300,.30],[.24,510,370,.18]],
  snowman:[[0,523,523,.16],[.17,659,659,.18],[.36,784,784,.28]],
  lantern:[[0,880,880,.20],[.17,1175,1175,.25]],
  wind:[[0,340,280,.32],[.18,250,190,.40]],
  treasure:[[0,784,784,.18],[.15,988,988,.20],[.30,1319,1319,.30]]
 };
 farmTone(phrases[kind]||phrases.treasure,v,kind==='wind'||kind==='sled'?'triangle':'sine');
}
function winterTripKey(free=freeDrive){return 'paperTownWinterTrip1-'+(free?'explore':'school')}
function winterHasSave(free=false){const s=farmRead(winterTripKey(free),null);return !!s&&s.version===1&&Number.isInteger(s.node)}
function winterSaveTrip(){
 if(!state||state.done||!isWinterPilot()||!state.winterStarted)return;
 farmWrite(winterTripKey(),{version:1,node:state.node,from:state.from,to:state.to,t:state.t,dir:state.dir,got:[...state.got]});winterLastSave=winterNow();
}
function winterClearTrip(){try{localStorage.removeItem(winterTripKey())}catch(_){}}
function winterRestoreTrip(){
 const s=farmRead(winterTripKey(),null);if(!s||s.version!==1||!Number.isInteger(s.node)||!nodes[s.node]||!['N','S','E','W'].includes(s.dir)||!Array.isArray(s.got))return;
 state.node=s.node;state.dir=s.dir;state.got=new Set(s.got.filter(i=>Number.isInteger(i)&&i>=0&&i<stops.length));
 if(Number.isInteger(s.from)&&Number.isInteger(s.to)&&nodes[s.from]?.adj[s.dir]===s.to&&Number.isFinite(s.t)&&s.t>=0&&s.t<=1){state.from=s.from;state.to=s.to;state.t=s.t}
 state.winterStarted=true;winterHeading=null;updateObjective();const p=position();cam.x=p.x;cam.y=p.y;
}
function winterCancelFinish(){if(winterFinishTimer!=null){clearTimeout(winterFinishTimer);winterFinishTimer=null}}
function winterResetTransient(){winterCancelFinish();winterBoards=[];winterSparkles=[];winterTouches={};winterWinAt=0;winterHeading=null;winterLastSave=0;winterLastAmbient=winterNow()+3;}
function winterBoard(i){state.winterStarted=true;winterBoards.push({i,time:winterNow(),p:{...nodes[stops[i].node]}});winterSaveTrip()}
function winterFinish(){
 winterWinAt=winterNow();farmCloseJournal();setMapOpen(false);completeLevel();chime(true);
 winterFinishTimer=setTimeout(()=>{if(isWinterPilot()&&state.done&&!bookOpen){modal.classList.add('show');document.getElementById('winHome').focus()}winterFinishTimer=null},winterMotion()?3200:200);
}
function winterTick(t){
 if(bookOpen||state.done||document.hidden){winterStopNoise();return}
 if(state.from!=null||state.got.size)state.winterStarted=true;
 if(state.winterStarted&&t-winterLastSave>1.3)winterSaveTrip();
 winterNoiseBed();if(!muted&&winterPrefs.ambient&&t>winterLastAmbient){const kinds=['bird','wind','skater','lantern','bunny'];winterSound(kinds[Math.floor(Math.random()*kinds.length)],true);winterLastAmbient=t+10+Math.random()*13}
}
function winterRefreshUI(){
 farmTools.hidden=false;
 document.getElementById('discoveryIcon').textContent='❄️';
 farmDiscoveryCount.textContent=winterFound.size+'/'+WINTER_LAYOUT.treasures.length;
 farmBookButton.setAttribute('aria-label','Open winter discovery book, '+winterFound.size+' of '+WINTER_LAYOUT.treasures.length+' treasures');
 farmJournal.setAttribute('aria-label','Winter discovery book');farmJournal.querySelector('h3').textContent='Winter treasures';
 farmDiscoveryList.replaceChildren();
 for(const [i,d] of WINTER_LAYOUT.treasures.entries()){
  const li=document.createElement('li'),symbol=document.createElement('span'),label=document.createElement('span'),sub=document.createElement('small');
  if(nyReady(winterAtlas)){const ic=document.createElement('canvas');ic.width=46;ic.height=46;ic.style.width='37px';ic.style.height='37px';ic.setAttribute('aria-hidden','true');const c=ic.getContext('2d');winterSprite(c,d.sprite,23,23,41,41,{shadow:false,always:true});symbol.appendChild(ic)}else symbol.textContent=d.icon;
  label.textContent=d.name;sub.textContent=winterFound.has(i)?'Discovered!':d.clue;label.append(sub);li.classList.toggle('found',winterFound.has(i));li.append(symbol,label);farmDiscoveryList.append(li);
 }
}
function winterTap(sx,sy){
 if(bookOpen||state.done)return;const o=cameraOffset(),x=(o.left+sx/zoom)/WINTER_SCALE,y=(o.top+sy/zoom)/WINTER_SCALE,dist=p=>Math.hypot(p[0]-x,p[1]-y);
 const found=WINTER_LAYOUT.treasures.findIndex((d,i)=>!winterFound.has(i)&&dist(d.at)<40/Math.min(1,zoom));
 if(found>=0){winterFound.add(found);farmWrite(WINTER_FIND_KEY,[...winterFound]);winterRefreshUI();winterSparkles.push({at:WINTER_LAYOUT.treasures[found].at,time:winterNow(),color:'#fbdb6a'});winterSound('treasure');notify('Found: '+WINTER_LAYOUT.treasures[found].name+'!');return}
 const hit=winterActors.filter(d=>dist([d.x,d.y])<d.r).sort((a,b)=>dist([a.x,a.y])-dist([b.x,b.y]))[0];
 if(hit){winterTouches[hit.kind]=winterNow();winterSparkles.push({at:[hit.x,hit.y],time:winterNow(),color:'#fff0b5'});winterSound(hit.kind);notify(hit.msg)}
}
function winterVisible(x,y,r=100){return !winterBounds||x+r>winterBounds.left&&x-r<winterBounds.right&&y+r>winterBounds.top&&y-r<winterBounds.bottom}
function winterSprite(c,i,x,y,w,h,{flip=false,angle=0,alpha=1,scaleX=1,scaleY=1,bottom=false,shadow=true,always=false}={}){
 if(!nyReady(winterAtlas)||!WINTER_SPRITE_RECTS[i]||(!always&&!winterVisible(x,y,Math.max(w,h))))return false;
 const [sx,sy,sw,sh]=WINTER_SPRITE_RECTS[i],k=Math.min(w/sw,h/sh),dw=sw*k,dh=sh*k;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(flip?-scaleX:scaleX,scaleY);c.globalAlpha*=alpha;
 if(shadow){c.shadowColor='#58493644';c.shadowBlur=1.7;c.shadowOffsetY=2}
 c.drawImage(winterAtlas,sx,sy,sw,sh,-dw/2,bottom?-dh:-dh/2,dw,dh);c.restore();return true;
}
let winterActors=[];
function winterActor(c,kind,index,x,y,w,h,t,msg,options={}){
 const touched=winterTouches[kind],pulse=winterMotion()&&touched?Math.max(0,1-(winterNow()-touched)/.8):0;winterSprite(c,index,x,y,w,h,{...options,scaleY:(options.scaleY??1)*(1+pulse*.07*Math.sin(pulse*Math.PI*2))});
 winterActors.push({kind,x,y,r:Math.max(w,h)*.72+12,msg});
}
function winterGlow(c,x,y,r,color,alpha){
 if(!winterVisible(x,y,r))return;
 c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function drawWinterAtmosphere(c,t){
 const v=cameraOffset(),m=winterMotion(),T=m?t:0,n=winterNow(),D=WINTER_LAYOUT.decor;winterBounds={left:v.left/WINTER_SCALE,right:(v.left+vw/zoom)/WINTER_SCALE,top:v.top/WINTER_SCALE,bottom:(v.top+vh/zoom)/WINTER_SCALE};winterActors=[];
 c.save();c.scale(WINTER_SCALE,WINTER_SCALE);
 // Thin curls of chimney smoke dissipate into the cold air.
 for(const [i,[x,y]] of (D.chimneys||[]).entries()){
  if(!winterVisible(x,y,65))continue;
  for(let j=0;j<4;j++){const f=(T*.17+j*.25+i*.16)%1,xx=x+12*f+Math.sin(f*4+i)*4*f,yy=y-f*54,r=3+f*8;
   c.save();c.globalAlpha=.30*Math.sin(Math.PI*f);const g=c.createRadialGradient(xx,yy,0,xx,yy,r);g.addColorStop(0,'#f5fbffb0');g.addColorStop(1,'#f5fbff00');c.fillStyle=g;c.fillRect(xx-r,yy-r,r*2,r*2);c.restore()}
 }
 // Skaters glide on the actual painted ice, not the road, with thin skate marks.
 for(const [i,[x,y,rx,ry]] of (D.skate||[]).entries()){
  const a=T*.32+i*2.9,xx=x+Math.sin(a)*rx,yy=y+Math.cos(a)*ry;
  if(winterVisible(xx,yy,50)){
   if(m)for(let j=1;j<=4;j++){const p=a-j*.09,q=a-(j+1)*.09;c.save();c.globalAlpha=(5-j)*.07;line(c,[[x+Math.sin(p)*rx,y+Math.cos(p)*ry+14],[x+Math.sin(q)*rx,y+Math.cos(q)*ry+14]],'#e6fcff',1.1);c.restore()}
   winterActor(c,'skater',3,xx,yy,37,51,T,'Look at the ice skaters glide!',{flip:Math.cos(a)<0,angle:Math.cos(a)*.09,scaleY:1+.025*Math.sin(T*5+i)})
  }
 }
 // A sled slides in its own snowy play area, far from the bus route.
 for(const [i,[x,y,dx,dy]] of (D.sleds||[]).entries()){
  const f=(T*.085+i*.4)%1,q=(1-Math.cos(f*Math.PI*2))/2,xx=x+dx*q,yy=y+dy*q;
  winterActor(c,'sled',4,xx,yy,49,37,T,'Whee! A little sled!',{angle:Math.atan2(dy,dx)*.32,flip:Math.sin(f*Math.PI*2)<0})
 }
 // Local wildlife comes to life in the snowy gardens and forests.
 for(const [i,[kind,sprite,x,y,dx,dy,w,h,msg]] of (D.actors||[]).entries()){
  const a=T*(kind==='fox'?.25:.56)+i*2.1,hop=kind==='bunny'||kind==='bird'?Math.max(0,Math.sin(T*3.1+i))*(kind==='bunny'?5:3):0;
  winterActor(c,kind,sprite,x+Math.sin(a)*dx,y+Math.cos(a)*dy-hop,w,h,T,msg,{flip:Math.cos(a)<0,angle:Math.sin(T*1.7+i)*.045})
 }
 for(const [i,[x,y,w,h]] of (D.pines||[]).entries())winterSprite(c,5,x,y,w,h,{bottom:true,angle:.055*Math.sin(T*1.3+i),shadow:false});
 for(const [i,[x,y,r]] of (D.ice||[]).entries())for(let j=0;j<3;j++){
  const a=T*.5+i*2+j*1.9,xx=x+Math.sin(a)*r,yy=y+Math.cos(a*1.4)*r*.4;
  if(!winterVisible(xx,yy,10))continue;c.save();c.globalAlpha=.22+.55*Math.pow(Math.sin(a*2),2);farmStar(c,xx,yy,2+j,'#e9fdff');c.restore()
 }
 for(const [i,[x,y,r]] of (D.lights||[]).entries())winterGlow(c,x,y,r,'#ffdb9bd8',.17+.08*Math.sin(T*2+i));
 // Draw snowfall beneath the route and riders. Flakes drift at different
 // speeds and depths; stationary flecks are used in reduced-motion mode.
 for(let j=0;j<144;j++){
  const f=(T*(.024+(j%5)*.008)+j*.173)%1,xx=((j*157.7+T*(5+j%4)+Math.sin(T*.56+j)*10)%WINTER_LAYOUT.width+WINTER_LAYOUT.width)%WINTER_LAYOUT.width,yy=f*WINTER_LAYOUT.height;
  if(!winterVisible(xx,yy,8))continue;const r=1.35+(j%4)*.78;
  c.save();c.globalAlpha=(.35+.14*(j%3))*Math.min(1,f*9,(1-f)*9);
  if(j%11===0){c.strokeStyle='#ffffff';c.lineWidth=1.0;for(let k=0;k<3;k++){const a=k*Math.PI/3+T*.12;c.beginPath();c.moveTo(xx+Math.cos(a)*r*1.35,yy+Math.sin(a)*r*1.35);c.lineTo(xx-Math.cos(a)*r*1.35,yy-Math.sin(a)*r*1.35);c.stroke()}}else ellipse(c,xx,yy,r,r,'#fff',null);
  c.restore()
 }
 for(let j=0;j<20;j++){
  const f=(T*(.035+j%3*.008)+j*.23)%1,xx=((j*277.9+T*13+Math.sin(T*.8+j)*24)%WINTER_LAYOUT.width+WINTER_LAYOUT.width)%WINTER_LAYOUT.width,yy=f*WINTER_LAYOUT.height;
  if(!winterVisible(xx,yy,12))continue;
  c.save();c.globalAlpha=.40*Math.min(1,f*8,(1-f)*8);c.shadowColor='#9abbd2';c.shadowBlur=2;ellipse(c,xx,yy,2.8+j%3,2.8+j%3,'#f8fdff',null);c.restore()
 }
 for(const [i,d] of WINTER_LAYOUT.treasures.entries()){if(winterFound.has(i))continue;winterSprite(c,d.sprite,d.at[0],d.at[1],39,39,{angle:Math.sin(T*.9+i)*.07});if(m){c.save();c.globalAlpha=.6+.25*Math.sin(T*2+i);farmStar(c,d.at[0]+15,d.at[1]-13,5,'#ffdf80');c.restore()}}
 winterSparkles=winterSparkles.filter(s=>n-s.time<1.25);
 for(const sp of winterSparkles){const f=Math.max(0,(n-sp.time)/1.25);for(let i=0;i<7;i++){const a=i*Math.PI*2/7,r=8+(m?f:0)*31;c.save();c.globalAlpha=1-f;farmStar(c,sp.at[0]+Math.cos(a)*r,sp.at[1]+Math.sin(a)*r,6*(1-f)+1,sp.color);c.restore()}}
 if(winterPrefs.time==='morning'){const g=c.createLinearGradient(0,0,WINTER_LAYOUT.width,WINTER_LAYOUT.height);g.addColorStop(0,'#ffdc9d45');g.addColorStop(1,'#e4f4ff20');c.fillStyle=g;c.fillRect(0,0,WINTER_LAYOUT.width,WINTER_LAYOUT.height)}
 else if(winterPrefs.time==='evening'){
  c.fillStyle='#253e7a64';c.fillRect(0,0,WINTER_LAYOUT.width,WINTER_LAYOUT.height);
  for(const [i,[x,y,r]] of (D.lights||[]).entries())winterGlow(c,x,y,r*2,'#ffe4a9ed',.78+.10*Math.sin(T*2+i));
  for(const [x,y,r] of (D.ice||[]))winterGlow(c,x,y,r*1.5,'#c3edff80',.48)
 }
 c.restore();
}
function winterDrawBus(c,p,t){
 if(drawStandardBlenderBus(c,p,t,{motion:winterMotion(),heading:winterHeading,color:winterPrefs.bus,altFilter:'hue-rotate(160deg) saturate(.88)'})){winterHeading=p.angle??winterHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];return;}
 const moving=state.from!=null&&active,heading=p.angle??winterHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];
 winterHeading=heading;const vertical=Math.abs(Math.sin(heading))>.72,dir=vertical?(Math.sin(heading)>0?'S':'N'):(Math.cos(heading)>0?'E':'W'),type=dir==='N'?'north':dir==='S'?'south':'east';
 const bob=winterMotion()&&moving?Math.sin(t*13)*1.5:0,rot=vertical?heading-(dir==='N'?-Math.PI/2:Math.PI/2):heading-(dir==='W'?Math.PI:0);
 c.save();c.translate(p.x,p.y+bob);c.rotate(rot);
 if(winterPrefs.bus!=='yellow')c.filter=winterPrefs.bus==='red'?'hue-rotate(315deg) saturate(1.12)':'hue-rotate(160deg) saturate(.88)';
 const ok=nyPiece(c,type,0,0,vertical?63:133,vertical?121:79,dir==='W');c.filter='none';
 if(!ok){rr(c,-32,-16,64,32,7,'#eeb750','#80592f',2.5);rr(c,16,-12,11,24,3,'#5d9da9','#547077',1)}
 if(!vertical){const riders=[...state.got].filter(i=>!winterMotion()||!winterBoards.some(b=>b.i===i)).slice(-3);for(let k=0;k<riders.length;k++){const x=(dir==='W'?1:-1)*(42-k*21);drawPassengerHead(c,stops[riders[k]],riders[k],x,-13,16,17,dir==='W')}}
 if(winterBoards.some(b=>winterNow()-b.time<.85)&&!vertical){const x=dir==='W'?-32:32;rr(c,x-6,-13,12,25,3,'#9b7132','#604c35',1.5);rr(c,x-3,-10,7,19,2,'#504c39',null)}
 c.restore()
}
function drawWinterWorld(c,p,t){
 const n=winterNow(),T=winterMotion()?t:0,dest=nodes[school];
 marker(c,dest.x,dest.y,'school',state.target===school,T);
 if(!freeDrive)for(let i=0;i<stops.length;i++){
  if(state.got.has(i))continue;const s=stops[i],q=nodes[s.node],off=config.kidOffsets[i],near=Math.hypot(p.x-q.x,p.y-q.y)<185;
  marker(c,q.x,q.y,'kid',state.target===s.node,T);artChild(c,q,s,i,T+(near?T*.5:0));
  if(near&&winterMotion()){const x=q.x+off[0],y=q.y+off[1]-112;c.save();c.globalAlpha=.5+.35*Math.sin(T*3+i);farmStar(c,x+26,y,5,'#ffe38c');c.restore()}
 }
 winterBoards=winterBoards.filter(b=>n-b.time<.85);
 for(const b of winterBoards){if(!winterMotion())continue;const f=clamp((n-b.time)/.85,0,1),[dx,dy]=config.kidOffsets[b.i],x=(b.p.x+dx)*(1-f)+p.x*f,y=(b.p.y+dy)*(1-f)+p.y*f-Math.sin(f*Math.PI)*8;c.save();c.globalAlpha=1-f*.55;drawPassengerFigure(c,stops[b.i],b.i,x,y,1-f*.5,dx<0);c.restore()}
 winterDrawBus(c,p,T);
 if(state.done&&winterWinAt&&winterMotion()){const f=Math.max(0,n-winterWinAt),door=WINTER_LAYOUT.door.map(x=>x*WINTER_SCALE);
  if(f<3.4){for(let i=0;i<stops.length;i++){const q=clamp((f-i*.12-.1)/1.25,0,1);if(q<=0||q>=1)continue;drawPassengerFigure(c,stops[i],i,p.x+(door[0]-p.x)*q+(i%2?12:-12),p.y+(door[1]-p.y)*q,.75)}
   for(let i=0;i<36;i++){const dx=Math.sin(i*12.93)*150,dy=Math.cos(i*2.51)*85,x=p.x+dx*Math.min(1,f),y=p.y-120+dy*f+24*f*f;c.save();c.globalAlpha=Math.max(0,1-f/3.4);c.translate(x,y);c.rotate(f*3+i);rr(c,-4,-3,8,6,1,['#f7d36b','#a4d7f1','#faf8ed','#bcacdf'][i%4],null);c.restore()}
  }
 }
 updateAtlantisButtons();
}
