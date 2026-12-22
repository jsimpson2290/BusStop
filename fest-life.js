"use strict";
// Holiday Land: illustrated holiday districts, connected cobblestone loops and seasonal ambience.
const FEST_LEVEL=LEVELS.find(l=>l.theme==='holiday');
const FEST_SCALE=2508/FEST_LAYOUT.width;
Object.assign(FEST_LEVEL,{note:'Seven celebrations, magical gardens and winding cobblestone lanes',w:FEST_LAYOUT.width*FEST_SCALE,h:FEST_LAYOUT.height*FEST_SCALE,x:[],y:[],roadWidth:FEST_LAYOUT.roadWidth*FEST_SCALE,stamp:FEST_LAYOUT.stamp,spawnDir:FEST_LAYOUT.spawnDir||'E',kids:FEST_LAYOUT.stops.map((_,i)=>[i,0]),kidOffsets:FEST_LAYOUT.stops.map(([,x,y])=>[x*FEST_SCALE,y*FEST_SCALE])});
delete FEST_LEVEL.ring;
const isFestPilot=()=>config.theme==='holiday';
const festAtlas=document.getElementById('festLifeAtlas'),festScene=document.getElementById('art-holiday');
function configureFestGraph(){
 const ids=Object.fromEntries(Object.keys(FEST_LAYOUT.points).map((k,i)=>[k,i]));
 nodes=Object.values(FEST_LAYOUT.points).map(([x,y])=>({x:x*FEST_SCALE,y:y*FEST_SCALE,adj:{}}));edges=[];edgeGeometries=new Map();school=ids[FEST_LAYOUT.school];config.spawnNode=ids[FEST_LAYOUT.spawn];
 for(const [start,d,end,via=[]] of FEST_LAYOUT.roads){
  const u=ids[start],v=ids[end];if(u==null||v==null||nodes[u].adj[d]!=null||nodes[v].adj[opp[d]]!=null)throw Error('Holiday street conflict: '+start+' '+end);
  nodes[u].adj[d]=v;nodes[v].adj[opp[d]]=u;edges.push([u,v,d]);
  const raw=[FEST_LAYOUT.points[start],...via,FEST_LAYOUT.points[end]].map(([x,y])=>({x:x*FEST_SCALE,y:y*FEST_SCALE})),points=[];let length=0;
  function add(x,y){const p=points.at(-1);if(p)length+=Math.hypot(x-p.x,y-p.y);points.push({x,y,distance:length})}
  add(raw[0].x,raw[0].y);
  for(let i=0;i<raw.length-1;i++){const p0=raw[Math.max(i-1,0)],p1=raw[i],p2=raw[i+1],p3=raw[Math.min(i+2,raw.length-1)],n=Math.max(4,Math.ceil(Math.hypot(p2.x-p1.x,p2.y-p1.y)/7));for(let j=1;j<=n;j++){const t=j/n,t2=t*t,t3=t2*t,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);add(f('x'),f('y'))}}
  edgeGeometries.set(edgeKey(u,v),{u,v,d,points,length});
 }
 stops=FEST_LAYOUT.stops.map(([key],i)=>({node:ids[key],...FEST_LEVEL.passengers[i]}));
}
function drawFestLand(){
 a.fillStyle='#b4cc83';a.fillRect(0,0,W,H);
 if(nyReady(festScene)){a.imageSmoothingQuality='high';a.drawImage(festScene,0,0,W,H);return}
 for(const [u,v] of edges){const ps=edgePath(u,v).map(q=>[q.x,q.y]);line(a,ps,'#9e8052',R+18);line(a,ps,'#c9ab75',R);line(a,ps,'#dcbf88',R*.66)}
 const q=nodes[school];building(a,q.x,q.y-45,190,75,'#ce845e','#9d513d','school');
}
const FEST_PREF_KEY='paperTownHolidayPrefs1',FEST_FIND_KEY='paperTownHolidayFinds1';
const festPrefs=Object.assign({time:'day',bus:'yellow',music:70,ambient:60,effects:80,motion:true},farmRead(FEST_PREF_KEY,{}));
if(!['morning','day','evening'].includes(festPrefs.time))festPrefs.time='day';
if(!['yellow','red','green'].includes(festPrefs.bus))festPrefs.bus='yellow';
for(const k of ['music','ambient','effects'])festPrefs[k]=Math.max(0,Math.min(100,Number(festPrefs[k])||0));
const festFound=new Set((Array.isArray(farmRead(FEST_FIND_KEY,[]))?farmRead(FEST_FIND_KEY,[]):[]).filter(i=>Number.isInteger(i)&&i>=0&&i<FEST_LAYOUT.treasures.length));
const festMotion=()=>festPrefs.motion&&!farmReduced?.matches;
const festNow=()=>performance.now()/1000;
let festBoards=[],festSparkles=[],festTouches={},festWinAt=0,festFinishTimer=null,festLastSave=0,festLastAmbient=0,festNoise=null,festNoiseGain=null,festHeading=null,festBounds=null;
for(const [id,key] of [['festTime','time'],['festBusStyle','bus'],['festMusic','music'],['festAmbient','ambient'],['festEffects','effects'],['festMotion','motion']]){
 const el=document.getElementById(id);if(el.type==='checkbox')el.checked=festPrefs[key];else el.value=festPrefs[key];
 el.addEventListener('input',()=>{festPrefs[key]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;farmWrite(FEST_PREF_KEY,festPrefs);if(typeof config!=='undefined')farmApplyMusic()});
}
function festMusicLevel(){return .5*festPrefs.music/100}
function festStopNoise(){if(festNoiseGain&&audio)try{festNoiseGain.gain.setTargetAtTime(0,audio.currentTime,.13)}catch(_){}}
function festNoiseBed(){
 if(!audio||audio.state!=='running'||muted||bookOpen||document.hidden||!festPrefs.ambient){festStopNoise();return}
 try{if(!festNoise){const n=audio.sampleRate*3,buf=audio.createBuffer(1,n,audio.sampleRate),data=buf.getChannelData(0);let smooth=0;for(let i=0;i<n;i++){smooth=.965*smooth+(Math.random()*2-1)*.035;data[i]=smooth}const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=690;festNoise=audio.createBufferSource();festNoise.buffer=buf;festNoise.loop=true;festNoiseGain=audio.createGain();festNoiseGain.gain.value=0;festNoise.connect(f).connect(festNoiseGain).connect(audio.destination);festNoise.start()}festNoiseGain.gain.setTargetAtTime(.22*festPrefs.ambient/100,audio.currentTime,.25)}catch(_){}
}
function festSound(kind,ambient=false){
 const v=ambient?festPrefs.ambient*.00019:festPrefs.effects*.00055;
 const phrases={
  bell:[[0,784,784,.24],[.13,1047,1047,.36],[.29,1319,1319,.28]],
  egg:[[0,523,659,.17],[.18,784,988,.23]],
  star:[[0,1047,1175,.18],[.10,1319,1568,.22],[.23,1760,1760,.32]],
  gold:[[0,659,659,.15],[.11,880,880,.18],[.22,1109,1109,.24]],
  pumpkin:[[0,392,440,.18],[.17,523,392,.24]],
  balloon:[[0,550,750,.25],[.21,740,880,.27]],
  pinwheel:[[0,740,540,.20],[.21,900,650,.30]],
  ice:[[0,1047,1047,.23],[.16,1397,1397,.30]],
  harvest:[[0,330,392,.18],[.19,440,523,.30]]
 };
 farmTone(phrases[kind]||phrases.bell,v,kind==='pumpkin'?'triangle':'sine');
}
function festTripKey(free=freeDrive){return 'paperTownHolidayTrip1-'+(free?'explore':'school')}
function festHasSave(free=false){const s=farmRead(festTripKey(free),null);return !!s&&s.version===1&&Number.isInteger(s.node)}
function festSaveTrip(){
 if(!state||state.done||!isFestPilot()||!state.festStarted)return;
 farmWrite(festTripKey(),{version:1,node:state.node,from:state.from,to:state.to,t:state.t,dir:state.dir,got:[...state.got]});festLastSave=festNow();
}
function festClearTrip(){try{localStorage.removeItem(festTripKey())}catch(_){}}
function festRestoreTrip(){
 const s=farmRead(festTripKey(),null);if(!s||s.version!==1||!Number.isInteger(s.node)||!nodes[s.node]||!['N','S','E','W'].includes(s.dir)||!Array.isArray(s.got))return;
 state.node=s.node;state.dir=s.dir;state.got=new Set(s.got.filter(i=>Number.isInteger(i)&&i>=0&&i<stops.length));
 if(Number.isInteger(s.from)&&Number.isInteger(s.to)&&nodes[s.from]?.adj[s.dir]===s.to&&Number.isFinite(s.t)&&s.t>=0&&s.t<=1){state.from=s.from;state.to=s.to;state.t=s.t}
 state.festStarted=true;festHeading=null;updateObjective();const p=position();cam.x=p.x;cam.y=p.y;
}
function festCancelFinish(){if(festFinishTimer!=null){clearTimeout(festFinishTimer);festFinishTimer=null}}
function festResetTransient(){festCancelFinish();festBoards=[];festSparkles=[];festTouches={};festWinAt=0;festHeading=null;festLastSave=0;festLastAmbient=festNow()+3;}
function festBoard(i){state.festStarted=true;festBoards.push({i,time:festNow(),p:{...nodes[stops[i].node]}});festSaveTrip()}
function festFinish(){
 festWinAt=festNow();farmCloseJournal();setMapOpen(false);completeLevel();chime(true);
 festFinishTimer=setTimeout(()=>{if(isFestPilot()&&state.done&&!bookOpen){modal.classList.add('show');document.getElementById('winHome').focus()}festFinishTimer=null},festMotion()?3200:200);
}
function festTick(t){
 if(bookOpen||state.done||document.hidden){festStopNoise();return}
 if(state.from!=null||state.got.size)state.festStarted=true;
 if(state.festStarted&&t-festLastSave>1.3)festSaveTrip();
 festNoiseBed();if(!muted&&festPrefs.ambient&&t>festLastAmbient){const kinds=['bell','star','ice','pinwheel','harvest'];festSound(kinds[Math.floor(Math.random()*kinds.length)],true);festLastAmbient=t+11+Math.random()*13}
}
function festRefreshUI(){
 farmTools.hidden=false;
 document.getElementById('discoveryIcon').textContent='🎁';
 farmDiscoveryCount.textContent=festFound.size+'/'+FEST_LAYOUT.treasures.length;
 farmBookButton.setAttribute('aria-label','Open holiday discovery book, '+festFound.size+' of '+FEST_LAYOUT.treasures.length+' treasures');
 farmJournal.setAttribute('aria-label','Holiday discovery book');farmJournal.querySelector('h3').textContent='Holiday treasures';
 farmDiscoveryList.replaceChildren();
 for(const [i,d] of FEST_LAYOUT.treasures.entries()){
  const li=document.createElement('li'),symbol=document.createElement('span'),label=document.createElement('span'),sub=document.createElement('small');
  if(nyReady(festAtlas)){const ic=document.createElement('canvas');ic.width=46;ic.height=46;ic.style.width='37px';ic.style.height='37px';ic.setAttribute('aria-hidden','true');const c=ic.getContext('2d');festSprite(c,d.sprite,23,23,41,41,{shadow:false,always:true});symbol.appendChild(ic)}else symbol.textContent=d.icon;
  label.textContent=d.name;sub.textContent=festFound.has(i)?'Discovered!':d.clue;label.append(sub);li.classList.toggle('found',festFound.has(i));li.append(symbol,label);farmDiscoveryList.append(li);
 }
}
function festTap(sx,sy){
 if(bookOpen||state.done)return;const o=cameraOffset(),x=(o.left+sx/zoom)/FEST_SCALE,y=(o.top+sy/zoom)/FEST_SCALE,dist=p=>Math.hypot(p[0]-x,p[1]-y);
 const found=FEST_LAYOUT.treasures.findIndex((d,i)=>!festFound.has(i)&&dist(d.at)<40/Math.min(1,zoom));
 if(found>=0){festFound.add(found);farmWrite(FEST_FIND_KEY,[...festFound]);festRefreshUI();festSparkles.push({at:FEST_LAYOUT.treasures[found].at,time:festNow(),color:'#fbdb6a'});festSound('treasure');notify('Found: '+FEST_LAYOUT.treasures[found].name+'!');return}
 const hit=festActors.filter(d=>dist([d.x,d.y])<d.r).sort((a,b)=>dist([a.x,a.y])-dist([b.x,b.y]))[0];
 if(hit){festTouches[hit.kind]=festNow();festSparkles.push({at:[hit.x,hit.y],time:festNow(),color:'#fff0b5'});festSound(hit.kind);notify(hit.msg)}
}
function festVisible(x,y,r=100){return !festBounds||x+r>festBounds.left&&x-r<festBounds.right&&y+r>festBounds.top&&y-r<festBounds.bottom}
function festSprite(c,i,x,y,w,h,{flip=false,angle=0,alpha=1,scaleX=1,scaleY=1,bottom=false,shadow=true,always=false}={}){
 if(!nyReady(festAtlas)||!FEST_SPRITE_RECTS[i]||(!always&&!festVisible(x,y,Math.max(w,h))))return false;
 const [sx,sy,sw,sh]=FEST_SPRITE_RECTS[i],k=Math.min(w/sw,h/sh),dw=sw*k,dh=sh*k;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(flip?-scaleX:scaleX,scaleY);c.globalAlpha*=alpha;
 if(shadow){c.shadowColor='#58493644';c.shadowBlur=1.7;c.shadowOffsetY=2}
 c.drawImage(festAtlas,sx,sy,sw,sh,-dw/2,bottom?-dh:-dh/2,dw,dh);c.restore();return true;
}
let festActors=[];
function festActor(c,kind,index,x,y,w,h,t,msg,options={}){
 const touched=festTouches[kind],pulse=festMotion()&&touched?Math.max(0,1-(festNow()-touched)/.8):0;festSprite(c,index,x,y,w,h,{...options,scaleY:(options.scaleY??1)*(1+pulse*.07*Math.sin(pulse*Math.PI*2))});
 festActors.push({kind,x,y,r:Math.max(w,h)*.72+12,msg});
}
function festGlow(c,x,y,r,color,alpha){
 if(!festVisible(x,y,r))return;
 c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function drawFestAtmosphere(c,t){
 const v=cameraOffset(),m=festMotion(),T=m?t:0,n=festNow(),D=FEST_LAYOUT.decor;festBounds={left:v.left/FEST_SCALE,right:(v.left+vw/zoom)/FEST_SCALE,top:v.top/FEST_SCALE,bottom:(v.top+vh/zoom)/FEST_SCALE};festActors=[];
 c.save();c.scale(FEST_SCALE,FEST_SCALE);
 // Winter flakes are confined to snowy gardens, not the entire board.
 for(const [i,[x,y,w,h]] of (D.snow||[]).entries())for(let j=0;j<19;j++){
  const f=(T*(.055+j%4*.013)+j*.137+i*.37)%1,xx=x+w*(.5+.46*Math.sin(j*8.63))+Math.sin(f*6+j)*6,yy=y+h*f;
  if(!festVisible(xx,yy,7))continue;
  c.save();c.globalAlpha=.22+.60*Math.sin(Math.PI*f);ellipse(c,xx,yy,1.4+j%3*.55,1.4+j%3*.55,'#fffaf0',null);c.restore();
 }
 // Autumn leaves float down locally in the harvest and Halloween gardens.
 for(const [i,[x,y,w,h]] of (D.leaves||[]).entries())for(let j=0;j<6;j++){
  const f=(T*.085+j*.21+i*.28)%1,xx=x+w*(.5+.44*Math.sin(j*7.8))+Math.sin(f*7+j)*8,yy=y+f*h;
  festSprite(c,6,xx,yy,13+j%3*3,17+j%3*3,{angle:f*3+j,alpha:Math.min(1,f*5,(1-f)*5),shadow:false});
 }
 // Light, sparkles and glowing decorations remain anchored in their own gardens.
 for(const [i,[x,y,r]] of (D.magic||[]).entries())for(let j=0;j<6;j++){
  const q=T*.55+i+j*1.8,xx=x+Math.sin(q)*r,yy=y+Math.cos(q*1.25)*r*.65;
  if(!festVisible(xx,yy,10))continue;c.save();c.globalAlpha=.30+.57*Math.pow(Math.sin(q*2),2);farmStar(c,xx,yy,2+j%3,'#fff3ac');c.restore();
 }
 for(const [i,[x,y,r]] of (D.lanterns||[]).entries())festGlow(c,x,y,r,'#ffd26bd9',.23+.16*Math.sin(T*2+i));
 // Sway, bob and respond when tapped. These are scenery props, not passengers.
 for(const [i,d] of (D.actors||[]).entries()){
  const [kind,sprite,x,y,w,h,msg]=d,a=T*1.4+i*1.3;
  const motion=kind==='balloon'?Math.sin(a*.42)*5:kind==='star'?Math.sin(a*.7)*3:0;
  festActor(c,kind,sprite,x+motion,y+(kind==='balloon'||kind==='star'?Math.cos(a*.57)*4:0),w,h,T,msg,{angle:kind==='pinwheel'?Math.sin(a*1.5)*.16:Math.sin(a)*.07,shadow:true});
 }
 // Gentle, animated strings of tiny bulbs mapped to each seasonal fixture.
 for(const [i,[x,y,r]] of (D.lights||[]).entries())festGlow(c,x,y,r,'#ffdb8bd8',.22+.14*Math.sin(T*2.2+i*1.1));
 for(const [i,d] of FEST_LAYOUT.treasures.entries()){if(festFound.has(i))continue;festSprite(c,d.sprite,d.at[0],d.at[1],35,35,{angle:Math.sin(T*.9+i)*.07});if(m){c.save();c.globalAlpha=.6+.25*Math.sin(T*2+i);farmStar(c,d.at[0]+15,d.at[1]-13,5);c.restore()}}
 festSparkles=festSparkles.filter(s=>n-s.time<1.25);
 for(const sp of festSparkles){const f=Math.max(0,(n-sp.time)/1.25);for(let i=0;i<7;i++){const a=i*Math.PI*2/7,r=8+(m?f:0)*31;c.save();c.globalAlpha=1-f;farmStar(c,sp.at[0]+Math.cos(a)*r,sp.at[1]+Math.sin(a)*r,6*(1-f)+1,sp.color);c.restore()}}
 if(festPrefs.time==='morning'){const g=c.createLinearGradient(0,0,FEST_LAYOUT.width,FEST_LAYOUT.height);g.addColorStop(0,'#ffdb8540');g.addColorStop(1,'#fff3b010');c.fillStyle=g;c.fillRect(0,0,FEST_LAYOUT.width,FEST_LAYOUT.height)}
 else if(festPrefs.time==='evening'){
  c.fillStyle='#28396668';c.fillRect(0,0,FEST_LAYOUT.width,FEST_LAYOUT.height);
  for(const [i,[x,y,r]] of (D.lights||[]).entries())festGlow(c,x,y,r*2,'#ffe3a1ea',.8+.12*Math.sin(T*2+i));
  for(const [i,[x,y,r]] of (D.lanterns||[]).entries())festGlow(c,x,y,r*1.8,'#ffd576e8',.82+.1*Math.sin(T*2+i));
  for(const [i,[x,y,r]] of (D.magic||[]).entries())festGlow(c,x,y,r*1.2,'#e9b4ff83',.50+.2*Math.sin(T+i));
 }
 c.restore();
}
function festDrawBus(c,p,t){
 if(drawStandardBlenderBus(c,p,t,{motion:festMotion(),heading:festHeading,color:festPrefs.bus,altFilter:'hue-rotate(70deg) saturate(.85)'})){festHeading=p.angle??festHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];return;}
 const moving=state.from!=null&&active,heading=p.angle??festHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];
 festHeading=heading;const vertical=Math.abs(Math.sin(heading))>.72,dir=vertical?(Math.sin(heading)>0?'S':'N'):(Math.cos(heading)>0?'E':'W'),type=dir==='N'?'north':dir==='S'?'south':'east';
 const bob=festMotion()&&moving?Math.sin(t*13)*1.5:0,rot=vertical?heading-(dir==='N'?-Math.PI/2:Math.PI/2):heading-(dir==='W'?Math.PI:0);
 c.save();c.translate(p.x,p.y+bob);c.rotate(rot);
 if(festPrefs.bus!=='yellow')c.filter=festPrefs.bus==='red'?'hue-rotate(315deg) saturate(1.12)':'hue-rotate(70deg) saturate(.85)';
 const ok=nyPiece(c,type,0,0,vertical?63:133,vertical?121:79,dir==='W');c.filter='none';
 if(!ok){rr(c,-32,-16,64,32,7,'#eeb750','#80592f',2.5);rr(c,16,-12,11,24,3,'#5d9da9','#547077',1)}
 if(!vertical){const riders=[...state.got].filter(i=>!festMotion()||!festBoards.some(b=>b.i===i)).slice(-3);for(let k=0;k<riders.length;k++){const x=(dir==='W'?1:-1)*(42-k*21);drawPassengerHead(c,stops[riders[k]],riders[k],x,-13,16,17,dir==='W')}}
 if(festBoards.some(b=>festNow()-b.time<.85)&&!vertical){const x=dir==='W'?-32:32;rr(c,x-6,-13,12,25,3,'#9b7132','#604c35',1.5);rr(c,x-3,-10,7,19,2,'#504c39',null)}
 c.restore()
}
function drawFestWorld(c,p,t){
 const n=festNow(),T=festMotion()?t:0,dest=nodes[school];
 marker(c,dest.x,dest.y,'school',state.target===school,T);
 if(!freeDrive)for(let i=0;i<stops.length;i++){
  if(state.got.has(i))continue;const s=stops[i],q=nodes[s.node],off=config.kidOffsets[i],near=Math.hypot(p.x-q.x,p.y-q.y)<185;
  marker(c,q.x,q.y,'kid',state.target===s.node,T);artChild(c,q,s,i,T+(near?T*.5:0));
  if(near&&festMotion()){const x=q.x+off[0],y=q.y+off[1]-115;c.save();c.globalAlpha=.5+.35*Math.sin(T*3+i);farmStar(c,x+26,y,5,'#ffe38c');c.restore()}
 }
 festBoards=festBoards.filter(b=>n-b.time<.85);
 for(const b of festBoards){if(!festMotion())continue;const f=clamp((n-b.time)/.85,0,1),[dx,dy]=config.kidOffsets[b.i],x=(b.p.x+dx)*(1-f)+p.x*f,y=(b.p.y+dy)*(1-f)+p.y*f-Math.sin(f*Math.PI)*8;c.save();c.globalAlpha=1-f*.55;drawPassengerFigure(c,stops[b.i],b.i,x,y,1-f*.5,dx<0);c.restore()}
 festDrawBus(c,p,T);
 if(state.done&&festWinAt&&festMotion()){const f=Math.max(0,n-festWinAt),door=FEST_LAYOUT.door.map(x=>x*FEST_SCALE);
  if(f<3.4){for(let i=0;i<stops.length;i++){const q=clamp((f-i*.12-.1)/1.25,0,1);if(q<=0||q>=1)continue;drawPassengerFigure(c,stops[i],i,p.x+(door[0]-p.x)*q+(i%2?12:-12),p.y+(door[1]-p.y)*q,.75)}
   for(let i=0;i<36;i++){const dx=Math.sin(i*12.93)*150,dy=Math.cos(i*2.51)*85,x=p.x+dx*Math.min(1,f),y=p.y-120+dy*f+24*f*f;c.save();c.globalAlpha=Math.max(0,1-f/3.4);c.translate(x,y);c.rotate(f*3+i);rr(c,-4,-3,8,6,1,['#ffdb64','#ee8566','#8fc875','#af9ad8'][i%4],null);c.restore()}
  }
 }
 updateAtlantisButtons();
}
