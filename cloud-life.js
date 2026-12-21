"use strict";
const CLOUD_LEVEL={name:'Cloudtop Kingdom',theme:'cloud',sticker:'Skybridge Explorer',icon:'☁️',note:'A floating storybook in the sky',w:CLOUD_LAYOUT.width,h:CLOUD_LAYOUT.height,x:[],y:[],roadWidth:CLOUD_LAYOUT.roadWidth,art:'cloud',spawnDir:CLOUD_LAYOUT.spawnDir,kids:CLOUD_LAYOUT.pickup.map((_,i)=>[i,0]),kidOffsets:CLOUD_LAYOUT.pickup.map(p=>[p.dx,p.dy]),palette:['#a8d8ec','#d4eaf4','#eac68d']};
LEVELS.push(CLOUD_LEVEL);
const isCloudPilot=()=>config.theme==='cloud';
const cloudIslands=document.getElementById('cloudIslands'),cloudAtlas=document.getElementById('cloudAtlas'),cloudMillArt=document.getElementById('cloudMillArt'),cloudSkyArt=document.getElementById('cloudSkyArt');
const cloudDeck=document.createElement('canvas'),cloudDeckCtx=cloudDeck.getContext('2d');
let CLOUD_ISLAND_RECTS=[[0,0,512,512],[512,0,512,512],[1024,0,512,512],[0,512,512,512],[512,512,512,512],[1024,512,512,512]],CLOUD_SPRITE_RECTS=[[3,52,433,355],[465,5,335,415],[903,3,294,413],[59,421,318,398],[436,425,371,407],[895,419,309,409],[90,831,326,407],[456,840,364,400],[882,828,330,410]];
function configureCloudGraph(){
 const ids=Object.fromEntries(Object.keys(CLOUD_LAYOUT.points).map((k,i)=>[k,i]));
 nodes=Object.values(CLOUD_LAYOUT.points).map(([x,y])=>({x,y,adj:{}}));
 edges=[];edgeGeometries=new Map();school=ids[CLOUD_LAYOUT.school];config.spawnNode=ids[CLOUD_LAYOUT.spawn];
 for(const [s,d,e,via=[]] of CLOUD_LAYOUT.roads){
  const u=ids[s],v=ids[e];if(nodes[u].adj[d]!=null||nodes[v].adj[opp[d]]!=null)throw Error('Skybridge conflict '+s+' '+e);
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
function cloudIsland(c,i){const q=CLOUD_LAYOUT.islands[i];if(q.sprite===1&&nyReady(cloudMillArt)){const k=Math.min(q.w/cloudMillArt.naturalWidth,q.h/cloudMillArt.naturalHeight),w=cloudMillArt.naturalWidth*k,h=cloudMillArt.naturalHeight*k;c.drawImage(cloudMillArt,q.x-w/2,q.y-h/2,w,h);return}if(cloudPiece(c,cloudIslands,CLOUD_ISLAND_RECTS,q.sprite,q.x,q.y,q.w,q.h))return;ellipse(c,q.x,q.y+55,q.w*.47,q.h*.31,'#bda67f','#8f795c',9);ellipse(c,q.x,q.y,q.w*.47,q.h*.31,'#99c880','#7b9f65',7);building(c,q.x,q.y+10,180,80,'#f8d3ab','#a799c8',i===5?'school':'house')}
function cloudPuff(c,x,y,r,alpha=1){
 c.save();c.translate(x,y);c.globalAlpha*=alpha;
 // Soft layered paper silhouettes with lavender undersides.
 const g=c.createLinearGradient(0,-r*.48,0,r*.48);g.addColorStop(0,'#fffef7');g.addColorStop(.62,'#fff9f5');g.addColorStop(1,'#d6dbea');
 c.fillStyle=g;c.beginPath();c.moveTo(-r*.95,r*.22);c.bezierCurveTo(-r*1.15,-r*.08,-r*.73,-r*.43,-r*.47,-r*.29);c.bezierCurveTo(-r*.42,-r*.79,r*.18,-r*.91,r*.31,-r*.38);c.bezierCurveTo(r*.7,-r*.52,r*1.06,-r*.18,r*.96,r*.16);c.bezierCurveTo(r*1.22,r*.53,-r*.96,r*.55,-r*.95,r*.22);c.closePath();c.shadowColor='#6279a425';c.shadowBlur=r*.1;c.shadowOffsetY=r*.11;c.fill();c.restore()
}
const CLOUD_BANKS=[[245,350,260],[845,115,330],[1850,150,290],[2750,345,330],[120,930,250],[1050,860,310],[1900,900,255],[2800,1220,400],[230,1660,340],[1050,1880,360],[2390,1840,350],[1750,500,160],[840,1460,200],[2800,820,250]];
function cloudBackdrop(c){
 if(nyReady(cloudSkyArt)){c.drawImage(cloudSkyArt,0,0,W,H);return}
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#8abde5');g.addColorStop(.38,'#b7e2ef');g.addColorStop(.72,'#d6d3ec');g.addColorStop(1,'#eedbec');c.fillStyle=g;c.fillRect(0,0,W,H);
 const sun=c.createRadialGradient(450,190,2,450,190,800);sun.addColorStop(0,'#fff7d8cc');sun.addColorStop(1,'#ffffff00');c.fillStyle=sun;c.fillRect(0,0,W,H);
 for(const [i,[x,y,r]] of CLOUD_BANKS.entries())cloudPuff(c,x,y,r,.42+(i%3)*.16);
 seed=19301;for(let i=0;i<300;i++){const x=rnd()*W,y=rnd()*H,sz=.7+rnd()*2;ellipse(c,x,y,sz,sz,'#fffdf65a',null)}
}
function cloudBridge(c,u,v){
 const g=geometry(u,v),path=g.points.map(p=>[p.x,p.y]);
 // Thick shadow under the suspended deck, real plank seams and slender
 // decorative edge rails are aligned with the exact steering curve.
 c.save();c.translate(0,17);line(c,path,'#6f77a04b',R+28);c.restore();
 line(c,path,'#8c6c70',R+20);line(c,path,'#d4a773',R+10);
 line(c,path,'#f7e4b0',R-1);line(c,path,'#f0cd99',R-23);
 for(let d=20;d<g.length-9;d+=27){
  const p=edgePoint(u,v,d/g.length),nx=-Math.sin(p.angle),ny=Math.cos(p.angle);
  line(c,[[p.x+nx*(R/2-5),p.y+ny*(R/2-5)],[p.x-nx*(R/2-5),p.y-ny*(R/2-5)]],'#b999795e',2.8);
 }
 for(const side of [-1,1]){
  const rails=g.points.map((p,i)=>{const q=g.points[Math.min(i+1,g.points.length-1)],z=g.points[Math.max(0,i-1)],a=Math.atan2(q.y-z.y,q.x-z.x);return [p.x-Math.sin(a)*(R/2+2)*side,p.y+Math.cos(a)*(R/2+2)*side]});
  line(c,rails,'#c1956b',9);line(c,rails,'#ffedcc',3.5);
  for(let d=42;d<g.length-35;d+=85){const p=edgePoint(u,v,d/g.length),nx=-Math.sin(p.angle),ny=Math.cos(p.angle),x=p.x+nx*(R/2+2)*side,y=p.y+ny*(R/2+2)*side;
   ellipse(c,x+3,y+4,10,8,'#986c63a0',null);rr(c,x-5,y-14,10,18,4,'#ae836d','#866b63',1.5);ellipse(c,x,y-13,7,5,'#ffe7a1','#c39e75',1.3)
  }
 }
}
function cloudLanding(c,p,main=false){
 ellipse(c,p.x,p.y+14,main?112:80,main?61:47,'#8f7a9350',null);
 ellipse(c,p.x,p.y,main?110:79,main?53:44,'#ae8b70','#9c7c70',4);
 ellipse(c,p.x,p.y-6,main?104:73,main?48:39,'#fff0cd','#dfb68a',4);
 ellipse(c,p.x,p.y-6,main?92:64,main?39:32,'#f6dcb2','#bf9c803a',2);
}
function drawCloudLand(){
 cloudBackdrop(a);for(let i=0;i<CLOUD_LAYOUT.islands.length;i++)cloudIsland(a,i);
 cloudDeck.width=W;cloudDeck.height=H;const d=cloudDeckCtx;for(const [u,v] of edges)cloudBridge(d,u,v);
 for(const p of nodes)if(!CLOUD_LAYOUT.islands.some(i=>CLOUD_LAYOUT.points[i.node][0]===p.x&&CLOUD_LAYOUT.points[i.node][1]===p.y))cloudLanding(d,p,false);
 // The bridge junction landings are actual rest stops, not floating road ends.
 for(const key of ['northWest','northEast','east','south','west']){
  const [x,y]=CLOUD_LAYOUT.points[key];for(const s of [-1,1]){const lx=x+s*67,ly=y-38;line(d,[[lx,ly+9],[lx,ly-45]],'#9d7f70',5);rr(d,lx-13,ly-54,26,20,5,'#ffe4a1','#b79771',3);rr(d,lx-9,ly-50,18,12,4,'#fff6c6',null)}
 }
 a.drawImage(cloudDeck,0,0);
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
function cloudFinish(){cloudWinAt=cloudNow();farmCloseJournal();setMapOpen(false);completeLevel();chime(true);cloudFinishTimer=setTimeout(()=>{if(isCloudPilot()&&state.done&&!bookOpen){modal.classList.add('show');document.getElementById('winHome').focus()}cloudFinishTimer=null},cloudMotion()?3000:200)}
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
 if(q){const kinds=['breeze','stars','balloon','falls','fairy','stars'],idx=CLOUD_LAYOUT.islands.indexOf(q);cloudTouched[q.node]=cloudNow();cloudSparkles.push({x,y,t:cloudNow()});cloudSound(kinds[idx]);notify(['Whoosh! Feel the mountain breeze.','The stars are waking up!','Ready to float away?','Listen to the sparkling waterfall.','A little fairy magic!','Welcome to Cloudtop Academy!'][idx])}
}
function cloudGlow(c,x,y,r,color,alpha){c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function cloudStar(c,x,y,r,col){farmStar(c,x,y,r,col)}
function cloudBird(c,x,y,s,t,flip){c.save();c.translate(x,y);c.scale(flip?-s:s,s);const f=Math.sin(t*5)*10;c.fillStyle='#fdf8eb';c.strokeStyle='#768eae';c.lineWidth=2.2;c.beginPath();c.moveTo(-28,-f);c.quadraticCurveTo(-12,-22+f,0,2);c.quadraticCurveTo(11,-22-f,28,f);c.quadraticCurveTo(10,-7,2,8);c.quadraticCurveTo(-15,-7,-28,-f);c.fill();c.stroke();ellipse(c,1,3,7,4,'#f9dfbb',null);c.restore()}
function drawCloudAtmosphere(c,t){
 const T=cloudMotion()?t:0,p=position(),n=cloudNow(),v=cameraOffset(),visible=(x,y,r)=>x+r>=v.left&&x-r<=v.left+vw/zoom&&y+r>=v.top&&y-r<=v.top+vh/zoom;
 // Drifting wisps remain behind the traffic layer; only the surrounding gaps
 // get mist, not the deck or pickup markers.
 for(let i=0;i<9;i++){const base=CLOUD_BANKS[(i*3+1)%CLOUD_BANKS.length],x=base[0]+Math.sin(T*.13+i)*65,y=base[1]+Math.cos(T*.10+i)*26;if(visible(x,y,170))cloudPuff(c,x,y,105+i%3*30,.17)}
 // Hot-air balloons have their own gentle flight paths beyond the bridges.
 for(let i=0;i<3;i++){const f=(T*.010+i*.34)%1,x=160+f*(W-320),y=[154,900,1810][i]+35*Math.sin(f*7+i);if(visible(x,y,145)){const k=.7+i*.1;cloudSprite(c,8,x,y,125*k,170*k,{angle:.06*Math.sin(T*.55+i),alpha:.82});}}
 for(let i=0;i<4;i++){const f=(T*.035+i*.24)%1,x=-80+f*(W+160),y=[100,340,880,1820][i]+22*Math.sin(f*12+i);if(visible(x,y,45))cloudBird(c,x,y,.72,T+i,i%2===1)}
 // Waterfall movement, foam and soft rainbow glints consist of independent layers.
 const fallX=1782,fallY=1517;
 if(visible(fallX,fallY,240)){
  for(let i=0;i<34;i++){const f=(T*.64+i*.119)%1,x=fallX+((i*19)%61)-30+5*Math.sin(f*8+i),y=fallY+f*171;c.save();c.globalAlpha=.15+.55*Math.sin(f*Math.PI);line(c,[[x,y],[x-2,y+12+(i%3)*6]],'#edffff',2.5);c.restore()}
  for(let i=0;i<8;i++){const f=(T*.27+i*.125)%1;cloudGlow(c,fallX+Math.sin(i)*f*65,fallY+175+f*30,12+f*22,'#e8ffff99',.62*(1-f))}
  const alpha=.28+.37*Math.max(0,Math.sin(T*.18));c.save();c.globalAlpha=alpha;['#f3aab7','#f7c68c','#fceab0','#b2e0b7','#a3d8ee','#c4b8e5'].forEach((col,i)=>{c.strokeStyle=col;c.lineWidth=8;c.beginPath();c.arc(fallX-38,fallY+120,102-i*8,Math.PI*1.06,Math.PI*1.94);c.stroke()});c.restore();
 }
 // Windmill sails rotate around their pivot; the pivot is calibrated against
 // the illustration. The rotating face covers the illustration's static sails.
 cloudWindmill(c,T);
 // Twinkling stars near the observatory and tiny floating seeds in the gardens.
 for(let i=0;i<19;i++){const x=1480+Math.sin(i*7.8)*247,y=240+Math.cos(i*3.17)*165;if(!visible(x,y,20))continue;const power=.22+.58*Math.pow(Math.max(0,Math.sin(T*1.7+i)),3);c.save();c.globalAlpha=power;cloudStar(c,x,y,3+i%4,'#fff5bd');c.restore()}
 for(const [j,q] of CLOUD_LAYOUT.islands.entries())for(let i=0;i<5;i++){let f=(T*.13+i*.2)%1,x=q.x+q.w*.36*Math.sin(i*4+j)+30*f,y=q.y+q.h*.22-f*70;if(!visible(x,y,9))continue;c.save();c.globalAlpha=.45*Math.sin(Math.PI*f);ellipse(c,x,y,2.6,3.2,'#fffdf1');line(c,[[x,y],[x-3,y-6]],'#fff9db',1.3);c.restore()}
 c.drawImage(cloudDeck,0,0);
 // Lanterns sparkle along the skybridges. Only recently traversed deck gets
 // a temporary stardust wake; the navigation trail remains blue and clear.
 for(const [u,w] of edges){const g=geometry(u,w);for(let d=65;d<g.length;d+=145){const z=edgePoint(u,w,d/g.length),nx=-Math.sin(z.angle),ny=Math.cos(z.angle);if(!visible(z.x,z.y,72))continue;for(const s of [-1,1])cloudGlow(c,z.x+nx*s*(R/2),z.y+ny*s*(R/2)-8,17,'#ffefb7',.12+.16*Math.sin(T*1.3+d*.025)**2)}}
 for(const [i,d] of CLOUD_LAYOUT.treasures.entries())if(!cloudFound.has(i)&&visible(...d.at,65)){const [x,y]=d.at;cloudGlow(c,x,y,48,'#ffed8e9e',.4);if(!cloudSprite(c,7,x,y+Math.sin(T*1.8+i)*4,53,65,{angle:.08*Math.sin(T+i)}))text(c,'🪶',x,y,41);cloudStar(c,x+24,y-22,5,'#fff6d4')}
 cloudSparkles=cloudSparkles.filter(v=>n-v.t<1.5);for(const s of cloudSparkles){const f=(n-s.t)/1.5;for(let i=0;i<9;i++){const a=i*Math.PI*2/9,r=12+(cloudMotion()?f:0)*58;c.save();c.globalAlpha=1-f;cloudStar(c,s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,6*(1-f)+2,'#fff0a5');c.restore()}}
 if(cloudPrefs.time==='morning'){const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#ffae7966');g.addColorStop(1,'#f8db9b1a');c.fillStyle=g;c.fillRect(0,0,W,H)}
 if(cloudPrefs.time==='evening'){c.fillStyle='#374b865d';c.fillRect(0,0,W,H);for(const q of CLOUD_LAYOUT.islands){cloudGlow(c,q.x,q.y,120,'#ffd484ab',.37);for(let i=0;i<3;i++)cloudGlow(c,q.x-65+i*65,q.y+40,42,'#ffedac',.31)}}
}
function cloudWindmill(c,T){
 // A separate blade-free art layer and a paper fan share the exact hub.
 // Rotating the fan never rotates the building or surrounding landscape.
 if(!nyReady(cloudMillArt))return;
 const x=480,y=307;
 c.save();c.translate(x,y);c.rotate(T*.39+.65);c.shadowColor='#8364525e';c.shadowBlur=3;c.shadowOffsetY=3;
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
 if(state.done&&cloudWinAt&&cloudMotion()){const f=n-cloudWinAt;for(let i=0;i<42;i++){const a=i*2.399,r=30+f*85;let x=p.x+Math.cos(a)*r,y=p.y-70+Math.sin(a)*r*.68;c.save();c.globalAlpha=Math.max(0,1-f/3);cloudStar(c,x,y,5+i%7,['#ffdf7f','#f1aaca','#bbdff4','#b8e2ac'][i%4]);c.restore()}for(const [i,s] of stops.entries()){const f2=clamp((f-i*.13)/1.6,0,1);if(f2>0&&f2<1)cloudRider(c,s,p.x+(i-2.5)*36*f2,p.y-40-184*f2,85,100,{bottom:true,alpha:1-f2*.2})}}
 updateAtlantisButtons()
}
