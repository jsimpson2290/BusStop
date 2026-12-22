"use strict";
// Sunny Suburbs: shared-edge neighborhood loops and living spring scenery.
const SUBURB_LEVEL=LEVELS.find(l=>l.theme==='suburb');
const SUBURB_SCALE=2508/SUBURB_LAYOUT.width;
Object.assign(SUBURB_LEVEL,{note:'Leafy neighborhood, duck pond and playground',w:SUBURB_LAYOUT.width*SUBURB_SCALE,h:SUBURB_LAYOUT.height*SUBURB_SCALE,x:[],y:[],roadWidth:SUBURB_LAYOUT.roadWidth*SUBURB_SCALE,stamp:SUBURB_LAYOUT.stamp.map(v=>v*1000/SUBURB_LAYOUT.width),spawnDir:SUBURB_LAYOUT.spawnDir||'E',kids:SUBURB_LAYOUT.stops.map((_,i)=>[i,0]),kidOffsets:SUBURB_LAYOUT.stops.map(([,x,y])=>[x*SUBURB_SCALE,y*SUBURB_SCALE])});
delete SUBURB_LEVEL.ring;
const isSuburbPilot=()=>config.theme==='suburb';
const suburbAtlas=document.getElementById('suburbLifeAtlas'),suburbScene=document.getElementById('art-suburb');
function configureSuburbGraph(){
 const ids=Object.fromEntries(Object.keys(SUBURB_LAYOUT.points).map((k,i)=>[k,i]));
 nodes=Object.values(SUBURB_LAYOUT.points).map(([x,y])=>({x:x*SUBURB_SCALE,y:y*SUBURB_SCALE,adj:{}}));edges=[];edgeGeometries=new Map();school=ids[SUBURB_LAYOUT.school];config.spawnNode=ids[SUBURB_LAYOUT.spawn];
 for(const [start,d,end,via=[]] of SUBURB_LAYOUT.roads){
  const u=ids[start],v=ids[end];if(u==null||v==null||nodes[u].adj[d]!=null||nodes[v].adj[opp[d]]!=null)throw Error('Suburb street conflict: '+start+' '+end);
  nodes[u].adj[d]=v;nodes[v].adj[opp[d]]=u;edges.push([u,v,d]);
  const raw=[SUBURB_LAYOUT.points[start],...via,SUBURB_LAYOUT.points[end]].map(([x,y])=>({x:x*SUBURB_SCALE,y:y*SUBURB_SCALE})),points=[];let length=0;
  function add(x,y){const p=points.at(-1);if(p)length+=Math.hypot(x-p.x,y-p.y);points.push({x,y,distance:length})}
  add(raw[0].x,raw[0].y);
  for(let i=0;i<raw.length-1;i++){const p0=raw[Math.max(i-1,0)],p1=raw[i],p2=raw[i+1],p3=raw[Math.min(i+2,raw.length-1)],n=Math.max(4,Math.ceil(Math.hypot(p2.x-p1.x,p2.y-p1.y)/7));for(let j=1;j<=n;j++){const t=j/n,t2=t*t,t3=t2*t,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);add(f('x'),f('y'))}}
  edgeGeometries.set(edgeKey(u,v),{u,v,d,points,length});
 }
 stops=SUBURB_LAYOUT.stops.map(([key],i)=>({node:ids[key],name:SUBURB_LEVEL.names[i],color:KID_COLORS[i]}));
}
function drawSuburbLand(){
 a.fillStyle='#b8d37a';a.fillRect(0,0,W,H);
 if(nyReady(suburbScene)){a.imageSmoothingQuality='high';a.drawImage(suburbScene,0,0,W,H);return}
 for(const [u,v] of edges){const ps=edgePath(u,v).map(q=>[q.x,q.y]);line(a,ps,'#e9d0a4',R+18);line(a,ps,'#5f6466',R);line(a,ps,'#707474',R*.66)}
 const q=nodes[school];building(a,q.x,q.y-45,190,75,'#ce845e','#9d513d','school');
}
const SUBURB_PREF_KEY='paperTownSuburbPrefs1',SUBURB_FIND_KEY='paperTownSuburbFinds1';
const suburbPrefs=Object.assign({time:'day',bus:'yellow',music:70,ambient:60,effects:80,motion:true},farmRead(SUBURB_PREF_KEY,{}));
if(!['morning','day','evening'].includes(suburbPrefs.time))suburbPrefs.time='day';
if(!['yellow','red','blue'].includes(suburbPrefs.bus))suburbPrefs.bus='yellow';
for(const k of ['music','ambient','effects'])suburbPrefs[k]=Math.max(0,Math.min(100,Number(suburbPrefs[k])||0));
const suburbFound=new Set((Array.isArray(farmRead(SUBURB_FIND_KEY,[]))?farmRead(SUBURB_FIND_KEY,[]):[]).filter(i=>Number.isInteger(i)&&i>=0&&i<SUBURB_LAYOUT.treasures.length));
const suburbMotion=()=>suburbPrefs.motion&&!farmReduced?.matches;
const suburbNow=()=>performance.now()/1000;
let suburbBoards=[],suburbSparkles=[],suburbTouches={},suburbWinAt=0,suburbFinishTimer=null,suburbLastSave=0,suburbLastAmbient=0,suburbNoise=null,suburbNoiseGain=null,suburbHeading=null,suburbBounds=null;
for(const [id,key] of [['suburbTime','time'],['suburbBusStyle','bus'],['suburbMusic','music'],['suburbAmbient','ambient'],['suburbEffects','effects'],['suburbMotion','motion']]){
 const el=document.getElementById(id);if(el.type==='checkbox')el.checked=suburbPrefs[key];else el.value=suburbPrefs[key];
 el.addEventListener('input',()=>{suburbPrefs[key]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;farmWrite(SUBURB_PREF_KEY,suburbPrefs);if(typeof config!=='undefined')farmApplyMusic()});
}
function suburbMusicLevel(){return .5*suburbPrefs.music/100}
function suburbStopNoise(){if(suburbNoiseGain&&audio)try{suburbNoiseGain.gain.setTargetAtTime(0,audio.currentTime,.13)}catch(_){}}
function suburbNoiseBed(){
 if(!audio||audio.state!=='running'||muted||bookOpen||document.hidden||!suburbPrefs.ambient){suburbStopNoise();return}
 try{if(!suburbNoise){const n=audio.sampleRate*3,buf=audio.createBuffer(1,n,audio.sampleRate),data=buf.getChannelData(0);let smooth=0;for(let i=0;i<n;i++){smooth=.965*smooth+(Math.random()*2-1)*.035;data[i]=smooth}const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=640;suburbNoise=audio.createBufferSource();suburbNoise.buffer=buf;suburbNoise.loop=true;suburbNoiseGain=audio.createGain();suburbNoiseGain.gain.value=0;suburbNoise.connect(f).connect(suburbNoiseGain).connect(audio.destination);suburbNoise.start()}suburbNoiseGain.gain.setTargetAtTime(.13*suburbPrefs.ambient/100,audio.currentTime,.25)}catch(_){}
}
function suburbSound(kind,ambient=false){
 const v=ambient?suburbPrefs.ambient*.00019:suburbPrefs.effects*.00055;
 const phrases={
  bird:[[0,1280,1780,.11],[.15,1510,1040,.15],[.35,1080,1460,.15]],
  duck:[[0,280,160,.12],[.19,320,190,.15]],
  puppy:[[0,380,270,.13],[.20,420,290,.15]],
  butterfly:[[0,784,988,.17],[.19,1047,1319,.15]],
  swing:[[0,520,740,.18],[.22,640,480,.18]],
  pinwheel:[[0,620,850,.12],[.2,990,700,.19]],
  ball:[[0,270,110,.14],[.29,230,100,.12]],
  treasure:[[0,784,784,.18],[.15,988,988,.20],[.30,1319,1319,.30]]
 };
 farmTone(phrases[kind]||phrases.treasure,v,kind==='duck'||kind==='puppy'||kind==='ball'?'triangle':'sine');
}
function suburbTripKey(free=freeDrive){return 'paperTownSuburbTrip1-'+(free?'explore':'school')}
function suburbHasSave(free=false){const s=farmRead(suburbTripKey(free),null);return !!s&&s.version===1&&Number.isInteger(s.node)}
function suburbSaveTrip(){
 if(!state||state.done||!isSuburbPilot()||!state.suburbStarted)return;
 farmWrite(suburbTripKey(),{version:1,node:state.node,from:state.from,to:state.to,t:state.t,dir:state.dir,got:[...state.got]});suburbLastSave=suburbNow();
}
function suburbClearTrip(){try{localStorage.removeItem(suburbTripKey())}catch(_){}}
function suburbRestoreTrip(){
 const s=farmRead(suburbTripKey(),null);if(!s||s.version!==1||!Number.isInteger(s.node)||!nodes[s.node]||!['N','S','E','W'].includes(s.dir)||!Array.isArray(s.got))return;
 state.node=s.node;state.dir=s.dir;state.got=new Set(s.got.filter(i=>Number.isInteger(i)&&i>=0&&i<stops.length));
 if(Number.isInteger(s.from)&&Number.isInteger(s.to)&&nodes[s.from]?.adj[s.dir]===s.to&&Number.isFinite(s.t)&&s.t>=0&&s.t<=1){state.from=s.from;state.to=s.to;state.t=s.t}
 state.suburbStarted=true;suburbHeading=null;updateObjective();const p=position();cam.x=p.x;cam.y=p.y;
}
function suburbCancelFinish(){if(suburbFinishTimer!=null){clearTimeout(suburbFinishTimer);suburbFinishTimer=null}}
function suburbResetTransient(){suburbCancelFinish();suburbBoards=[];suburbSparkles=[];suburbTouches={};suburbWinAt=0;suburbHeading=null;suburbLastSave=0;suburbLastAmbient=suburbNow()+3;}
function suburbBoard(i){state.suburbStarted=true;suburbBoards.push({i,time:suburbNow(),p:{...nodes[stops[i].node]}});suburbSaveTrip()}
function suburbFinish(){
 suburbWinAt=suburbNow();farmCloseJournal();setMapOpen(false);completeLevel();chime(true);
 suburbFinishTimer=setTimeout(()=>{if(isSuburbPilot()&&state.done&&!bookOpen){modal.classList.add('show');document.getElementById('winHome').focus()}suburbFinishTimer=null},suburbMotion()?3200:200);
}
function suburbTick(t){
 if(bookOpen||state.done||document.hidden){suburbStopNoise();return}
 if(state.from!=null||state.got.size)state.suburbStarted=true;
 if(state.suburbStarted&&t-suburbLastSave>1.3)suburbSaveTrip();
 suburbNoiseBed();if(!muted&&suburbPrefs.ambient&&t>suburbLastAmbient){const kinds=['bird','duck','puppy','butterfly'];suburbSound(kinds[Math.floor(Math.random()*kinds.length)],true);suburbLastAmbient=t+10+Math.random()*13}
}
function suburbRefreshUI(){
 farmTools.hidden=false;
 document.getElementById('discoveryIcon').textContent='🦋';
 farmDiscoveryCount.textContent=suburbFound.size+'/'+SUBURB_LAYOUT.treasures.length;
 farmBookButton.setAttribute('aria-label','Open neighborhood discovery book, '+suburbFound.size+' of '+SUBURB_LAYOUT.treasures.length+' treasures');
 farmJournal.setAttribute('aria-label','Neighborhood discovery book');farmJournal.querySelector('h3').textContent='Neighborhood treasures';
 farmDiscoveryList.replaceChildren();
 for(const [i,d] of SUBURB_LAYOUT.treasures.entries()){
  const li=document.createElement('li'),symbol=document.createElement('span'),label=document.createElement('span'),sub=document.createElement('small');
  if(nyReady(suburbAtlas)){const ic=document.createElement('canvas');ic.width=46;ic.height=46;ic.style.width='37px';ic.style.height='37px';ic.setAttribute('aria-hidden','true');const c=ic.getContext('2d');suburbSprite(c,d.sprite,23,23,41,41,{shadow:false,always:true});symbol.appendChild(ic)}else symbol.textContent=d.icon;
  label.textContent=d.name;sub.textContent=suburbFound.has(i)?'Discovered!':d.clue;label.append(sub);li.classList.toggle('found',suburbFound.has(i));li.append(symbol,label);farmDiscoveryList.append(li);
 }
}
function suburbTap(sx,sy){
 if(bookOpen||state.done)return;const o=cameraOffset(),x=(o.left+sx/zoom)/SUBURB_SCALE,y=(o.top+sy/zoom)/SUBURB_SCALE,dist=p=>Math.hypot(p[0]-x,p[1]-y);
 const found=SUBURB_LAYOUT.treasures.findIndex((d,i)=>!suburbFound.has(i)&&dist(d.at)<40/Math.min(1,zoom));
 if(found>=0){suburbFound.add(found);farmWrite(SUBURB_FIND_KEY,[...suburbFound]);suburbRefreshUI();suburbSparkles.push({at:SUBURB_LAYOUT.treasures[found].at,time:suburbNow(),color:'#fbdb6a'});suburbSound('treasure');notify('Found: '+SUBURB_LAYOUT.treasures[found].name+'!');return}
 const hit=suburbActors.filter(d=>dist([d.x,d.y])<d.r).sort((a,b)=>dist([a.x,a.y])-dist([b.x,b.y]))[0];
 if(hit){suburbTouches[hit.kind]=suburbNow();suburbSparkles.push({at:[hit.x,hit.y],time:suburbNow(),color:'#fff0b5'});suburbSound(hit.kind);notify(hit.msg)}
}
function suburbVisible(x,y,r=100){return !suburbBounds||x+r>suburbBounds.left&&x-r<suburbBounds.right&&y+r>suburbBounds.top&&y-r<suburbBounds.bottom}
function suburbSprite(c,i,x,y,w,h,{flip=false,angle=0,alpha=1,scaleX=1,scaleY=1,bottom=false,shadow=true,always=false}={}){
 if(!nyReady(suburbAtlas)||!SUBURB_SPRITE_RECTS[i]||(!always&&!suburbVisible(x,y,Math.max(w,h))))return false;
 const [sx,sy,sw,sh]=SUBURB_SPRITE_RECTS[i],k=Math.min(w/sw,h/sh),dw=sw*k,dh=sh*k;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(flip?-scaleX:scaleX,scaleY);c.globalAlpha*=alpha;
 if(shadow){c.shadowColor='#58493644';c.shadowBlur=1.7;c.shadowOffsetY=2}
 c.drawImage(suburbAtlas,sx,sy,sw,sh,-dw/2,bottom?-dh:-dh/2,dw,dh);c.restore();return true;
}
let suburbActors=[];
function suburbActor(c,kind,index,x,y,w,h,t,msg,options={}){
 const touched=suburbTouches[kind],pulse=suburbMotion()&&touched?Math.max(0,1-(suburbNow()-touched)/.8):0;suburbSprite(c,index,x,y,w,h,{...options,scaleY:(options.scaleY??1)*(1+pulse*.07*Math.sin(pulse*Math.PI*2))});
 suburbActors.push({kind,x,y,r:Math.max(w,h)*.72+12,msg});
}
function suburbGlow(c,x,y,r,color,alpha){
 if(!suburbVisible(x,y,r))return;
 c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function suburbDrawBus(c,p,t){
 if(drawStandardBlenderBus(c,p,t,{motion:suburbMotion(),heading:suburbHeading,color:suburbPrefs.bus,altFilter:'hue-rotate(160deg) saturate(.88)'})){suburbHeading=p.angle??suburbHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];return;}
 const moving=state.from!=null&&active,heading=p.angle??suburbHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];
 suburbHeading=heading;const vertical=Math.abs(Math.sin(heading))>.72,dir=vertical?(Math.sin(heading)>0?'S':'N'):(Math.cos(heading)>0?'E':'W'),type=dir==='N'?'north':dir==='S'?'south':'east';
 const bob=suburbMotion()&&moving?Math.sin(t*13)*1.5:0,rot=vertical?heading-(dir==='N'?-Math.PI/2:Math.PI/2):heading-(dir==='W'?Math.PI:0);
 c.save();c.translate(p.x,p.y+bob);c.rotate(rot);
 if(suburbPrefs.bus!=='yellow')c.filter=suburbPrefs.bus==='red'?'hue-rotate(315deg) saturate(1.12)':'hue-rotate(160deg) saturate(.88)';
 const ok=nyPiece(c,type,0,0,vertical?63:133,vertical?121:79,dir==='W');c.filter='none';
 if(!ok){rr(c,-32,-16,64,32,7,'#eeb750','#80592f',2.5);rr(c,16,-12,11,24,3,'#5d9da9','#547077',1)}
 if(!vertical){const riders=[...state.got].filter(i=>!suburbMotion()||!suburbBoards.some(b=>b.i===i)).slice(-3);for(let k=0;k<riders.length;k++){const x=(dir==='W'?1:-1)*(42-k*21);drawPassengerHead(c,stops[riders[k]],riders[k],x,-13,16,17,dir==='W')}}
 if(suburbBoards.some(b=>suburbNow()-b.time<.85)&&!vertical){const x=dir==='W'?-32:32;rr(c,x-6,-13,12,25,3,'#9b7132','#604c35',1.5);rr(c,x-3,-10,7,19,2,'#504c39',null)}
 c.restore()
}
function drawSuburbWorld(c,p,t){
 const n=suburbNow(),T=suburbMotion()?t:0,dest=nodes[school];
 marker(c,dest.x,dest.y,'school',state.target===school,T);
 if(!freeDrive)for(let i=0;i<stops.length;i++){
  if(state.got.has(i))continue;const s=stops[i],q=nodes[s.node],off=config.kidOffsets[i],near=Math.hypot(p.x-q.x,p.y-q.y)<185;
  marker(c,q.x,q.y,'kid',state.target===s.node,T);artChild(c,q,s,i,T+(near?T*.5:0));
  if(near&&suburbMotion()){const x=q.x+off[0],y=q.y+off[1]-112;c.save();c.globalAlpha=.5+.35*Math.sin(T*3+i);farmStar(c,x+26,y,5,'#ffe38c');c.restore()}
 }
 suburbBoards=suburbBoards.filter(b=>n-b.time<.85);
 for(const b of suburbBoards){if(!suburbMotion())continue;const f=clamp((n-b.time)/.85,0,1),[dx,dy]=config.kidOffsets[b.i],x=(b.p.x+dx)*(1-f)+p.x*f,y=(b.p.y+dy)*(1-f)+p.y*f-Math.sin(f*Math.PI)*8;c.save();c.globalAlpha=1-f*.55;drawPassengerFigure(c,stops[b.i],b.i,x,y,1-f*.5,dx<0);c.restore()}
 suburbDrawBus(c,p,T);
 if(state.done&&suburbWinAt&&suburbMotion()){const f=Math.max(0,n-suburbWinAt),door=SUBURB_LAYOUT.door.map(x=>x*SUBURB_SCALE);
  if(f<3.4){for(let i=0;i<stops.length;i++){const q=clamp((f-i*.12-.1)/1.25,0,1);if(q<=0||q>=1)continue;drawPassengerFigure(c,stops[i],i,p.x+(door[0]-p.x)*q+(i%2?12:-12),p.y+(door[1]-p.y)*q,.75)}
   for(let i=0;i<36;i++){const dx=Math.sin(i*12.93)*150,dy=Math.cos(i*2.51)*85,x=p.x+dx*Math.min(1,f),y=p.y-120+dy*f+24*f*f;c.save();c.globalAlpha=Math.max(0,1-f/3.4);c.translate(x,y);c.rotate(f*3+i);rr(c,-4,-3,8,6,1,['#f7d36b','#b4d76d','#f7abca','#a3d9ed'][i%4],null);c.restore()}
  }
 }
 updateAtlantisButtons();
}

function drawSuburbAtmosphere(c,t){
 const v=cameraOffset(),m=suburbMotion(),T=m?t:0,n=suburbNow(),D=SUBURB_LAYOUT.decor;
 suburbBounds={left:v.left/SUBURB_SCALE,right:(v.left+vw/zoom)/SUBURB_SCALE,top:v.top/SUBURB_SCALE,bottom:(v.top+vh/zoom)/SUBURB_SCALE};suburbActors=[];
 c.save();c.scale(SUBURB_SCALE,SUBURB_SCALE);
 // Three ducks paddle around the pond in separate ovals. They never enter a street.
 for(const [i,[x,y,rx,ry]] of D.pond.entries()){
  const a=T*.35+i*2.1,xx=x+Math.sin(a)*rx,yy=y+Math.cos(a)*ry;
  if(!suburbVisible(xx,yy,46))continue;
  if(m)for(let j=1;j<4;j++){
   const r=3+j*4,wx=x+Math.sin(a-j*.08)*rx,wy=y+Math.cos(a-j*.08)*ry+6;
   c.save();c.globalAlpha=(4-j)*.12;c.strokeStyle='#e5ffff';c.lineWidth=.85;c.beginPath();c.ellipse(wx,wy,r,r*.36,0,0,Math.PI*2);c.stroke();c.restore()
  }
  suburbActor(c,'duck',0,xx,yy,30-i*4,30-i*4,T,'Quack! The ducks are enjoying the pond.',{flip:Math.cos(a)<0,angle:.045*Math.sin(T*3+i)})
 }
 // Glints of moving water are contained inside the rock-edged pond.
 for(let i=0;i<14;i++){
  const a=T*.47+i*2.4,xx=775+Math.sin(a)*88,yy=470+Math.cos(i*2.1)*31;
  c.save();c.globalAlpha=.18+.34*Math.pow(Math.sin(T*1.2+i),2);line(c,[[xx-7,yy],[xx,yy-1.8],[xx+7,yy]],'#dcffff',1.45);c.restore()
 }
 // Butterflies hover and flutter their wings in their own garden patches.
 for(const [i,[x,y,rx,ry]] of D.butterflies.entries()){
  const a=T*.62+i*1.7,xx=x+Math.sin(a)*rx,yy=y+Math.cos(a*1.45)*ry-5*Math.sin(T*2+i);
  suburbActor(c,'butterfly',1,xx,yy,26,25,T,'A butterfly stopped to smell the flowers!',{scaleX:m?.45+.55*Math.abs(Math.sin(T*7+i)):1,angle:Math.sin(a)*.23})
 }
 // Dogs and bluebirds meander and bounce in gardens, not on the transport route.
 for(const [i,[kind,sprite,x,y,dx,dy,w,h,msg]] of D.actors.entries()){
  const a=T*(kind==='puppy'?.40:.7)+i*2.1,hop=m?Math.max(0,Math.sin(T*3.1+i))*(kind==='bird'?3:1.5):0;
  suburbActor(c,kind,sprite,x+Math.sin(a)*dx,y+Math.cos(a)*dy-hop,w,h,T,msg,{flip:Math.cos(a)<0,angle:Math.sin(T*1.7+i)*.042})
 }
 // Only the papercraft blossoms and pinwheels move; their stems stay anchored.
 for(const [i,[x,y,w]] of D.flowers.entries())suburbSprite(c,7,x,y,w,w*1.18,{bottom:true,angle:.13*Math.sin(T*1.4+i),shadow:false});
 for(const [i,[x,y,w]] of D.pinwheels.entries()){
  if(!suburbVisible(x,y,50))continue;
  c.save();c.translate(x,y);c.rotate(.06*Math.sin(T*1.4+i));
  line(c,[[0,0],[0,-w*.8]],'#aa7a43',3);
  if(nyReady(suburbAtlas)){c.save();c.translate(0,-w*.82);c.rotate(T*1.35+i*1.5);c.drawImage(suburbAtlas,60,374,259,252,-w*.46,-w*.46,w*.92,w*.92);c.restore()}
  c.restore();suburbActors.push({kind:'pinwheel',x,y:y-w*.6,r:w*.7,msg:'Look at the pinwheel spinning in the breeze!'})
 }
 // A swing sways gently on the painted playground set.
 const sw=D.swings[0];if(sw){const [x,y]=sw,a=Math.sin(T*2.2);suburbActor(c,'swing',6,x,y+a*5,32,51,T,'Whee! A little swing in the playground!',{angle:a*.12,scaleY:1-a*.06})}
 // A small basketball rolls and bounces on the fenced-in court.
 const bx=884+Math.sin(T*.57)*49,by=310-Math.abs(Math.sin(T*2.8))*22;
 if(suburbVisible(bx,by,25)){c.save();c.globalAlpha=.22;ellipse(c,bx,313,8,3,'#493b32',null);c.globalAlpha=1;ellipse(c,bx,by,7.5,7.5,'#da863f','#98592b',1.1);c.translate(bx,by);c.rotate(T*.88);line(c,[[-7,0],[7,0]],'#7a482e',.85);c.beginPath();c.strokeStyle='#7a482e';c.ellipse(0,0,3.6,7,0,0,Math.PI*2);c.stroke();c.restore();suburbActors.push({kind:'ball',x:bx,y:by,r:22,msg:'Bounce, bounce! A basketball in the park.'})}
 // Occasional high-flying birds, rendered underneath the bus layer.
 for(let i=0;i<2;i++){
  const f=(T*.032+i*.53)%1,xx=-65+f*(SUBURB_LAYOUT.width+130),yy=39+i*45+17*Math.sin(f*9+i);
  if(suburbVisible(xx,yy,44))suburbSprite(c,3,xx,yy,31,26,{shadow:false,angle:.1*Math.sin(T*3+i),scaleY:.85+.15*Math.sin(T*5+i),alpha:Math.min(1,f*12,(1-f)*12)})
 }
 // A few soft petals drift along the flowering perimeter; never a busy overlay.
 if(m)for(let i=0;i<26;i++){
  const f=(T*(.023+i%3*.003)+i*.147)%1,xx=(i*137.7+T*6+14*Math.sin(f*4+i))%SUBURB_LAYOUT.width,yy=(i%2?34:805)+f*92;
  if(!suburbVisible(xx,yy,9))continue;c.save();c.translate(xx,yy);c.rotate(T*.6+i);c.globalAlpha=.50*Math.min(1,f*8,(1-f)*8);ellipse(c,0,0,3.5,1.8,i%3?'#ffd1d7':'#fff5bf',null);c.restore()
 }
 for(const [i,d] of SUBURB_LAYOUT.treasures.entries()){
  if(suburbFound.has(i))continue;suburbSprite(c,d.sprite,d.at[0],d.at[1],37,37,{angle:.075*Math.sin(T*.9+i)});if(m){c.save();c.globalAlpha=.64+.27*Math.sin(T*2+i);farmStar(c,d.at[0]+14,d.at[1]-12,5,'#fff1a5');c.restore()}
 }
 suburbSparkles=suburbSparkles.filter(s=>n-s.time<1.25);
 for(const sp of suburbSparkles){const f=Math.max(0,(n-sp.time)/1.25);for(let i=0;i<7;i++){const a=i*Math.PI*2/7,r=8+(m?f:0)*31;c.save();c.globalAlpha=1-f;farmStar(c,sp.at[0]+Math.cos(a)*r,sp.at[1]+Math.sin(a)*r,6*(1-f)+1,sp.color);c.restore()}}
 if(suburbPrefs.time==='morning'){const g=c.createLinearGradient(0,0,SUBURB_LAYOUT.width,SUBURB_LAYOUT.height);g.addColorStop(0,'#ffce7040');g.addColorStop(1,'#ffebbf13');c.fillStyle=g;c.fillRect(0,0,SUBURB_LAYOUT.width,SUBURB_LAYOUT.height)}
 else if(suburbPrefs.time==='evening'){c.fillStyle='#2839696b';c.fillRect(0,0,SUBURB_LAYOUT.width,SUBURB_LAYOUT.height);for(const [i,[x,y,r]] of D.lights.entries())suburbGlow(c,x,y,r*1.7,'#ffdd84eb',.73+.07*Math.sin(T*1.7+i))}
 c.restore();
}
