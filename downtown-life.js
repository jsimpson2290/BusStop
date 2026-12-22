"use strict";
// Downtown Adventure: connected city blocks and street life.
const TOWN_LEVEL=LEVELS.find(l=>l.theme==='city');
const TOWN_SCALE=2508/TOWN_LAYOUT.panelWidth;
Object.assign(TOWN_LEVEL,{note:'Two connected downtown districts with twelve lively city blocks',w:TOWN_LAYOUT.width*TOWN_SCALE,h:TOWN_LAYOUT.height*TOWN_SCALE,x:[],y:[],roadWidth:TOWN_LAYOUT.roadWidth*TOWN_SCALE,stamp:TOWN_LAYOUT.stamp.map(v=>v*1000/TOWN_LAYOUT.panelWidth),spawnDir:TOWN_LAYOUT.spawnDir||'E',kids:TOWN_LAYOUT.stops.map((_,i)=>[i,0]),kidOffsets:TOWN_LAYOUT.stops.map(([,x,y])=>[x*TOWN_SCALE,y*TOWN_SCALE])});
delete TOWN_LEVEL.ring;
const isTownPilot=()=>config.theme==='city';
const townAtlas=document.getElementById('townLifeAtlas'),townScene=document.getElementById('art-city'),townEastScene=document.getElementById('townEastScene');
function configureTownGraph(){
 const ids=Object.fromEntries(Object.keys(TOWN_LAYOUT.points).map((k,i)=>[k,i]));
 nodes=Object.values(TOWN_LAYOUT.points).map(([x,y])=>({x:x*TOWN_SCALE,y:y*TOWN_SCALE,adj:{}}));edges=[];edgeGeometries=new Map();school=ids[TOWN_LAYOUT.school];config.spawnNode=ids[TOWN_LAYOUT.spawn];
 for(const [start,d,end,via=[]] of TOWN_LAYOUT.roads){
  const u=ids[start],v=ids[end];if(u==null||v==null||nodes[u].adj[d]!=null||nodes[v].adj[opp[d]]!=null)throw Error('Town street conflict: '+start+' '+end);
  nodes[u].adj[d]=v;nodes[v].adj[opp[d]]=u;edges.push([u,v,d]);
  const raw=[TOWN_LAYOUT.points[start],...via,TOWN_LAYOUT.points[end]].map(([x,y])=>({x:x*TOWN_SCALE,y:y*TOWN_SCALE})),points=[];let length=0;
  function add(x,y){const p=points.at(-1);if(p)length+=Math.hypot(x-p.x,y-p.y);points.push({x,y,distance:length})}
  add(raw[0].x,raw[0].y);
  for(let i=0;i<raw.length-1;i++){const p0=raw[Math.max(i-1,0)],p1=raw[i],p2=raw[i+1],p3=raw[Math.min(i+2,raw.length-1)],n=Math.max(4,Math.ceil(Math.hypot(p2.x-p1.x,p2.y-p1.y)/7));for(let j=1;j<=n;j++){const t=j/n,t2=t*t,t3=t2*t,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);add(f('x'),f('y'))}}
  edgeGeometries.set(edgeKey(u,v),{u,v,d,points,length});
 }
 stops=TOWN_LAYOUT.stops.map(([key],i)=>({node:ids[key],name:TOWN_LEVEL.names[i],color:KID_COLORS[i]}));
}
function drawTownLand(){
 a.fillStyle='#b8d37a';a.fillRect(0,0,W,H);
 if(nyReady(townScene)&&nyReady(townEastScene)){
  a.imageSmoothingQuality='high';a.drawImage(townScene,0,0,W/2,H);a.drawImage(townEastScene,W/2,0,W/2,H);
  return
 }
 for(const [u,v] of edges){const ps=edgePath(u,v).map(q=>[q.x,q.y]);line(a,ps,'#e9d0a4',R+18);line(a,ps,'#5f6466',R);line(a,ps,'#707474',R*.66)}
 const q=nodes[school];building(a,q.x,q.y-45,190,75,'#ce845e','#9d513d','school');
}
const TOWN_PREF_KEY='paperTownTownPrefs1',TOWN_FIND_KEY='paperTownTownFinds1';
const townPrefs=Object.assign({time:'day',bus:'yellow',music:70,ambient:60,effects:80,motion:true},farmRead(TOWN_PREF_KEY,{}));
if(!['morning','day','evening'].includes(townPrefs.time))townPrefs.time='day';
if(!['yellow','red','blue'].includes(townPrefs.bus))townPrefs.bus='yellow';
for(const k of ['music','ambient','effects'])townPrefs[k]=Math.max(0,Math.min(100,Number(townPrefs[k])||0));
const townFound=new Set((Array.isArray(farmRead(TOWN_FIND_KEY,[]))?farmRead(TOWN_FIND_KEY,[]):[]).filter(i=>Number.isInteger(i)&&i>=0&&i<TOWN_LAYOUT.treasures.length));
const townMotion=()=>townPrefs.motion&&!farmReduced?.matches;
const townNow=()=>performance.now()/1000;
let townBoards=[],townSparkles=[],townTouches={},townWinAt=0,townFinishTimer=null,townLastSave=0,townLastAmbient=0,townNoise=null,townNoiseGain=null,townHeading=null,townBounds=null;
for(const [id,key] of [['townTime','time'],['townBusStyle','bus'],['townMusic','music'],['townAmbient','ambient'],['townEffects','effects'],['townMotion','motion']]){
 const el=document.getElementById(id);if(el.type==='checkbox')el.checked=townPrefs[key];else el.value=townPrefs[key];
 el.addEventListener('input',()=>{townPrefs[key]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;farmWrite(TOWN_PREF_KEY,townPrefs);if(typeof config!=='undefined')farmApplyMusic()});
}
function townMusicLevel(){return .5*townPrefs.music/100}
function townStopNoise(){if(townNoiseGain&&audio)try{townNoiseGain.gain.setTargetAtTime(0,audio.currentTime,.13)}catch(_){}}
function townNoiseBed(){
 if(!audio||audio.state!=='running'||muted||bookOpen||document.hidden||!townPrefs.ambient){townStopNoise();return}
 try{if(!townNoise){const n=audio.sampleRate*3,buf=audio.createBuffer(1,n,audio.sampleRate),data=buf.getChannelData(0);let smooth=0;for(let i=0;i<n;i++){smooth=.965*smooth+(Math.random()*2-1)*.035;data[i]=smooth}const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=640;townNoise=audio.createBufferSource();townNoise.buffer=buf;townNoise.loop=true;townNoiseGain=audio.createGain();townNoiseGain.gain.value=0;townNoise.connect(f).connect(townNoiseGain).connect(audio.destination);townNoise.start()}townNoiseGain.gain.setTargetAtTime(.13*townPrefs.ambient/100,audio.currentTime,.25)}catch(_){}
}
function townSound(kind,ambient=false){
 const v=ambient?townPrefs.ambient*.00019:townPrefs.effects*.00055;
 const phrases={
  pigeon:[[0,290,220,.3],[.34,330,240,.27]],
  bicycle:[[0,1174,1174,.22],[.09,1568,1568,.23]],
  music:[[0,392,392,.18],[.13,494,494,.22],[.26,587,587,.22],[.39,659,659,.31]],
  dog:[[0,380,260,.13],[.17,400,280,.18]],
  fountain:[[0,780,480,.25],[.10,1010,650,.15],[.26,870,510,.20]],
  pedestrian:[[0,660,880,.17],[.2,988,784,.18]],
  banner:[[0,622,790,.15],[.2,880,650,.15]],
  balloon:[[0,620,960,.15],[.16,980,1240,.19]],
  garden:[[0,988,1175,.16],[.15,1319,1568,.14]],
  marquee:[[0,660,784,.14],[.16,880,988,.18]],
  treasure:[[0,784,784,.18],[.15,988,988,.20],[.30,1319,1319,.30]]
 };
 farmTone(phrases[kind]||phrases.treasure,v,kind==='dog'||kind==='pigeon'?'triangle':'sine');
}
function townTripKey(free=freeDrive){return 'paperTownTownTrip1-'+(free?'explore':'school')}
function townHasSave(free=false){const s=farmRead(townTripKey(free),null);return !!s&&s.version===1&&Number.isInteger(s.node)}
function townSaveTrip(){
 if(!state||state.done||!isTownPilot()||!state.townStarted)return;
 farmWrite(townTripKey(),{version:1,node:state.node,from:state.from,to:state.to,t:state.t,dir:state.dir,got:[...state.got]});townLastSave=townNow();
}
function townClearTrip(){try{localStorage.removeItem(townTripKey())}catch(_){}}
function townRestoreTrip(){
 const s=farmRead(townTripKey(),null);if(!s||s.version!==1||!Number.isInteger(s.node)||!nodes[s.node]||!['N','S','E','W'].includes(s.dir)||!Array.isArray(s.got))return;
 state.node=s.node;state.dir=s.dir;state.got=new Set(s.got.filter(i=>Number.isInteger(i)&&i>=0&&i<stops.length));
 if(Number.isInteger(s.from)&&Number.isInteger(s.to)&&nodes[s.from]?.adj[s.dir]===s.to&&Number.isFinite(s.t)&&s.t>=0&&s.t<=1){state.from=s.from;state.to=s.to;state.t=s.t}
 state.townStarted=true;townHeading=null;updateObjective();const p=position();cam.x=p.x;cam.y=p.y;
}
function townCancelFinish(){if(townFinishTimer!=null){clearTimeout(townFinishTimer);townFinishTimer=null}}
function townResetTransient(){townCancelFinish();townBoards=[];townSparkles=[];townTouches={};townWinAt=0;townHeading=null;townLastSave=0;townLastAmbient=townNow()+3;}
function townBoard(i){state.townStarted=true;townBoards.push({i,time:townNow(),p:{...nodes[stops[i].node]}});townSaveTrip()}
function townFinish(){
 townWinAt=townNow();farmCloseJournal();setMapOpen(false);completeLevel();chime(true);
 townFinishTimer=setTimeout(()=>{if(isTownPilot()&&state.done&&!bookOpen){modal.classList.add('show');document.getElementById('winHome').focus()}townFinishTimer=null},townMotion()?3200:200);
}
function townTick(t){
 if(bookOpen||state.done||document.hidden){townStopNoise();return}
 if(state.from!=null||state.got.size)state.townStarted=true;
 if(state.townStarted&&t-townLastSave>1.3)townSaveTrip();
 townNoiseBed();if(!muted&&townPrefs.ambient&&t>townLastAmbient){const kinds=['pigeon','bicycle','music','dog','fountain'];townSound(kinds[Math.floor(Math.random()*kinds.length)],true);townLastAmbient=t+10+Math.random()*13}
}
function townRefreshUI(){
 farmTools.hidden=false;
 document.getElementById('discoveryIcon').textContent='🗝️';
 farmDiscoveryCount.textContent=townFound.size+'/'+TOWN_LAYOUT.treasures.length;
 farmBookButton.setAttribute('aria-label','Open downtown discovery book, '+townFound.size+' of '+TOWN_LAYOUT.treasures.length+' treasures');
 farmJournal.setAttribute('aria-label','Downtown discovery book');farmJournal.querySelector('h3').textContent='Downtown treasures';
 farmDiscoveryList.replaceChildren();
 for(const [i,d] of TOWN_LAYOUT.treasures.entries()){
  const li=document.createElement('li'),symbol=document.createElement('span'),label=document.createElement('span'),sub=document.createElement('small');
  if(nyReady(townAtlas)){const ic=document.createElement('canvas');ic.width=46;ic.height=46;ic.style.width='37px';ic.style.height='37px';ic.setAttribute('aria-hidden','true');const c=ic.getContext('2d');townSprite(c,d.sprite,23,23,41,41,{shadow:false,always:true});symbol.appendChild(ic)}else symbol.textContent=d.icon;
  label.textContent=d.name;sub.textContent=townFound.has(i)?'Discovered!':d.clue;label.append(sub);li.classList.toggle('found',townFound.has(i));li.append(symbol,label);farmDiscoveryList.append(li);
 }
}
function townTap(sx,sy){
 if(bookOpen||state.done)return;const o=cameraOffset(),x=(o.left+sx/zoom)/TOWN_SCALE,y=(o.top+sy/zoom)/TOWN_SCALE,dist=p=>Math.hypot(p[0]-x,p[1]-y);
 const found=TOWN_LAYOUT.treasures.findIndex((d,i)=>!townFound.has(i)&&dist(d.at)<40/Math.min(1,zoom));
 if(found>=0){townFound.add(found);farmWrite(TOWN_FIND_KEY,[...townFound]);townRefreshUI();townSparkles.push({at:TOWN_LAYOUT.treasures[found].at,time:townNow(),color:'#fbdb6a'});townSound('treasure');notify('Found: '+TOWN_LAYOUT.treasures[found].name+'!');return}
 const hit=townActors.filter(d=>dist([d.x,d.y])<d.r).sort((a,b)=>dist([a.x,a.y])-dist([b.x,b.y]))[0];
 if(hit){townTouches[hit.kind]=townNow();townSparkles.push({at:[hit.x,hit.y],time:townNow(),color:'#fff0b5'});townSound(hit.kind);notify(hit.msg)}
}
function townVisible(x,y,r=100){return !townBounds||x+r>townBounds.left&&x-r<townBounds.right&&y+r>townBounds.top&&y-r<townBounds.bottom}
function townSprite(c,i,x,y,w,h,{flip=false,angle=0,alpha=1,scaleX=1,scaleY=1,bottom=false,shadow=true,always=false}={}){
 if(!nyReady(townAtlas)||!TOWN_SPRITE_RECTS[i]||(!always&&!townVisible(x,y,Math.max(w,h))))return false;
 const [sx,sy,sw,sh]=TOWN_SPRITE_RECTS[i],k=Math.min(w/sw,h/sh),dw=sw*k,dh=sh*k;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(flip?-scaleX:scaleX,scaleY);c.globalAlpha*=alpha;
 if(shadow){c.shadowColor='#58493644';c.shadowBlur=1.7;c.shadowOffsetY=2}
 c.drawImage(townAtlas,sx,sy,sw,sh,-dw/2,bottom?-dh:-dh/2,dw,dh);c.restore();return true;
}
let townActors=[];
function townActor(c,kind,index,x,y,w,h,t,msg,options={}){
 const touched=townTouches[kind],pulse=townMotion()&&touched?Math.max(0,1-(townNow()-touched)/.8):0;townSprite(c,index,x,y,w,h,{...options,scaleY:(options.scaleY??1)*(1+pulse*.07*Math.sin(pulse*Math.PI*2))});
 townActors.push({kind,x,y,r:Math.max(w,h)*.72+12,msg});
}
function townGlow(c,x,y,r,color,alpha){
 if(!townVisible(x,y,r))return;
 c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function townDrawBus(c,p,t){
 if(drawStandardBlenderBus(c,p,t,{motion:townMotion(),heading:townHeading,color:townPrefs.bus,altFilter:'hue-rotate(160deg) saturate(.88)'})){townHeading=p.angle??townHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];return;}
 const moving=state.from!=null&&active,heading=p.angle??townHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];
 townHeading=heading;const vertical=Math.abs(Math.sin(heading))>.72,dir=vertical?(Math.sin(heading)>0?'S':'N'):(Math.cos(heading)>0?'E':'W'),type=dir==='N'?'north':dir==='S'?'south':'east';
 const bob=townMotion()&&moving?Math.sin(t*13)*1.5:0,rot=vertical?heading-(dir==='N'?-Math.PI/2:Math.PI/2):heading-(dir==='W'?Math.PI:0);
 c.save();c.translate(p.x,p.y+bob);c.rotate(rot);
 if(townPrefs.bus!=='yellow')c.filter=townPrefs.bus==='red'?'hue-rotate(315deg) saturate(1.12)':'hue-rotate(160deg) saturate(.88)';
 const ok=nyPiece(c,type,0,0,vertical?63:133,vertical?121:79,dir==='W');c.filter='none';
 if(!ok){rr(c,-32,-16,64,32,7,'#eeb750','#80592f',2.5);rr(c,16,-12,11,24,3,'#5d9da9','#547077',1)}
 if(!vertical){const riders=[...state.got].filter(i=>!townMotion()||!townBoards.some(b=>b.i===i)).slice(-3);for(let k=0;k<riders.length;k++){const x=(dir==='W'?1:-1)*(42-k*21);drawPassengerHead(c,stops[riders[k]],riders[k],x,-13,16,17,dir==='W')}}
 if(townBoards.some(b=>townNow()-b.time<.85)&&!vertical){const x=dir==='W'?-32:32;rr(c,x-6,-13,12,25,3,'#9b7132','#604c35',1.5);rr(c,x-3,-10,7,19,2,'#504c39',null)}
 c.restore()
}
function drawTownWorld(c,p,t){
 const n=townNow(),T=townMotion()?t:0,dest=nodes[school];
 marker(c,dest.x,dest.y,'school',state.target===school,T);
 if(!freeDrive)for(let i=0;i<stops.length;i++){
  if(state.got.has(i))continue;const s=stops[i],q=nodes[s.node],off=config.kidOffsets[i],near=Math.hypot(p.x-q.x,p.y-q.y)<185;
  marker(c,q.x,q.y,'kid',state.target===s.node,T);artChild(c,q,s,i,T+(near?T*.5:0));
  if(near&&townMotion()){const x=q.x+off[0],y=q.y+off[1]-112;c.save();c.globalAlpha=.5+.35*Math.sin(T*3+i);farmStar(c,x+26,y,5,'#ffe38c');c.restore()}
 }
 townBoards=townBoards.filter(b=>n-b.time<.85);
 for(const b of townBoards){if(!townMotion())continue;const f=clamp((n-b.time)/.85,0,1),[dx,dy]=config.kidOffsets[b.i],x=(b.p.x+dx)*(1-f)+p.x*f,y=(b.p.y+dy)*(1-f)+p.y*f-Math.sin(f*Math.PI)*8;c.save();c.globalAlpha=1-f*.55;drawPassengerFigure(c,stops[b.i],b.i,x,y,1-f*.5,dx<0);c.restore()}
 townDrawBus(c,p,T);
 if(state.done&&townWinAt&&townMotion()){const f=Math.max(0,n-townWinAt),door=TOWN_LAYOUT.door.map(x=>x*TOWN_SCALE);
  if(f<3.4){for(let i=0;i<stops.length;i++){const q=clamp((f-i*.12-.1)/1.25,0,1);if(q<=0||q>=1)continue;drawPassengerFigure(c,stops[i],i,p.x+(door[0]-p.x)*q+(i%2?12:-12),p.y+(door[1]-p.y)*q,.75)}
   for(let i=0;i<36;i++){const dx=Math.sin(i*12.93)*150,dy=Math.cos(i*2.51)*85,x=p.x+dx*Math.min(1,f),y=p.y-120+dy*f+24*f*f;c.save();c.globalAlpha=Math.max(0,1-f/3.4);c.translate(x,y);c.rotate(f*3+i);rr(c,-4,-3,8,6,1,['#f7d36b','#b4d76d','#f7abca','#a3d9ed'][i%4],null);c.restore()}
  }
 }
 updateAtlantisButtons();
}


function drawTownAtmosphere(c,t){
 const v=cameraOffset(),m=townMotion(),T=m?t:0,n=townNow(),D=TOWN_LAYOUT.decor;
 townBounds={left:v.left/TOWN_SCALE,right:(v.left+vw/zoom)/TOWN_SCALE,top:v.top/TOWN_SCALE,bottom:(v.top+vh/zoom)/TOWN_SCALE};townActors=[];
 c.save();c.scale(TOWN_SCALE,TOWN_SCALE);
 // Blue water falls from the tiers, with visible droplets, glints and ripples
 // restricted to the fountain itself. It never changes the road graph.
 const [fx,fy,frx,fry]=D.fountain;
 if(townVisible(fx,fy,100)){
  for(let i=0;i<24;i++){
   const f=(T*.92+i*.153)%1,a=(i%2?1:-1),r=12+(i%7)*5.5,xx=fx+a*(r*Math.sin(f*Math.PI*.7)),yy=fy-75+f*82;
   c.save();c.globalAlpha=.18+.54*Math.sin(f*Math.PI);ellipse(c,xx,yy,1.35+(i%3)*.35,2.4,'#d9ffff',null);c.restore()
  }
  for(let i=0;i<4;i++){
   const f=(T*.43+i*.25)%1,rx=7+f*49,ry=rx*.30;
   c.save();c.globalAlpha=.50*(1-f);c.strokeStyle='#e0ffff';c.lineWidth=1.15;c.beginPath();c.ellipse(fx,fy+10,rx,ry,0,0,Math.PI*2);c.stroke();c.restore()
  }
  townActors.push({kind:'fountain',x:fx,y:fy-12,r:76,msg:'Splash! The town fountain is bubbling.'});
 }
 // Pigeons peck and hop on the café and plaza pavement. The school bus
 // is drawn after these actors and their motion is purely decorative.
 for(const [i,[x,y,rx,ry]] of D.pigeons.entries()){
  const a=T*.55+i*2,xx=x+Math.sin(a)*rx,yy=y+Math.cos(a*1.3)*ry;
  townActor(c,'pigeon',0,xx,yy,28,31,T,'Coo coo! A downtown pigeon.',{bottom:true,flip:Math.cos(a)<0,angle:.075*Math.sin(T*3+i),scaleY:1-.08*Math.max(0,Math.sin(T*3.4+i))})
 }
 // Strollers and a bicycle move only along their own pedestrian areas.
 for(const [i,[x,y,rx,ry]] of D.walkers.entries()){
  const a=T*.44+i*2.4,xx=x+Math.sin(a)*rx,yy=y+Math.cos(a)*ry-(m?1.7*Math.abs(Math.sin(T*6+i)):0);
  townActor(c,'pedestrian',1,xx,yy,34,49,T,'Hello, neighbor!',{bottom:true,flip:Math.cos(a)<0,angle:.045*Math.sin(T*6+i)})
 }
 for(const [i,[x,y,dx,dy]] of D.cyclist.entries()){
  const a=T*.45+i,xx=x+Math.sin(a)*dx,yy=y+Math.cos(a)*dy;
  townActor(c,'bicycle',2,xx,yy,54,54,T,'Ring ring! A cyclist in the park.',{bottom:true,flip:Math.cos(a)<0,angle:.04*Math.sin(a)})
 }
 for(const [j,[mx,my]] of D.musicians.entries()){
 townActor(c,'music',3,mx,my,42,60,T,'A little tune at the gazebo!',{bottom:true,angle:.07*Math.sin(T*2.1)});
 if(townVisible(mx,my,68)){
  const touched=townTouches.music,extra=!!touched&&n-touched<2;
  for(let i=0;i<(extra?5:3);i++){
   const f=(T*.4+i*.32)%1;
   c.save();c.globalAlpha=(extra?.9:.62)*Math.sin(Math.PI*f);text(c,['♪','♫','♪'][i%3],mx+22+f*20*Math.sin(i+1),my-44-f*37,12+i%2*4,'#6a9fbc');c.restore()
  }
 }
 }
 for(const [j,[dx,dy,drx,dry]] of D.dogs.entries()){const a=T*.48+j*3;
 townActor(c,'dog',5,dx+Math.sin(a)*drx,dy+Math.cos(a)*dry,42,35,T,'Woof! A little dog in the park.',{bottom:true,flip:Math.cos(a)<0,angle:.065*Math.sin(T*3)});}
 // Fabric banners gently bend at their anchored pole; balloons float over the market.
 for(const [i,[x,y,w]] of D.banners.entries())townActor(c,'banner',4,x,y,w,w*1.25,T,'A shop banner fluttering in the breeze.',{bottom:true,angle:.07*Math.sin(T*1.7+i)});
 for(const [i,[x,y,w]] of D.balloons.entries())townActor(c,'balloon',6,x+3*Math.sin(T*.85+i),y-3*Math.sin(T*1.4+i),w,w*1.15,T,'Colorful market balloons!',{bottom:true,angle:.095*Math.sin(T*1.4+i)});
 // Birds sometimes glide along the uppermost landscaped edge, in front of
 // the background but beneath gameplay. Their path is never a vehicle lane.
 for(let i=0;i<2;i++){
  const f=(T*.028+i*.59)%1,xx=-65+f*(TOWN_LAYOUT.width+130),yy=38+i*27+13*Math.sin(f*8+i);
  if(townVisible(xx,yy,40))townSprite(c,0,xx,yy,28,24,{shadow:false,angle:-.08+.06*Math.sin(T*3+i),scaleY:.8+.2*Math.sin(T*5+i),alpha:Math.min(1,f*12,(1-f)*12)})
 }
 // Theater marquee and carousel bulbs sparkle in staggered patterns.
 for(const [i,[x,y]] of D.marquee.entries()){
  if(!townVisible(x,y,15))continue;const power=.25+.56*Math.pow(Math.max(0,Math.cos(T*2.6-i*.65)),2);townGlow(c,x,y,9,'#ffdd72e8',power);
 }
 for(const [i,[x,y]] of D.carouselLights.entries()){
  if(!townVisible(x,y,18))continue;townGlow(c,x,y,13,'#fff1a8ec',.20+.59*Math.pow(Math.max(0,Math.sin(T*2-i*.65)),2));
 }
 townActors.push({kind:'marquee',x:1672+849,y:270,r:78,msg:'Look at the sparkling theater lights!'});
 townActors.push({kind:'marquee',x:1672+1350,y:637,r:66,msg:'The carousel lights are twinkling!'});
 // In the greenhouse garden, spring butterflies flutter around the flower beds.
 if(nyReady(suburbAtlas)){
  const [sx,sy,sw,sh]=SUBURB_SPRITE_RECTS[1];
  for(const [i,[x,y,rx,ry]] of D.garden.entries()){
   const a=T*.8+i*2.7,xx=x+Math.sin(a)*rx,yy=y+Math.cos(a*1.3)*ry;
   if(!townVisible(xx,yy,30))continue;c.save();c.translate(xx,yy);c.rotate(Math.sin(a)*.19);c.scale(m?.45+.55*Math.abs(Math.sin(T*7+i)):1,1);c.drawImage(suburbAtlas,sx,sy,sw,sh,-13,-12,26,24);c.restore();
   townActors.push({kind:'garden',x:xx,y:yy,r:27,msg:'A butterfly in the community garden!'});
  }
 }
 // The discovery objects glimmer subtly; tap them without stopping the bus.
 for(const [i,d] of TOWN_LAYOUT.treasures.entries()){
  if(townFound.has(i))continue;townSprite(c,d.sprite,d.at[0],d.at[1],37,37,{angle:.075*Math.sin(T*.9+i)});if(m){c.save();c.globalAlpha=.64+.27*Math.sin(T*2+i);farmStar(c,d.at[0]+14,d.at[1]-12,5,'#fff1a5');c.restore()}
 }
 townSparkles=townSparkles.filter(s=>n-s.time<1.25);
 for(const sp of townSparkles){const f=Math.max(0,(n-sp.time)/1.25);for(let i=0;i<7;i++){const a=i*Math.PI*2/7,r=8+(m?f:0)*31;c.save();c.globalAlpha=1-f;farmStar(c,sp.at[0]+Math.cos(a)*r,sp.at[1]+Math.sin(a)*r,6*(1-f)+1,sp.color);c.restore()}}
 if(townPrefs.time==='morning'){
  const g=c.createLinearGradient(0,0,TOWN_LAYOUT.width,TOWN_LAYOUT.height);g.addColorStop(0,'#ffce7040');g.addColorStop(1,'#ffebbf13');c.fillStyle=g;c.fillRect(0,0,TOWN_LAYOUT.width,TOWN_LAYOUT.height)
 }else if(townPrefs.time==='evening'){
  c.fillStyle='#2839696b';c.fillRect(0,0,TOWN_LAYOUT.width,TOWN_LAYOUT.height);
  for(const [i,[x,y,r]] of D.lights.entries())townGlow(c,x,y,r*1.7,'#ffdd84eb',.73+.07*Math.sin(T*1.7+i));
  townGlow(c,fx,fy,59,'#a5eeffb8',.46);
 }
 c.restore();
}
