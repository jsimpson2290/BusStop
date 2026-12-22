"use strict";
// Second living-world pilot. One painted board, one traced road graph, and
// a separate set of local preferences and progress from Country Roads.
const CITY_LEVEL=LEVELS.find(l=>l.theme==='manhattan');
const CITY_SCALE=2508/CITY_LAYOUT.width;
Object.assign(CITY_LEVEL,{note:'Explore lively streets, Central Park and the harbor',w:CITY_LAYOUT.width*CITY_SCALE,h:CITY_LAYOUT.height*CITY_SCALE,x:[],y:[],roadWidth:CITY_LAYOUT.roadWidth*CITY_SCALE,spawnDir:CITY_LAYOUT.spawnDir||'E',kids:CITY_LAYOUT.stops.map((_,i)=>[i,0]),kidOffsets:CITY_LAYOUT.stops.map(([,x,y])=>[x*CITY_SCALE,y*CITY_SCALE])});
delete CITY_LEVEL.ring;
const isCityPilot=()=>config.theme==='manhattan';
const cityAtlas=document.getElementById('cityLifeAtlas');
function configureCityGraph(){
 const ids=Object.fromEntries(Object.keys(CITY_LAYOUT.points).map((k,i)=>[k,i]));
 nodes=Object.values(CITY_LAYOUT.points).map(([x,y])=>({x:x*CITY_SCALE,y:y*CITY_SCALE,adj:{}}));edges=[];edgeGeometries=new Map();school=ids[CITY_LAYOUT.school];config.spawnNode=ids[CITY_LAYOUT.spawn];
 for(const [start,d,end,via=[]] of CITY_LAYOUT.roads){
  const u=ids[start],v=ids[end];if(u==null||v==null||nodes[u].adj[d]!=null||nodes[v].adj[opp[d]]!=null)throw Error('City street conflict: '+start+' '+end);
  nodes[u].adj[d]=v;nodes[v].adj[opp[d]]=u;edges.push([u,v,d]);
  const raw=[CITY_LAYOUT.points[start],...via,CITY_LAYOUT.points[end]].map(([x,y])=>({x:x*CITY_SCALE,y:y*CITY_SCALE})),points=[];let length=0;
  function add(x,y){const p=points.at(-1);if(p)length+=Math.hypot(x-p.x,y-p.y);points.push({x,y,distance:length})}
  add(raw[0].x,raw[0].y);
  for(let i=0;i<raw.length-1;i++){const p0=raw[Math.max(i-1,0)],p1=raw[i],p2=raw[i+1],p3=raw[Math.min(i+2,raw.length-1)],n=Math.max(4,Math.ceil(Math.hypot(p2.x-p1.x,p2.y-p1.y)/7));for(let j=1;j<=n;j++){const t=j/n,t2=t*t,t3=t2*t,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);add(f('x'),f('y'))}}
  edgeGeometries.set(edgeKey(u,v),{u,v,d,points,length});
 }
 stops=CITY_LAYOUT.stops.map(([key],i)=>({node:ids[key],name:CITY_LEVEL.names[i],color:KID_COLORS[i]}));
}
function drawCityLand(){
 a.fillStyle='#b4cc83';a.fillRect(0,0,W,H);
 if(nyReady(nyScene)){a.imageSmoothingQuality='high';a.drawImage(nyScene,0,0,W,H);return}
 for(const [u,v] of edges){const ps=edgePath(u,v).map(q=>[q.x,q.y]);line(a,ps,'#e7d1aa',R+18);line(a,ps,'#61636b',R);a.save();a.setLineDash([17,18]);line(a,ps,'#f5e6ba',3);a.restore()}
 const q=nodes[school];building(a,q.x,q.y-45,190,75,'#ce845e','#9d513d','school');
}
const CITY_PREF_KEY='paperTownManhattanPrefs1',CITY_FIND_KEY='paperTownManhattanFinds1';
const cityPrefs=Object.assign({time:'day',bus:'yellow',music:70,ambient:55,effects:80,motion:true},farmRead(CITY_PREF_KEY,{}));
if(!['morning','day','evening'].includes(cityPrefs.time))cityPrefs.time='day';
if(!['yellow','red','blue'].includes(cityPrefs.bus))cityPrefs.bus='yellow';
for(const k of ['music','ambient','effects'])cityPrefs[k]=Math.max(0,Math.min(100,Number(cityPrefs[k])||0));
const cityFound=new Set((Array.isArray(farmRead(CITY_FIND_KEY,[]))?farmRead(CITY_FIND_KEY,[]):[]).filter(i=>Number.isInteger(i)&&i>=0&&i<CITY_LAYOUT.treasures.length));
const cityMotion=()=>cityPrefs.motion&&!farmReduced?.matches;
const cityNow=()=>performance.now()/1000;
let cityBoards=[],citySparkles=[],cityTouches={},cityWinAt=0,cityFinishTimer=null,cityLastSave=0,cityLastAmbient=0,cityNoise=null,cityNoiseGain=null,cityHeading=null,cityBounds=null;
for(const [id,key] of [['cityTime','time'],['cityBusStyle','bus'],['cityMusic','music'],['cityAmbient','ambient'],['cityEffects','effects'],['cityMotion','motion']]){
 const el=document.getElementById(id);if(el.type==='checkbox')el.checked=cityPrefs[key];else el.value=cityPrefs[key];
 el.addEventListener('input',()=>{cityPrefs[key]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;farmWrite(CITY_PREF_KEY,cityPrefs);if(typeof config!=='undefined')farmApplyMusic()});
}
function cityMusicLevel(){return .5*cityPrefs.music/100}
function cityStopNoise(){if(cityNoiseGain&&audio)try{cityNoiseGain.gain.setTargetAtTime(0,audio.currentTime,.13)}catch(_){}}
function cityNoiseBed(){
 if(!audio||audio.state!=='running'||muted||bookOpen||document.hidden||!cityPrefs.ambient){cityStopNoise();return}
 try{if(!cityNoise){const n=audio.sampleRate*3,buf=audio.createBuffer(1,n,audio.sampleRate),data=buf.getChannelData(0);let smooth=0;for(let i=0;i<n;i++){smooth=.965*smooth+(Math.random()*2-1)*.035;data[i]=smooth}const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=410;cityNoise=audio.createBufferSource();cityNoise.buffer=buf;cityNoise.loop=true;cityNoiseGain=audio.createGain();cityNoiseGain.gain.value=0;cityNoise.connect(f).connect(cityNoiseGain).connect(audio.destination);cityNoise.start()}cityNoiseGain.gain.setTargetAtTime(.15*cityPrefs.ambient/100,audio.currentTime,.25)}catch(_){}
}
function citySound(kind,ambient=false){
 const v=(ambient?cityPrefs.ambient*.00025:cityPrefs.effects*.0006);
 if(kind==='ferry')farmTone([[0,196,156,.5],[.12,294,220,.45,.32]],v,'triangle');
 else if(kind==='taxi')farmTone([[0,410,400,.13],[.22,450,440,.14]],v*.75,'triangle');
 else if(kind==='bike')farmTone([[0,1046,1046,.19],[.17,1318,1318,.18]],v*.78);
 else if(kind==='pigeon'||kind==='dog')farmTone(kind==='pigeon'?[[0,540,400,.18],[.18,450,340,.22]]:[[0,225,170,.15],[.23,245,160,.2]],v,'triangle');
 else if(kind==='music')farmTone([[0,440,440,.21],[.2,554,554,.2],[.38,659,659,.4]],v,'triangle');
 else farmTone([[0,659,659,.18],[.15,784,784,.18],[.3,988,988,.26]],v);
}
function cityTripKey(free=freeDrive){return 'paperTownManhattanTrip1-'+(free?'explore':'school')}
function cityHasSave(free=false){const s=farmRead(cityTripKey(free),null);return !!s&&s.version===1&&Number.isInteger(s.node)}
function citySaveTrip(){
 if(!state||state.done||!isCityPilot()||!state.cityStarted)return;
 farmWrite(cityTripKey(),{version:1,node:state.node,from:state.from,to:state.to,t:state.t,dir:state.dir,got:[...state.got]});cityLastSave=cityNow();
}
function cityClearTrip(){try{localStorage.removeItem(cityTripKey())}catch(_){}}
function cityRestoreTrip(){
 const s=farmRead(cityTripKey(),null);if(!s||s.version!==1||!Number.isInteger(s.node)||!nodes[s.node]||!['N','S','E','W'].includes(s.dir)||!Array.isArray(s.got))return;
 state.node=s.node;state.dir=s.dir;state.got=new Set(s.got.filter(i=>Number.isInteger(i)&&i>=0&&i<stops.length));
 if(Number.isInteger(s.from)&&Number.isInteger(s.to)&&nodes[s.from]?.adj[s.dir]===s.to&&Number.isFinite(s.t)&&s.t>=0&&s.t<=1){state.from=s.from;state.to=s.to;state.t=s.t}
 state.cityStarted=true;cityHeading=null;updateObjective();const p=position();cam.x=p.x;cam.y=p.y;
}
function cityCancelFinish(){if(cityFinishTimer!=null){clearTimeout(cityFinishTimer);cityFinishTimer=null}}
function cityResetTransient(){cityCancelFinish();cityBoards=[];citySparkles=[];cityTouches={};cityWinAt=0;cityHeading=null;cityLastSave=0;cityLastAmbient=cityNow()+3;}
function cityBoard(i){state.cityStarted=true;cityBoards.push({i,time:cityNow(),p:{...nodes[stops[i].node]}});citySaveTrip()}
function cityFinish(){
 cityWinAt=cityNow();farmCloseJournal();setMapOpen(false);completeLevel();chime(true);
 cityFinishTimer=setTimeout(()=>{if(isCityPilot()&&state.done&&!bookOpen){modal.classList.add('show');document.getElementById('winHome').focus()}cityFinishTimer=null},cityMotion()?3200:200);
}
function cityTick(t){
 if(bookOpen||state.done||document.hidden){cityStopNoise();return}
 if(state.from!=null||state.got.size)state.cityStarted=true;
 if(state.cityStarted&&t-cityLastSave>1.3)citySaveTrip();
 cityNoiseBed();if(!muted&&cityPrefs.ambient&&t>cityLastAmbient){const kinds=['ferry','pigeon','bike','taxi','music'];citySound(kinds[Math.floor(Math.random()*kinds.length)],true);cityLastAmbient=t+9+Math.random()*10}
}
function cityRefreshUI(){
 farmTools.hidden=false;
 document.getElementById('discoveryIcon').textContent='🗽';
 farmDiscoveryCount.textContent=cityFound.size+'/'+CITY_LAYOUT.treasures.length;
 farmBookButton.setAttribute('aria-label','Open city discovery book, '+cityFound.size+' of '+CITY_LAYOUT.treasures.length+' treasures');
 farmJournal.setAttribute('aria-label','City discovery book');farmJournal.querySelector('h3').textContent='Big Apple treasures';
 farmDiscoveryList.replaceChildren();
 for(const [i,d] of CITY_LAYOUT.treasures.entries()){
  const li=document.createElement('li'),symbol=document.createElement('span'),label=document.createElement('span'),sub=document.createElement('small');
  if(nyReady(cityAtlas)){const ic=document.createElement('canvas');ic.width=46;ic.height=46;ic.style.width='37px';ic.style.height='37px';ic.setAttribute('aria-hidden','true');const c=ic.getContext('2d');citySprite(c,d.sprite,23,23,41,41,{shadow:false,always:true});symbol.appendChild(ic)}else symbol.textContent=d.icon;
  label.textContent=d.name;sub.textContent=cityFound.has(i)?'Discovered!':d.clue;label.append(sub);li.classList.toggle('found',cityFound.has(i));li.append(symbol,label);farmDiscoveryList.append(li);
 }
}
function cityTap(sx,sy){
 if(bookOpen||state.done)return;const o=cameraOffset(),x=(o.left+sx/zoom)/CITY_SCALE,y=(o.top+sy/zoom)/CITY_SCALE,dist=p=>Math.hypot(p[0]-x,p[1]-y);
 const found=CITY_LAYOUT.treasures.findIndex((d,i)=>!cityFound.has(i)&&dist(d.at)<40/Math.min(1,zoom));
 if(found>=0){cityFound.add(found);farmWrite(CITY_FIND_KEY,[...cityFound]);cityRefreshUI();citySparkles.push({at:CITY_LAYOUT.treasures[found].at,time:cityNow(),color:'#fbdb6a'});citySound('treasure');notify('Found: '+CITY_LAYOUT.treasures[found].name+'!');return}
 const hit=cityActors.filter(d=>dist([d.x,d.y])<d.r).sort((a,b)=>dist([a.x,a.y])-dist([b.x,b.y]))[0];
 if(hit){cityTouches[hit.kind]=cityNow();citySparkles.push({at:[hit.x,hit.y],time:cityNow(),color:'#fff0b5'});citySound(hit.kind);notify(hit.msg)}
}
function cityVisible(x,y,r=100){return !cityBounds||x+r>cityBounds.left&&x-r<cityBounds.right&&y+r>cityBounds.top&&y-r<cityBounds.bottom}
function citySprite(c,i,x,y,w,h,{flip=false,angle=0,alpha=1,scaleX=1,scaleY=1,bottom=false,shadow=true,always=false}={}){
 if(!nyReady(cityAtlas)||!CITY_SPRITE_RECTS[i]||(!always&&!cityVisible(x,y,Math.max(w,h))))return false;
 const [sx,sy,sw,sh]=CITY_SPRITE_RECTS[i],k=Math.min(w/sw,h/sh),dw=sw*k,dh=sh*k;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(flip?-scaleX:scaleX,scaleY);c.globalAlpha*=alpha;
 if(shadow){c.shadowColor='#58493644';c.shadowBlur=1.7;c.shadowOffsetY=2}
 c.drawImage(cityAtlas,sx,sy,sw,sh,-dw/2,bottom?-dh:-dh/2,dw,dh);c.restore();return true;
}
let cityActors=[];
function cityActor(c,kind,index,x,y,w,h,t,msg,options={}){
 const touched=cityTouches[kind],pulse=cityMotion()&&touched?Math.max(0,1-(cityNow()-touched)/.8):0;citySprite(c,index,x,y,w,h,{...options,scaleY:(options.scaleY??1)*(1+pulse*.07*Math.sin(pulse*Math.PI*2))});
 cityActors.push({kind,x,y,r:Math.max(w,h)*.72+12,msg});
}
function cityRipple(c,x,y,t,r=15){for(let i=0;i<3;i++){const f=(t*.48+i/3)%1;c.save();c.globalAlpha=.44*(1-f);ellipse(c,x,y,r+f*20,3+f*7,null,'#dff8ff',1.3);c.restore()}}
function drawCityAtmosphere(c,t){
 const v=cameraOffset(),m=cityMotion(),T=m?t:0,n=cityNow(),D=CITY_LAYOUT.decor;cityBounds={left:v.left/CITY_SCALE,right:(v.left+vw/zoom)/CITY_SCALE,top:v.top/CITY_SCALE,bottom:(v.top+vh/zoom)/CITY_SCALE};cityActors=[];
 c.save();c.scale(CITY_SCALE,CITY_SCALE);
 // Ferry drifts on a safe water-only path, with animated wake and flags.
 for(const f of D.ferries||[]){const [x0,y0,dx,dy]=f,a=T*.23,fx=x0+Math.sin(a)*dx,fy=y0+Math.sin(a)*dy+Math.sin(T*1.6)*1.5;const flip=Math.cos(a)<0;
  cityRipple(c,fx+(flip?33:-33),fy+9,T,10);cityActor(c,'ferry',1,fx,fy,82,51,T,'Toot toot! The harbor ferry.',{flip,angle:Math.sin(T*1.3)*.025})}
 // Pigeons hop and flap near park benches, not in the traffic lane.
 for(const [i,[x,y]] of (D.pigeons||[]).entries()){let xx=x+Math.sin(T*.58+i*2)*12,yy=y-Math.abs(Math.sin(T*2.2+i))*3;cityActor(c,'pigeon',2,xx,yy,27,30,T,'Coo coo! A city pigeon.',{flip:Math.cos(T*.58+i*2)<0,bottom:true,scaleY:1+.025*Math.sin(T*3+i)})}
 for(const [x,y,dx,dy] of D.bikes||[]){const a=T*.37,xx=x+Math.sin(a)*dx,yy=y+Math.sin(a)*dy;cityActor(c,'bike',3,xx,yy,43,49,T,'Ring ring! A bicycle.',{flip:Math.cos(a)<0,bottom:true,angle:Math.sin(T*3)*.03})}
 for(const [x,y] of D.dogs||[]){const a=T*.4;cityActor(c,'dog',4,x+Math.sin(a)*13,y+Math.sin(a*2)*2,35,28,T,'Woof! A friendly city dog.',{flip:Math.cos(a)<0,bottom:true})}
 // A street vendor, traffic signals and flags are interactive details.
 for(const [x,y] of D.vendors||[])cityActor(c,'music',5,x,y,49,61,T,'A little street-side tune!',{bottom:true});
 for(const [i,[x,y]] of (D.signals||[]).entries()){
  cityActor(c,'taxi',6,x,y,22,52,T,'Beep beep! City traffic.',{bottom:true});
  const f=Math.floor((T+i*2)/4)%3,cy=y-35+f*7;ellipse(c,x,cy,2.9,2.9,['#ff776a','#ffd768','#8ff194'][f],null);
 }
 for(const [x,y] of D.flags||[])cityActor(c,'music',7,x,y,34,53,T,'Wave hello to Manhattan!',{bottom:true,angle:Math.sin(T*2)*.055});
 // A taxi rolls briefly along a dedicated curbside segment, yielding visually
 // to the controlled school bus; no additional physics or collision hazards.
 for(const [x,y,dx,dy] of D.taxis||[]){const f=T*.22,tx=x+Math.sin(f)*dx,ty=y+Math.sin(f)*dy,p=position(),dist=Math.hypot(p.x/CITY_SCALE-tx,p.y/CITY_SCALE-ty),alpha=clamp((dist-65)/62,0,1);
  if(alpha>.03)cityActor(c,'taxi',0,tx,ty,61,36,T,'Beep beep! A yellow taxi.',{flip:Math.cos(f)<0,alpha,angle:Math.atan2(dy,dx||.01)})}
 for(const [x,y] of D.waterRipples||[])cityRipple(c,x,y,T,14);
 // Times Square billboards shimmer subtly, not strobe; in evening, true
 // colored glows around existing painted windows and street lamps.
 for(const [x,y,w,h,color] of D.billboards||[]){const f=.08+.075*Math.sin(T*1.2+x*.04);c.save();c.globalAlpha=f;c.fillStyle=color;c.fillRect(x-w/2,y-h/2,w,h);c.restore()}
 if(m)for(let i=0;i<3;i++){const x=((T*31+i*CITY_LAYOUT.width/3)%(CITY_LAYOUT.width+100))-50,y=45+i*35+Math.sin(T*.53+i)*13;if(!cityVisible(x,y,30))continue;const f=Math.sin(T*3.8+i);c.save();c.globalAlpha=.42;c.strokeStyle='#545165';c.lineWidth=2.1;c.lineCap='round';c.beginPath();c.moveTo(x-8,y-3-f*3);c.quadraticCurveTo(x-4,y-1,x,y+2);c.quadraticCurveTo(x+4,y-1,x+8,y-3-f*3);c.stroke();c.restore()}
 for(const [i,d] of CITY_LAYOUT.treasures.entries()){if(cityFound.has(i))continue;citySprite(c,d.sprite,d.at[0],d.at[1],35,35,{angle:Math.sin(T*.9+i)*.07});if(m){c.save();c.globalAlpha=.6+.25*Math.sin(T*2+i);farmStar(c,d.at[0]+15,d.at[1]-13,5);c.restore()}}
 citySparkles=citySparkles.filter(s=>n-s.time<1.25);for(const sp of citySparkles){const f=Math.max(0,(n-sp.time)/1.25);for(let i=0;i<7;i++){const a=i*Math.PI*2/7,r=8+f*31;c.save();c.globalAlpha=1-f;farmStar(c,sp.at[0]+Math.cos(a)*r,sp.at[1]+Math.sin(a)*r,6*(1-f)+1,sp.color);c.restore()}}
 if(cityPrefs.time==='morning'){const g=c.createLinearGradient(0,0,CITY_LAYOUT.width,CITY_LAYOUT.height);g.addColorStop(0,'#ffd87a48');g.addColorStop(1,'#fff4ad10');c.fillStyle=g;c.fillRect(0,0,CITY_LAYOUT.width,CITY_LAYOUT.height)}
 else if(cityPrefs.time==='evening'){
  c.fillStyle='#263f775a';c.fillRect(0,0,CITY_LAYOUT.width,CITY_LAYOUT.height);
  for(const [x,y,r] of D.lights||[]){if(!cityVisible(x,y,r*2))continue;const g=c.createRadialGradient(x,y,1,x,y,r*2);g.addColorStop(0,'#ffe5a6d2');g.addColorStop(1,'#ffd58900');c.fillStyle=g;c.fillRect(x-r*2,y-r*2,r*4,r*4)}
  for(const [x,y,w,h,color] of D.billboards||[]){c.save();c.globalAlpha=.22;c.shadowBlur=12;c.shadowColor=color;c.fillStyle=color;c.fillRect(x-w/2,y-h/2,w,h);c.restore()}
 }
 c.restore();
}
function cityDrawBus(c,p,t){
 if(drawStandardBlenderBus(c,p,t,{motion:cityMotion(),heading:cityHeading,color:cityPrefs.bus,altFilter:'hue-rotate(160deg) saturate(.88)'})){cityHeading=p.angle??cityHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];return;}
 const moving=state.from!=null&&active,heading=p.angle??cityHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];
 cityHeading=heading;const vertical=Math.abs(Math.sin(heading))>.72,dir=vertical?(Math.sin(heading)>0?'S':'N'):(Math.cos(heading)>0?'E':'W'),type=dir==='N'?'north':dir==='S'?'south':'east';
 const bob=cityMotion()&&moving?Math.sin(t*13)*1.5:0,rot=vertical?heading-(dir==='N'?-Math.PI/2:Math.PI/2):heading-(dir==='W'?Math.PI:0);
 c.save();c.translate(p.x,p.y+bob);c.rotate(rot);
 if(cityPrefs.bus!=='yellow')c.filter=cityPrefs.bus==='red'?'hue-rotate(315deg) saturate(1.12)':'hue-rotate(160deg) saturate(.88)';
 const ok=nyPiece(c,type,0,0,vertical?51:110,vertical?98:65,dir==='W');c.filter='none';
 if(!ok){rr(c,-32,-16,64,32,7,'#eeb750','#80592f',2.5);rr(c,16,-12,11,24,3,'#5d9da9','#547077',1)}
 if(!vertical){const riders=[...state.got].filter(i=>!cityMotion()||!cityBoards.some(b=>b.i===i)).slice(-3);for(let k=0;k<riders.length;k++){const x=(dir==='W'?1:-1)*(35-k*17);drawPassengerHead(c,stops[riders[k]],riders[k],x,-10,13,14,dir==='W')}}
 if(cityBoards.some(b=>cityNow()-b.time<.85)&&!vertical){const x=dir==='W'?-32:32;rr(c,x-6,-13,12,25,3,'#9b7132','#604c35',1.5);rr(c,x-3,-10,7,19,2,'#504c39',null)}
 c.restore()
}
function drawCityWorld(c,p,t){
 const n=cityNow(),T=cityMotion()?t:0,dest=nodes[school];
 marker(c,dest.x,dest.y,'school',state.target===school,T);
 if(!freeDrive)for(let i=0;i<stops.length;i++){
  if(state.got.has(i))continue;const s=stops[i],q=nodes[s.node],off=config.kidOffsets[i],near=Math.hypot(p.x-q.x,p.y-q.y)<185;
  marker(c,q.x,q.y,'kid',state.target===s.node,T);artChild(c,q,s,i,T+(near?T*.5:0));
  if(near&&cityMotion()){const x=q.x+off[0],y=q.y+off[1]-53,sign=off[0]>0?-1:1,wave=Math.sin(T*7+i)*.5;line(c,[[x+sign*13,y],[x+sign*24,y-10],[x+sign*(26+wave*4),y-17]],'#edc4a1',5);ellipse(c,x+sign*(26+wave*4),y-17,3.8,4.4,'#edc4a1','#977353',.9)}
 }
 cityBoards=cityBoards.filter(b=>n-b.time<.85);
 for(const b of cityBoards){if(!cityMotion())continue;const f=clamp((n-b.time)/.85,0,1),[dx,dy]=config.kidOffsets[b.i],x=(b.p.x+dx)*(1-f)+p.x*f,y=(b.p.y+dy)*(1-f)+p.y*f-Math.sin(f*Math.PI)*8;c.save();c.globalAlpha=1-f*.55;drawPassengerFigure(c,stops[b.i],b.i,x,y,1-f*.5,dx<0);c.restore()}
 cityDrawBus(c,p,T);
 if(state.done&&cityWinAt&&cityMotion()){const f=Math.max(0,n-cityWinAt),door=CITY_LAYOUT.door.map(x=>x*CITY_SCALE);
  if(f<3.4){for(let i=0;i<stops.length;i++){const q=clamp((f-i*.12-.1)/1.25,0,1);if(q<=0||q>=1)continue;drawPassengerFigure(c,stops[i],i,p.x+(door[0]-p.x)*q+(i%2?12:-12),p.y+(door[1]-p.y)*q,.75)}
   for(let i=0;i<36;i++){const dx=Math.sin(i*12.93)*150,dy=Math.cos(i*2.51)*85,x=p.x+dx*Math.min(1,f),y=p.y-120+dy*f+24*f*f;c.save();c.globalAlpha=Math.max(0,1-f/3.4);c.translate(x,y);c.rotate(f*3+i);rr(c,-4,-3,8,6,1,['#f7d36b','#dc916c','#7fa483','#92bfd0'][i%4],null);c.restore()}
  }
 }
 updateAtlantisButtons();
}
