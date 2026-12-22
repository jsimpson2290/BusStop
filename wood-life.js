"use strict";
// Woodland Village: illustrated forest trails, reachable bridges and a living natural world.
const WOOD_LEVEL=LEVELS.find(l=>l.theme==='forest');
const WOOD_SCALE=2508/WOOD_LAYOUT.width;
Object.assign(WOOD_LEVEL,{note:'Winding woodland trails, forest friends and river bridges',w:WOOD_LAYOUT.width*WOOD_SCALE,h:WOOD_LAYOUT.height*WOOD_SCALE,x:[],y:[],roadWidth:WOOD_LAYOUT.roadWidth*WOOD_SCALE,stamp:[477,6,202,152],spawnDir:WOOD_LAYOUT.spawnDir||'E',kids:WOOD_LAYOUT.stops.map((_,i)=>[i,0]),kidOffsets:WOOD_LAYOUT.stops.map(([,x,y])=>[x*WOOD_SCALE,y*WOOD_SCALE])});
delete WOOD_LEVEL.ring;
const isWoodPilot=()=>config.theme==='forest';
const woodAtlas=document.getElementById('woodLifeAtlas'),woodScene=document.getElementById('art-forest');
function configureWoodGraph(){
 const ids=Object.fromEntries(Object.keys(WOOD_LAYOUT.points).map((k,i)=>[k,i]));
 nodes=Object.values(WOOD_LAYOUT.points).map(([x,y])=>({x:x*WOOD_SCALE,y:y*WOOD_SCALE,adj:{}}));edges=[];edgeGeometries=new Map();school=ids[WOOD_LAYOUT.school];config.spawnNode=ids[WOOD_LAYOUT.spawn];
 for(const [start,d,end,via=[]] of WOOD_LAYOUT.roads){
  const u=ids[start],v=ids[end];if(u==null||v==null||nodes[u].adj[d]!=null||nodes[v].adj[opp[d]]!=null)throw Error('Wood street conflict: '+start+' '+end);
  nodes[u].adj[d]=v;nodes[v].adj[opp[d]]=u;edges.push([u,v,d]);
  const raw=[WOOD_LAYOUT.points[start],...via,WOOD_LAYOUT.points[end]].map(([x,y])=>({x:x*WOOD_SCALE,y:y*WOOD_SCALE})),points=[];let length=0;
  function add(x,y){const p=points.at(-1);if(p)length+=Math.hypot(x-p.x,y-p.y);points.push({x,y,distance:length})}
  add(raw[0].x,raw[0].y);
  for(let i=0;i<raw.length-1;i++){const p0=raw[Math.max(i-1,0)],p1=raw[i],p2=raw[i+1],p3=raw[Math.min(i+2,raw.length-1)],n=Math.max(4,Math.ceil(Math.hypot(p2.x-p1.x,p2.y-p1.y)/7));for(let j=1;j<=n;j++){const t=j/n,t2=t*t,t3=t2*t,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);add(f('x'),f('y'))}}
  edgeGeometries.set(edgeKey(u,v),{u,v,d,points,length});
 }
 stops=WOOD_LAYOUT.stops.map(([key],i)=>({node:ids[key],name:WOOD_LEVEL.names[i],color:KID_COLORS[i]}));
}
function drawWoodLand(){
 a.fillStyle='#b4cc83';a.fillRect(0,0,W,H);
 if(nyReady(woodScene)){a.imageSmoothingQuality='high';a.drawImage(woodScene,0,0,W,H);return}
 for(const [u,v] of edges){const ps=edgePath(u,v).map(q=>[q.x,q.y]);line(a,ps,'#9e8052',R+18);line(a,ps,'#c9ab75',R);line(a,ps,'#dcbf88',R*.66)}
 const q=nodes[school];building(a,q.x,q.y-45,190,75,'#ce845e','#9d513d','school');
}
const WOOD_PREF_KEY='paperTownWoodlandPrefs1',WOOD_FIND_KEY='paperTownWoodlandFinds1';
const woodPrefs=Object.assign({time:'day',bus:'yellow',music:70,ambient:60,effects:80,motion:true},farmRead(WOOD_PREF_KEY,{}));
if(!['morning','day','evening'].includes(woodPrefs.time))woodPrefs.time='day';
if(!['yellow','red','green'].includes(woodPrefs.bus))woodPrefs.bus='yellow';
for(const k of ['music','ambient','effects'])woodPrefs[k]=Math.max(0,Math.min(100,Number(woodPrefs[k])||0));
const woodFound=new Set((Array.isArray(farmRead(WOOD_FIND_KEY,[]))?farmRead(WOOD_FIND_KEY,[]):[]).filter(i=>Number.isInteger(i)&&i>=0&&i<WOOD_LAYOUT.treasures.length));
const woodMotion=()=>woodPrefs.motion&&!farmReduced?.matches;
const woodNow=()=>performance.now()/1000;
let woodBoards=[],woodSparkles=[],woodTouches={},woodWinAt=0,woodFinishTimer=null,woodLastSave=0,woodLastAmbient=0,woodNoise=null,woodNoiseGain=null,woodHeading=null,woodBounds=null;
for(const [id,key] of [['woodTime','time'],['woodBusStyle','bus'],['woodMusic','music'],['woodAmbient','ambient'],['woodEffects','effects'],['woodMotion','motion']]){
 const el=document.getElementById(id);if(el.type==='checkbox')el.checked=woodPrefs[key];else el.value=woodPrefs[key];
 el.addEventListener('input',()=>{woodPrefs[key]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;farmWrite(WOOD_PREF_KEY,woodPrefs);if(typeof config!=='undefined')farmApplyMusic()});
}
function woodMusicLevel(){return .5*woodPrefs.music/100}
function woodStopNoise(){if(woodNoiseGain&&audio)try{woodNoiseGain.gain.setTargetAtTime(0,audio.currentTime,.13)}catch(_){}}
function woodNoiseBed(){
 if(!audio||audio.state!=='running'||muted||bookOpen||document.hidden||!woodPrefs.ambient){woodStopNoise();return}
 try{if(!woodNoise){const n=audio.sampleRate*3,buf=audio.createBuffer(1,n,audio.sampleRate),data=buf.getChannelData(0);let smooth=0;for(let i=0;i<n;i++){smooth=.965*smooth+(Math.random()*2-1)*.035;data[i]=smooth}const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=690;woodNoise=audio.createBufferSource();woodNoise.buffer=buf;woodNoise.loop=true;woodNoiseGain=audio.createGain();woodNoiseGain.gain.value=0;woodNoise.connect(f).connect(woodNoiseGain).connect(audio.destination);woodNoise.start()}woodNoiseGain.gain.setTargetAtTime(.22*woodPrefs.ambient/100,audio.currentTime,.25)}catch(_){}
}
function woodSound(kind,ambient=false){
 const v=ambient?woodPrefs.ambient*.00022:woodPrefs.effects*.00052;
 if(kind==='pecker')farmTone([[0,870,310,.055],[.12,920,340,.055],[.24,880,320,.055]],v*.62,'triangle');
 else if(kind==='bird'||kind==='butterfly')farmTone([[0,1250,1760,.13],[.16,1540,1180,.17],[.35,1030,1480,.15]],v*.64);
 else if(kind==='squirrel'||kind==='rabbit')farmTone([[0,530,750,.10],[.15,790,560,.14]],v*.65,'triangle');
 else if(kind==='water')farmTone([[0,680,475,.22],[.16,520,350,.35]],v*.5,'sine');
 else if(kind==='deer')farmTone([[0,392,330,.23],[.22,440,370,.25]],v*.55,'sine');
 else farmTone([[0,659,659,.18],[.15,784,784,.18],[.3,988,988,.26]],v);
}
function woodTripKey(free=freeDrive){return 'paperTownWoodlandTrip1-'+(free?'explore':'school')}
function woodHasSave(free=false){const s=farmRead(woodTripKey(free),null);return !!s&&s.version===1&&Number.isInteger(s.node)}
function woodSaveTrip(){
 if(!state||state.done||!isWoodPilot()||!state.woodStarted)return;
 farmWrite(woodTripKey(),{version:1,node:state.node,from:state.from,to:state.to,t:state.t,dir:state.dir,got:[...state.got]});woodLastSave=woodNow();
}
function woodClearTrip(){try{localStorage.removeItem(woodTripKey())}catch(_){}}
function woodRestoreTrip(){
 const s=farmRead(woodTripKey(),null);if(!s||s.version!==1||!Number.isInteger(s.node)||!nodes[s.node]||!['N','S','E','W'].includes(s.dir)||!Array.isArray(s.got))return;
 state.node=s.node;state.dir=s.dir;state.got=new Set(s.got.filter(i=>Number.isInteger(i)&&i>=0&&i<stops.length));
 if(Number.isInteger(s.from)&&Number.isInteger(s.to)&&nodes[s.from]?.adj[s.dir]===s.to&&Number.isFinite(s.t)&&s.t>=0&&s.t<=1){state.from=s.from;state.to=s.to;state.t=s.t}
 state.woodStarted=true;woodHeading=null;updateObjective();const p=position();cam.x=p.x;cam.y=p.y;
}
function woodCancelFinish(){if(woodFinishTimer!=null){clearTimeout(woodFinishTimer);woodFinishTimer=null}}
function woodResetTransient(){woodCancelFinish();woodBoards=[];woodSparkles=[];woodTouches={};woodWinAt=0;woodHeading=null;woodLastSave=0;woodLastAmbient=woodNow()+3;}
function woodBoard(i){state.woodStarted=true;woodBoards.push({i,time:woodNow(),p:{...nodes[stops[i].node]}});woodSaveTrip()}
function woodFinish(){
 woodWinAt=woodNow();farmCloseJournal();setMapOpen(false);completeLevel();chime(true);
 woodFinishTimer=setTimeout(()=>{if(isWoodPilot()&&state.done&&!bookOpen){modal.classList.add('show');document.getElementById('winHome').focus()}woodFinishTimer=null},woodMotion()?3200:200);
}
function woodTick(t){
 if(bookOpen||state.done||document.hidden){woodStopNoise();return}
 if(state.from!=null||state.got.size)state.woodStarted=true;
 if(state.woodStarted&&t-woodLastSave>1.3)woodSaveTrip();
 woodNoiseBed();if(!muted&&woodPrefs.ambient&&t>woodLastAmbient){const kinds=['bird','bird','pecker','water','squirrel'];woodSound(kinds[Math.floor(Math.random()*kinds.length)],true);woodLastAmbient=t+9+Math.random()*10}
}
function woodRefreshUI(){
 farmTools.hidden=false;
 document.getElementById('discoveryIcon').textContent='🌿';
 farmDiscoveryCount.textContent=woodFound.size+'/'+WOOD_LAYOUT.treasures.length;
 farmBookButton.setAttribute('aria-label','Open woodland discovery book, '+woodFound.size+' of '+WOOD_LAYOUT.treasures.length+' treasures');
 farmJournal.setAttribute('aria-label','Woodland discovery book');farmJournal.querySelector('h3').textContent='Woodland treasures';
 farmDiscoveryList.replaceChildren();
 for(const [i,d] of WOOD_LAYOUT.treasures.entries()){
  const li=document.createElement('li'),symbol=document.createElement('span'),label=document.createElement('span'),sub=document.createElement('small');
  if(nyReady(woodAtlas)){const ic=document.createElement('canvas');ic.width=46;ic.height=46;ic.style.width='37px';ic.style.height='37px';ic.setAttribute('aria-hidden','true');const c=ic.getContext('2d');woodSprite(c,d.sprite,23,23,41,41,{shadow:false,always:true});symbol.appendChild(ic)}else symbol.textContent=d.icon;
  label.textContent=d.name;sub.textContent=woodFound.has(i)?'Discovered!':d.clue;label.append(sub);li.classList.toggle('found',woodFound.has(i));li.append(symbol,label);farmDiscoveryList.append(li);
 }
}
function woodTap(sx,sy){
 if(bookOpen||state.done)return;const o=cameraOffset(),x=(o.left+sx/zoom)/WOOD_SCALE,y=(o.top+sy/zoom)/WOOD_SCALE,dist=p=>Math.hypot(p[0]-x,p[1]-y);
 const found=WOOD_LAYOUT.treasures.findIndex((d,i)=>!woodFound.has(i)&&dist(d.at)<40/Math.min(1,zoom));
 if(found>=0){woodFound.add(found);farmWrite(WOOD_FIND_KEY,[...woodFound]);woodRefreshUI();woodSparkles.push({at:WOOD_LAYOUT.treasures[found].at,time:woodNow(),color:'#fbdb6a'});woodSound('treasure');notify('Found: '+WOOD_LAYOUT.treasures[found].name+'!');return}
 const hit=woodActors.filter(d=>dist([d.x,d.y])<d.r).sort((a,b)=>dist([a.x,a.y])-dist([b.x,b.y]))[0];
 if(hit){woodTouches[hit.kind]=woodNow();woodSparkles.push({at:[hit.x,hit.y],time:woodNow(),color:'#fff0b5'});woodSound(hit.kind);notify(hit.msg)}
}
function woodVisible(x,y,r=100){return !woodBounds||x+r>woodBounds.left&&x-r<woodBounds.right&&y+r>woodBounds.top&&y-r<woodBounds.bottom}
function woodSprite(c,i,x,y,w,h,{flip=false,angle=0,alpha=1,scaleX=1,scaleY=1,bottom=false,shadow=true,always=false}={}){
 if(!nyReady(woodAtlas)||!WOOD_SPRITE_RECTS[i]||(!always&&!woodVisible(x,y,Math.max(w,h))))return false;
 const [sx,sy,sw,sh]=WOOD_SPRITE_RECTS[i],k=Math.min(w/sw,h/sh),dw=sw*k,dh=sh*k;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(flip?-scaleX:scaleX,scaleY);c.globalAlpha*=alpha;
 if(shadow){c.shadowColor='#58493644';c.shadowBlur=1.7;c.shadowOffsetY=2}
 c.drawImage(woodAtlas,sx,sy,sw,sh,-dw/2,bottom?-dh:-dh/2,dw,dh);c.restore();return true;
}
let woodActors=[];
function woodActor(c,kind,index,x,y,w,h,t,msg,options={}){
 const touched=woodTouches[kind],pulse=woodMotion()&&touched?Math.max(0,1-(woodNow()-touched)/.8):0;woodSprite(c,index,x,y,w,h,{...options,scaleY:(options.scaleY??1)*(1+pulse*.07*Math.sin(pulse*Math.PI*2))});
 woodActors.push({kind,x,y,r:Math.max(w,h)*.72+12,msg});
}
function woodFlow(c,channel,t){
 const points=channel.points,span=channel.width??22,n=points.length-1;
 if(n<1)return;
 // Current lines travel downstream, only along explicitly traced water
 // segments; each segment ends before a bridge or shoreline.
 for(let i=0;i<8;i++){
  const f=(t*.26+i/8)%1,k=Math.min(n-1,Math.floor(f*n)),u=f*n-k,p=points[k],q=points[k+1],vx=q[0]-p[0],vy=q[1]-p[1],len=Math.hypot(vx,vy)||1;
  const off=Math.sin(i*9.1)*span*.43,x=p[0]+vx*u-vy/len*off,y=p[1]+vy*u+vx/len*off;
  if(!woodVisible(x,y,20))continue;
  c.save();c.translate(x,y);c.rotate(Math.atan2(vy,vx)-Math.PI/2);c.globalAlpha=.2+.30*Math.sin(Math.PI*f);
  c.strokeStyle='#e1fbff';c.lineWidth=1.9;c.lineCap='round';c.beginPath();c.moveTo(-4,-8);c.quadraticCurveTo(3,-2,0,4);c.quadraticCurveTo(-2,7,3,12);c.stroke();c.restore();
 }
}
function drawWoodAtmosphere(c,t){
 const v=cameraOffset(),m=woodMotion(),T=m?t:0,n=woodNow(),D=WOOD_LAYOUT.decor;woodBounds={left:v.left/WOOD_SCALE,right:(v.left+vw/zoom)/WOOD_SCALE,top:v.top/WOOD_SCALE,bottom:(v.top+vh/zoom)/WOOD_SCALE};woodActors=[];
 c.save();c.scale(WOOD_SCALE,WOOD_SCALE);
 for(const ch of D.river||[])woodFlow(c,ch,T);
 for(const [x,y,w,h] of D.waterfalls||[]){
  if(!woodVisible(x,y,Math.max(w,h)))continue;woodActors.push({kind:'water',x,y,r:Math.max(w,h),msg:'Listen to the little waterfall!'});
  // Falling white spray follows the actual painted cascade.
  for(let i=0;i<8;i++){const f=(T*.85+i/8)%1,xx=x+(Math.sin(i*7.83)*.38)*w,yy=y-h*.45+f*h;c.save();c.globalAlpha=(.2+.38*Math.sin(Math.PI*f));c.strokeStyle='#e4fbff';c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+Math.sin(i*3)*1.7,yy+Math.min(13,h*.22));c.stroke();c.restore()}
  for(let i=0;i<3;i++){const f=(T*.6+i/3)%1;c.save();c.globalAlpha=.35*(1-f);ellipse(c,x,y+h*.48,6+f*w*.45,1.5+f*5,null,'#dffcff',1.5);c.restore()}
 }
 for(const [i,[x,y,r]] of (D.ponds||[]).entries()){for(let j=0;j<3;j++){const f=(T*.36+j/3+i*.14)%1;c.save();c.globalAlpha=.38*(1-f);ellipse(c,x,y,r+f*12,3+f*5,null,'#e8fdff',1.25);c.restore()}}
 // Squirrels and rabbits move in designated forest clearings, never on roads.
 for(const [i,[x,y,dx,dy]] of (D.squirrels||[]).entries()){const a=T*.56+i*1.6,xx=x+Math.sin(a)*dx,yy=y+Math.sin(a)*dy-Math.abs(Math.sin(T*2.2+i))*3;woodActor(c,'squirrel',0,xx,yy,43,44,T,'A curious little squirrel!',{flip:Math.cos(a)<0,bottom:true,angle:Math.sin(T*1.8+i)*.045})}
 for(const [i,[x,y]] of (D.woodpeckers||[]).entries()){const f=(T*.8+i*.2)%1,peck=m&&f<.24?Math.sin(f*65)*.12:0;woodActor(c,'pecker',1,x,y,34,50,T,'Tap tap tap! A woodpecker.',{bottom:true,angle:peck})}
 for(const [i,[x,y,dx,dy]] of (D.deer||[]).entries()){const a=T*.27+i,xx=x+Math.sin(a)*dx,yy=y+Math.sin(a)*dy;woodActor(c,'deer',2,xx,yy,57,59,T,'Hello, little deer!',{flip:Math.cos(a)<0,bottom:true,scaleY:1+.025*Math.sin(T*1.2+i)})}
 for(const [i,[x,y,dx,dy]] of (D.rabbits||[]).entries()){const a=T*.44+i*3,f=(T*.85+i*.35)%1,h=m&&f<.30?Math.sin(f/.30*Math.PI)*8:0;woodActor(c,'rabbit',3,x+Math.sin(a)*dx,y+Math.sin(a)*dy-h,37,40,T,'Hop hop! A bunny.',{flip:Math.cos(a)<0,bottom:true})}
 // Rooted fronds sway with the breeze; butterflies flutter safely in gardens.
 for(const [i,[x,y,size]] of (D.ferns||[]).entries())woodSprite(c,5,x,y,size,size*1.1,{bottom:true,angle:Math.sin(T*1.2+i*1.3)*.085,shadow:false});
 for(const [i,[x,y,dx,dy]] of (D.butterflies||[]).entries()){const a=T*.44+i*1.9;woodActor(c,'butterfly',4,x+Math.sin(a)*dx,y+Math.cos(a*1.17)*dy,25,25,T,'A woodland butterfly!',{scaleX:.43+.57*Math.abs(Math.sin(T*7+i)),angle:Math.sin(a)*.25,shadow:false})}
 if(m){
  for(const [i,[x,y,dx,dy]] of (D.leaves||[]).entries()){const f=(T*.115+i*.21)%1,xx=x+Math.sin(f*6+i)*dx,yy=y+f*dy;woodSprite(c,6,xx,yy,15,18,{angle:f*4+i,alpha:Math.min(1,f*6,(1-f)*6),shadow:false})}
  // Birds pass over the background rather than occupying the driving trails.
  for(let i=0;i<2;i++){const f=(T*.045+i*.51)%1,xx=-35+f*(WOOD_LAYOUT.width+70),yy=42+i*53+Math.sin(T*.46+i)*15;woodSprite(c,7,xx,yy,34,27,{scaleY:.55+.45*Math.abs(Math.sin(T*5+i)),flip:i===1,alpha:.89,shadow:false})}
 }
 for(const [i,d] of WOOD_LAYOUT.treasures.entries()){if(woodFound.has(i))continue;woodSprite(c,d.sprite,d.at[0],d.at[1],35,35,{angle:Math.sin(T*.9+i)*.07});if(m){c.save();c.globalAlpha=.6+.25*Math.sin(T*2+i);farmStar(c,d.at[0]+15,d.at[1]-13,5);c.restore()}}
 woodSparkles=woodSparkles.filter(s=>n-s.time<1.25);for(const sp of woodSparkles){const f=Math.max(0,(n-sp.time)/1.25);for(let i=0;i<7;i++){const a=i*Math.PI*2/7,r=8+f*31;c.save();c.globalAlpha=1-f;farmStar(c,sp.at[0]+Math.cos(a)*r,sp.at[1]+Math.sin(a)*r,6*(1-f)+1,sp.color);c.restore()}}
 if(woodPrefs.time==='morning'){const g=c.createLinearGradient(0,0,WOOD_LAYOUT.width,WOOD_LAYOUT.height);g.addColorStop(0,'#ffd87a42');g.addColorStop(1,'#fff4ad12');c.fillStyle=g;c.fillRect(0,0,WOOD_LAYOUT.width,WOOD_LAYOUT.height)}
 else if(woodPrefs.time==='evening'){
  c.fillStyle='#263f7760';c.fillRect(0,0,WOOD_LAYOUT.width,WOOD_LAYOUT.height);
  for(const [x,y,r] of D.lights||[]){if(!woodVisible(x,y,r*2))continue;const g=c.createRadialGradient(x,y,1,x,y,r*2);g.addColorStop(0,'#ffe5a6e0');g.addColorStop(1,'#ffd58900');c.fillStyle=g;c.fillRect(x-r*2,y-r*2,r*4,r*4)}
  // Fireflies drift and glow only in designated groves.
  for(const [i,[x,y,r]] of (D.fireflies||[]).entries())for(let j=0;j<5;j++){const a=T*.3+i+j*1.7,xx=x+Math.sin(a)*r,yy=y+Math.cos(a*1.3)*r*.55,p=.25+.6*Math.pow(Math.sin(T*.75+i+j),2);if(!woodVisible(xx,yy,12))continue;c.save();c.globalAlpha=p;c.shadowColor='#ffed81';c.shadowBlur=7;ellipse(c,xx,yy,2.0,2.0,'#fff2a1',null);c.restore()}
 }
 c.restore();
}
function woodDrawBus(c,p,t){
 if(drawStandardBlenderBus(c,p,t,{motion:woodMotion(),heading:woodHeading,color:woodPrefs.bus,altFilter:'hue-rotate(70deg) saturate(.85)'})){woodHeading=p.angle??woodHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];return;}
 const moving=state.from!=null&&active,heading=p.angle??woodHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];
 woodHeading=heading;const vertical=Math.abs(Math.sin(heading))>.72,dir=vertical?(Math.sin(heading)>0?'S':'N'):(Math.cos(heading)>0?'E':'W'),type=dir==='N'?'north':dir==='S'?'south':'east';
 const bob=woodMotion()&&moving?Math.sin(t*13)*1.5:0,rot=vertical?heading-(dir==='N'?-Math.PI/2:Math.PI/2):heading-(dir==='W'?Math.PI:0);
 c.save();c.translate(p.x,p.y+bob);c.rotate(rot);
 if(woodPrefs.bus!=='yellow')c.filter=woodPrefs.bus==='red'?'hue-rotate(315deg) saturate(1.12)':'hue-rotate(70deg) saturate(.85)';
 const ok=nyPiece(c,type,0,0,vertical?63:133,vertical?121:79,dir==='W');c.filter='none';
 if(!ok){rr(c,-32,-16,64,32,7,'#eeb750','#80592f',2.5);rr(c,16,-12,11,24,3,'#5d9da9','#547077',1)}
 if(!vertical){const riders=[...state.got].filter(i=>!woodMotion()||!woodBoards.some(b=>b.i===i)).slice(-3);for(let k=0;k<riders.length;k++){const x=(dir==='W'?1:-1)*(42-k*21);drawPassengerHead(c,stops[riders[k]],riders[k],x,-13,16,17,dir==='W')}}
 if(woodBoards.some(b=>woodNow()-b.time<.85)&&!vertical){const x=dir==='W'?-32:32;rr(c,x-6,-13,12,25,3,'#9b7132','#604c35',1.5);rr(c,x-3,-10,7,19,2,'#504c39',null)}
 c.restore()
}
function drawWoodWorld(c,p,t){
 const n=woodNow(),T=woodMotion()?t:0,dest=nodes[school];
 marker(c,dest.x,dest.y,'school',state.target===school,T);
 if(!freeDrive)for(let i=0;i<stops.length;i++){
  if(state.got.has(i))continue;const s=stops[i],q=nodes[s.node],off=config.kidOffsets[i],near=Math.hypot(p.x-q.x,p.y-q.y)<185;
  marker(c,q.x,q.y,'kid',state.target===s.node,T);artChild(c,q,s,i,T+(near?T*.5:0));
  if(near&&woodMotion()){const x=q.x+off[0],y=q.y+off[1]-53,sign=off[0]>0?-1:1,wave=Math.sin(T*7+i)*.5;line(c,[[x+sign*13,y],[x+sign*24,y-10],[x+sign*(26+wave*4),y-17]],'#edc4a1',5);ellipse(c,x+sign*(26+wave*4),y-17,3.8,4.4,'#edc4a1','#977353',.9)}
 }
 woodBoards=woodBoards.filter(b=>n-b.time<.85);
 for(const b of woodBoards){if(!woodMotion())continue;const f=clamp((n-b.time)/.85,0,1),[dx,dy]=config.kidOffsets[b.i],x=(b.p.x+dx)*(1-f)+p.x*f,y=(b.p.y+dy)*(1-f)+p.y*f-Math.sin(f*Math.PI)*8;c.save();c.globalAlpha=1-f*.55;drawPassengerFigure(c,stops[b.i],b.i,x,y,1-f*.5,dx<0);c.restore()}
 woodDrawBus(c,p,T);
 if(state.done&&woodWinAt&&woodMotion()){const f=Math.max(0,n-woodWinAt),door=WOOD_LAYOUT.door.map(x=>x*WOOD_SCALE);
  if(f<3.4){for(let i=0;i<stops.length;i++){const q=clamp((f-i*.12-.1)/1.25,0,1);if(q<=0||q>=1)continue;drawPassengerFigure(c,stops[i],i,p.x+(door[0]-p.x)*q+(i%2?12:-12),p.y+(door[1]-p.y)*q,.75)}
   for(let i=0;i<36;i++){const dx=Math.sin(i*12.93)*150,dy=Math.cos(i*2.51)*85,x=p.x+dx*Math.min(1,f),y=p.y-120+dy*f+24*f*f;c.save();c.globalAlpha=Math.max(0,1-f/3.4);c.translate(x,y);c.rotate(f*3+i);rr(c,-4,-3,8,6,1,['#f7d36b','#dc916c','#7fa483','#92bfd0'][i%4],null);c.restore()}
  }
 }
 updateAtlantisButtons();
}
