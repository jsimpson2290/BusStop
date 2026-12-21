"use strict";
// Country Roads is the isolated pilot for living papercraft worlds. The
// other eight levels keep their original art, navigation, and rules.
const FARM_SCALE=1.5;
const FARM_POINTS={northWest:[439,105],northJunction:[782,222],northEast:[1190,94],eastTop:[1463,167],eastMid:[1612,462],eastBottom:[1483,734],southEast:[1164,831],southJunction:[794,729],school:[338,796],westBottom:[107,672],westMid:[54,448],westTop:[168,208],centerField:[852,533]};
const FARM_ROADS=[
 ['northWest','E','northJunction',[[519,110],[593,139],[651,170],[716,204]]],
 ['northJunction','E','northEast',[[866,210],[936,176],[1007,137],[1097,105]]],
 ['northEast','E','eastTop',[[1283,99],[1379,121]]],
 ['eastTop','S','eastMid',[[1526,225],[1574,312],[1603,387]]],
 ['eastMid','S','eastBottom',[[1614,549],[1589,624],[1551,683]]],
 ['eastBottom','W','southEast',[[1412,773],[1330,804],[1247,824]]],
 ['southEast','W','southJunction',[[1050,825],[966,800],[881,751],[830,731]]],
 ['southJunction','W','school',[[735,729],[650,756],[575,781],[489,795],[415,799]]],
 ['school','W','westBottom',[[256,784],[192,764],[145,727]]],
 ['westBottom','N','westMid',[[76,622],[55,560],[50,502]]],
 ['westMid','N','westTop',[[64,366],[83,306],[124,247]]],
 ['westTop','E','northWest',[[235,158],[300,130],[371,110]]],
 ['northJunction','S','centerField',[[783,267],[777,326],[792,379],[819,422],[847,484]]],
 ['centerField','S','southJunction',[[848,590],[823,650],[799,700]]]
];
const FARM_STOPS=[['westTop',36,50],['northWest',35,52],['northEast',18,53],['eastMid',-42,4],['southEast',32,-25],['centerField',-46,4]];
const FARM_LEVEL=LEVELS[1];Object.assign(FARM_LEVEL,{note:'A living farm with hidden treasures, winding dirt lanes and friendly animals',w:2508,h:1411.5,x:[],y:[],roadWidth:82,spawnDir:'W',kids:FARM_STOPS.map((_,i)=>[i,0]),kidOffsets:FARM_STOPS.map(([,x,y])=>[x*FARM_SCALE,y*FARM_SCALE]),stamp:[138,108,260,172]});delete FARM_LEVEL.ring;
const farmScene=document.getElementById('art-farm'),farmAtlas=document.getElementById('farmAtlas');
const isFarmPilot=()=>config.theme==='farm';
function configureFarmGraph(){
 const ids=Object.fromEntries(Object.keys(FARM_POINTS).map((k,i)=>[k,i]));nodes=Object.values(FARM_POINTS).map(([x,y])=>({x:x*FARM_SCALE,y:y*FARM_SCALE,adj:{}}));edges=[];edgeGeometries=new Map();school=ids.school;config.spawnNode=ids.southJunction;
 for(const [start,d,end,via=[]] of FARM_ROADS){
  const u=ids[start],v=ids[end];if(nodes[u].adj[d]!=null||nodes[v].adj[opp[d]]!=null)throw Error('Farm lane conflict: '+start+' '+end);
  nodes[u].adj[d]=v;nodes[v].adj[opp[d]]=u;edges.push([u,v,d]);const raw=[FARM_POINTS[start],...via,FARM_POINTS[end]].map(([x,y])=>({x:x*FARM_SCALE,y:y*FARM_SCALE}));
  const points=[];let length=0;const add=(x,y)=>{const p=points.at(-1);if(p)length+=Math.hypot(x-p.x,y-p.y);points.push({x,y,distance:length})};add(raw[0].x,raw[0].y);
  for(let i=0;i<raw.length-1;i++){const p0=raw[Math.max(i-1,0)],p1=raw[i],p2=raw[i+1],p3=raw[Math.min(i+2,raw.length-1)],n=Math.max(4,Math.ceil(Math.hypot(p2.x-p1.x,p2.y-p1.y)/7));for(let j=1;j<=n;j++){const t=j/n,t2=t*t,t3=t2*t,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);add(f('x'),f('y'))}}
  edgeGeometries.set(edgeKey(u,v),{u,v,d,points,length});
 }
 stops=FARM_STOPS.map(([p],i)=>({node:ids[p],name:FARM_LEVEL.names[i],color:KID_COLORS[i]}));
}
function drawFarmLand(){
 a.fillStyle='#abd36d';a.fillRect(0,0,W,H);if(nyReady(farmScene)){a.drawImage(farmScene,0,0,W,H);return}
 a.save();a.lineCap='round';a.lineJoin='round';for(const [u,v] of edges){const points=edgePath(u,v).map(p=>[p.x,p.y]);line(a,points,'#aa7d43',100);line(a,points,'#c28e51',88);line(a,points,'#d9ad71',65)}a.restore();const q=nodes[school];building(a,q.x,q.y-50,160,85,'#c75d48','#bf7143','school');
}
// Sprite source rectangles in the generated 1448 x 1086 transparent atlas.
const FARM_RECTS=[[18,78,350,237],[392,57,328,256],[769,52,274,265],[1103,69,323,240],[8,375,353,313],[382,399,340,268],[771,443,263,193],[1091,349,345,339],[28,720,305,344],[360,723,363,322],[747,729,298,328],[1101,718,304,340]];
const FARM_TREASURES=[{name:'Golden horseshoe',icon:'🐴',clue:'Look near the hay bales.',at:[1070,581],sprite:10},{name:'Orchard apple',icon:'🍎',clue:'Look below the apple trees.',at:[1130,326],sprite:11},{name:'Little ladybug',icon:'🐞',clue:'Look among the sunflowers.',at:[1511,551],sprite:6}];
const FARM_INTERACTIONS=[{at:[340,201],r:92,kind:'mill',msg:'Whoosh! The windmill spins.'},{at:[281,428],r:72,kind:'cow',msg:'Moo!'},{at:[379,451],r:62,kind:'cow',msg:'Moo!'},{at:[1075,448],r:105,kind:'tractor',msg:'Beep beep!'},{at:[1359,277],r:112,kind:'duck',msg:'Quack quack!'},{at:[1241,625],r:72,kind:'chicken',msg:'Cluck cluck!'},{at:[1153,712],r:138,kind:'sheep',msg:'Baa!'}];
const FARM_PREF_KEY='paperTownFarmPrefs1',FARM_FIND_KEY='paperTownFarmTreasures1';
function farmRead(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch(_){return fallback}}
function farmWrite(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}
const farmPrefs=Object.assign({time:'day',bus:'yellow',music:70,ambient:60,effects:80,motion:true},farmRead(FARM_PREF_KEY,{}));
if(!['morning','day','evening'].includes(farmPrefs.time))farmPrefs.time='day';if(!['yellow','red','green'].includes(farmPrefs.bus))farmPrefs.bus='yellow';
for(const k of ['music','ambient','effects'])farmPrefs[k]=Math.max(0,Math.min(100,Number(farmPrefs[k])||0));
const farmFound=new Set((Array.isArray(farmRead(FARM_FIND_KEY,[]))?farmRead(FARM_FIND_KEY,[]):[]).filter(i=>Number.isInteger(i)&&i>=0&&i<FARM_TREASURES.length));
const farmReduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const farmMotion=()=>farmPrefs.motion&&!farmReduced?.matches;
const farmNow=()=>performance.now()/1000;
let farmBoards=[],farmSparkles=[],farmTouched={},farmWinAt=0,farmFinishTimer=null,farmLastSave=0,farmLastAmbient=0,farmWind=null,farmWindGain=null,farmHeading=null,farmBounds=null;
const farmTools=document.getElementById('farmTools'),farmJournal=document.getElementById('farmJournal'),farmBookButton=document.getElementById('farmBookButton'),farmDiscoveryList=document.getElementById('farmDiscoveryList'),farmDiscoveryCount=document.getElementById('farmDiscoveryCount');
function farmRefreshUI(){if(isCloudPilot()){cloudRefreshUI();return}if(isTownPilot()){townRefreshUI();return}if(isSuburbPilot()){suburbRefreshUI();return}if(isWinterPilot()){winterRefreshUI();return}if(isFestPilot()){festRefreshUI();return}if(isWoodPilot()){woodRefreshUI();return}if(isCityPilot()){cityRefreshUI();return}document.getElementById('discoveryIcon').textContent='🧺';farmJournal.querySelector('h3').textContent='Farm treasures';farmJournal.setAttribute('aria-label','Farm discovery book');farmTools.hidden=!isFarmPilot();farmDiscoveryCount.textContent=farmFound.size+'/3';farmBookButton.setAttribute('aria-label','Open farm discovery book, '+farmFound.size+' of 3 treasures');farmDiscoveryList.replaceChildren();for(let i=0;i<FARM_TREASURES.length;i++){const d=FARM_TREASURES[i],li=document.createElement('li'),symbol=document.createElement('span'),label=document.createElement('span'),sub=document.createElement('small');if(nyReady(farmAtlas)){const ic=document.createElement('canvas');ic.width=46;ic.height=46;ic.style.width='37px';ic.style.height='37px';ic.setAttribute('aria-hidden','true');const c=ic.getContext('2d'),[sx,sy,sw,sh]=FARM_RECTS[d.sprite],scale=40/Math.max(sw,sh),w=sw*scale,h=sh*scale;c.drawImage(farmAtlas,sx,sy,sw,sh,(46-w)/2,(46-h)/2,w,h);symbol.appendChild(ic)}else symbol.textContent=d.icon;label.textContent=d.name;sub.textContent=farmFound.has(i)?'Discovered!':d.clue;label.appendChild(sub);li.classList.toggle('found',farmFound.has(i));li.append(symbol,label);farmDiscoveryList.appendChild(li)}}
function farmCloseJournal(){farmJournal.hidden=true;farmBookButton.setAttribute('aria-expanded','false')}
farmBookButton.onclick=()=>{const open=farmJournal.hidden;farmJournal.hidden=!open;farmBookButton.setAttribute('aria-expanded',String(open));if(open){setMapOpen(false);farmRefreshUI();document.getElementById('farmJournalClose').focus()}};
document.getElementById('farmJournalClose').onclick=()=>{farmCloseJournal();farmBookButton.focus()};
for(const [id,key] of [['farmTime','time'],['farmBusStyle','bus'],['farmMusic','music'],['farmAmbient','ambient'],['farmEffects','effects'],['farmMotion','motion']]){const el=document.getElementById(id);if(el.type==='checkbox')el.checked=farmPrefs[key];else el.value=farmPrefs[key];el.addEventListener('input',()=>{farmPrefs[key]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;farmWrite(FARM_PREF_KEY,farmPrefs);if(typeof config!=='undefined')farmApplyMusic()})}
function farmMusicLevel(){return .5*farmPrefs.music/100}
function farmApplyMusic(){const vol=isCloudPilot()?cloudMusicLevel():isTownPilot()?townMusicLevel():isSuburbPilot()?suburbMusicLevel():isWinterPilot()?winterMusicLevel():isFestPilot()?festMusicLevel():isWoodPilot()?woodMusicLevel():isCityPilot()?cityMusicLevel():isFarmPilot()?farmMusicLevel():.35;if(typeof musicEl!=='undefined')musicEl.volume=vol;if(typeof musicGain!=='undefined'&&musicGain&&audio)musicGain.gain.setTargetAtTime(vol,audio.currentTime,.15);if(!isFarmPilot())farmStopWind();if(!isCityPilot())cityStopNoise();if(!isWoodPilot())woodStopNoise();if(!isFestPilot())festStopNoise();if(!isWinterPilot())winterStopNoise();if(!isSuburbPilot())suburbStopNoise();if(!isTownPilot())townStopNoise();if(!isCloudPilot())cloudStopNoise()}
function farmStopWind(){if(farmWindGain&&audio)try{farmWindGain.gain.setTargetAtTime(0,audio.currentTime,.10)}catch(_){} }
function farmWindBed(){if(!audio||audio.state!=='running'||muted||bookOpen||document.hidden){farmStopWind();return}try{if(!farmWind){const n=audio.sampleRate*3,buf=audio.createBuffer(1,n,audio.sampleRate),data=buf.getChannelData(0);let smooth=0;for(let i=0;i<n;i++){smooth=.985*smooth+(Math.random()*2-1)*.015;data[i]=smooth}const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=360;farmWind=audio.createBufferSource();farmWind.buffer=buf;farmWind.loop=true;farmWindGain=audio.createGain();farmWindGain.gain.value=0;farmWind.connect(f).connect(farmWindGain).connect(audio.destination);farmWind.start()}farmWindGain.gain.setTargetAtTime(.23*farmPrefs.ambient/100,audio.currentTime,.25)}catch(_){}}
function farmTone(notes,volume,type='sine') {if(!audio||audio.state!=='running'||muted||!volume||document.hidden)return;try{const dest=audio.destination,now=audio.currentTime;for(const [delay,from,to,duration,weight=1] of notes){const osc=audio.createOscillator(),gain=audio.createGain(),start=now+delay;osc.type=type;osc.frequency.setValueAtTime(from,start);osc.frequency.exponentialRampToValueAtTime(Math.max(20,to),start+duration);gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*weight),start+.035);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);osc.connect(gain).connect(dest);osc.start(start);osc.stop(start+duration+.02)}}catch(_){}}
function farmSounds(kind,ambient=false){const v=(ambient?farmPrefs.ambient*.00028:farmPrefs.effects*.0008);if(kind==='bird')farmTone([[0,1050,1600,.11],[.16,1300,900,.22],[.45,900,1450,.10]],v);else if(kind==='cow')farmTone([[0,132,82,.75],[.04,242,155,.68,.30]],v,'triangle');else if(kind==='sheep')farmTone([[0,240,158,.42],[.22,178,144,.35,.6]],v,'triangle');else if(kind==='chicken')farmTone([[0,380,250,.10],[.13,440,260,.12],[.30,320,180,.16]],v,'triangle');else if(kind==='duck')farmTone([[0,265,130,.16],[.22,295,145,.17]],v,'triangle');else if(kind==='tractor')farmTone([[0,435,440,.15],[.25,445,450,.15]],v,'triangle');else if(kind==='mill')farmTone([[0,300,150,.65]],v*.4,'triangle');else farmTone([[0,659,659,.18],[.16,784,784,.18],[.32,988,988,.3]],v);}
function farmTripKey(free=freeDrive){return 'paperTownFarmTrip2-'+(free?'explore':'school')}
function farmHasSave(free=false){const s=farmRead(farmTripKey(free),null);return !!s&&s.version===2&&Number.isInteger(s.node)}
function farmSaveTrip(){if(!state||state.done||!isFarmPilot()||!state.farmStarted)return;farmWrite(farmTripKey(),{version:2,node:state.node,from:state.from,to:state.to,t:state.t,dir:state.dir,got:[...state.got]});farmLastSave=farmNow()}
function farmClearTrip(){try{localStorage.removeItem(farmTripKey())}catch(_){} }
function farmRestoreTrip(){const s=farmRead(farmTripKey(),null);if(!s||s.version!==2||!Number.isInteger(s.node)||!nodes[s.node]||!['N','S','E','W'].includes(s.dir)||!Array.isArray(s.got))return;state.node=s.node;state.dir=s.dir;state.got=new Set(s.got.filter(i=>Number.isInteger(i)&&i>=0&&i<stops.length));if(Number.isInteger(s.from)&&Number.isInteger(s.to)&&nodes[s.from]?.adj[s.dir]===s.to&&Number.isFinite(s.t)&&s.t>=0&&s.t<=1){state.from=s.from;state.to=s.to;state.t=s.t}state.farmStarted=true;updateObjective();const p=position();cam.x=p.x;cam.y=p.y;}
function farmCancelFinish(){if(farmFinishTimer!=null){clearTimeout(farmFinishTimer);farmFinishTimer=null}}
function farmResetTransient(){farmCancelFinish();farmBoards=[];farmSparkles=[];farmTouched={};farmWinAt=0;farmHeading=null;farmLastSave=0;farmLastAmbient=farmNow()+3;}
function farmBoard(i){state.farmStarted=true;farmBoards.push({i,time:farmNow(),p:{...nodes[stops[i].node]}});farmSaveTrip()}
function farmFinish(){farmWinAt=farmNow();farmCloseJournal();setMapOpen(false);completeLevel();chime(true);farmFinishTimer=setTimeout(()=>{if(isFarmPilot()&&state.done&&!bookOpen){modal.classList.add('show');document.getElementById('winHome').focus()}farmFinishTimer=null},farmMotion()?2900:200);}
function farmTick(t){if(bookOpen||state.done||document.hidden){farmStopWind();return}if(state.from!=null||state.got.size)state.farmStarted=true;if(state.farmStarted&&t-farmLastSave>1.3)farmSaveTrip();farmWindBed();if(!muted&&farmPrefs.ambient&&t>farmLastAmbient){const kinds=['bird','chicken','cow','duck','bird','sheep'];farmSounds(kinds[Math.floor(Math.random()*kinds.length)],true);farmLastAmbient=t+9+Math.random()*8}}
function farmTap(sx,sy){if(bookOpen||state.done)return;const o=cameraOffset(),x=(o.left+sx/zoom)/FARM_SCALE,y=(o.top+sy/zoom)/FARM_SCALE,dist=p=>Math.hypot(p[0]-x,p[1]-y);let found=FARM_TREASURES.findIndex((d,i)=>!farmFound.has(i)&&dist(d.at)<40/Math.min(1,zoom));if(found>=0){farmFound.add(found);farmWrite(FARM_FIND_KEY,[...farmFound]);farmRefreshUI();farmSparkles.push({at:FARM_TREASURES[found].at,time:farmNow(),color:'#f7d25e'});farmSounds('treasure');notify('Found: '+FARM_TREASURES[found].name+'!');return}const hit=FARM_INTERACTIONS.filter(d=>dist(d.at)<d.r).sort((a,b)=>dist(a.at)-dist(b.at))[0];if(hit){farmTouched[hit.kind]=farmNow();farmSparkles.push({at:[x,y],time:farmNow(),color:'#fff0b5'});farmSounds(hit.kind);notify(hit.msg)}}
const farmVisible=(x,y,r=100)=>!farmBounds||x+r>farmBounds.left&&x-r<farmBounds.right&&y+r>farmBounds.top&&y-r<farmBounds.bottom;
// These are all in the artwork's reference coordinate system, not roads.
function farmPiece(c,i,x,y,w,h,{flip=false,angle=0,alpha=1,scaleX=1,scaleY=1,bottom=false,shadow=true}={}){if(!nyReady(farmAtlas)||!FARM_RECTS[i]||!farmVisible(x,y,Math.max(w,h)))return false;const [sx,sy,sw,sh]=FARM_RECTS[i],f=Math.min(w/sw,h/sh),dw=sw*f,dh=sh*f;c.save();c.translate(x,y);c.rotate(angle);c.scale(flip?-scaleX:scaleX,scaleY);c.globalAlpha*=alpha;if(shadow){c.shadowColor='#5f673846';c.shadowBlur=1.6;c.shadowOffsetY=2}c.drawImage(farmAtlas,sx,sy,sw,sh,-dw/2,bottom?-dh:-dh/2,dw,dh);c.restore();return true}
function farmStar(c,x,y,r,col='#ffe7a0'){poly(c,[[x,y-r],[x+r*.25,y-r*.25],[x+r,y],[x+r*.25,y+r*.25],[x,y+r],[x-r*.25,y+r*.25],[x-r,y],[x-r*.25,y-r*.25]],col,null)}
function farmWavingPlant(c,i,x,y,size,t,phase){farmPiece(c,i,x,y,size,size*1.2,{angle:Math.sin(t*1.35+phase)*.055,bottom:true,shadow:false})}
function drawFarmAtmosphere(c,t){
 const v=cameraOffset();farmBounds={left:v.left/FARM_SCALE,right:(v.left+vw/zoom)/FARM_SCALE,top:v.top/FARM_SCALE,bottom:(v.top+vh/zoom)/FARM_SCALE};
 const moving=farmMotion(),T=moving?t:0;const n=farmNow(),bump=(k,d=1.8)=>Math.max(0,1-(n-(farmTouched[k]??-100))/d);
 c.save();c.scale(FARM_SCALE,FARM_SCALE);
 // Rotating rotor over the painted mill hub, staying out of the road.
 farmPiece(c,7,340,201,129,129,{angle:T*.45+(moving?Math.sin(T)*.015:0)+bump('mill',3)*Math.sin(T*5)*.55,shadow:true});
 // Grazing residents move only within their meadows, never across the roads.
 for(let i=0;i<1;i++){let p=T*.45+i*1.8,x=216+Math.sin(p)*14,y=482+Math.cos(p)*3;farmPiece(c,0,x,y,57,44,{flip:i===1,angle:Math.sin(T*1.9+i)*.02,scaleY:1+.026*Math.sin(T*2+i)+bump('cow')*.045,bottom:true})}
 for(let i=0;i<1;i++){let p=T*.36+i*2.4,x=1017+Math.sin(p)*13,y=731+Math.sin(p*2)*2;farmPiece(c,1,x,y,54,46,{flip:i===0,angle:Math.sin(T*2+i)*.035,bottom:true,scaleY:1+bump('sheep')*.07})}
 for(let i=0;i<2;i++){const p=T*.66+i*2.2,x=1355+i*43+Math.sin(p)*12,y=644+Math.abs(Math.sin(T*3.7+i))*3;farmPiece(c,2,x,y,31,35,{flip:Math.cos(p)<0,bottom:true,angle:Math.sin(T*4+i)*.05,scaleY:1+bump('chicken')*.07})}
 // Ducks and concentric pond ripples; stay clear of the little bridge.
 for(let i=0;i<2;i++){const p=T*.40+i*2.3,x=1326+i*99+Math.sin(p)*18,y=287-i*14+Math.cos(p)*6;for(let j=0;j<2;j++){const f=(T*.5+j*.5+i*.22)%1;c.save();c.globalAlpha=(1-f)*.4;ellipse(c,x-8,y+10,9+f*16,3+f*5,null,'#e9f9f7',1.4);c.restore()}farmPiece(c,3,x,y,35,28,{flip:Math.cos(p)<0,angle:Math.sin(p)*.05,scaleY:1+bump('duck')*.07})}
 // Tractor does a tiny working circuit on the wheat, not on driving lanes.
 const tractorP=T*.23,tractorX=1044+Math.sin(tractorP)*92,tractorY=403+Math.cos(tractorP)*16;
 farmPiece(c,4,tractorX,tractorY,85,70,{flip:Math.cos(tractorP)<0,angle:Math.sin(T*4)*.022,bottom:true});
 if(moving)for(let i=0;i<4;i++){const f=(T*.7+i/4)%1;c.save();c.globalAlpha=(1-f)*.22;ellipse(c,tractorX+(Math.cos(tractorP)>0?-1:1)*(35+f*23),tractorY-23-f*26,3+f*7,3+f*5,'#f1cd84',null);c.restore()}
 // Rooted foliage trembles independently. No scene tiles move or cover the road.
 for(const [i,[x,y]] of [[940,452],[990,449],[1096,439],[1151,409],[1381,408],[1452,408],[1510,419]].entries())farmWavingPlant(c,8,x,y,47,T,i*1.1);
 for(let i=0;i<3;i++)farmWavingPlant(c,9,1466+i*30,575,53,T,i*1.4+1);
 for(let i=0;i<4;i++)farmWavingPlant(c,8,126+i*36,607,55,T,i*.9+2);
 // Butterflies wander through the gardens and orchard; tiny birds pass above.
 for(let i=0;i<4;i++){const p=T*.31+i*2.1,x=[194,462,1127,1450][i]+Math.sin(p)*46,y=[523,292,335,627][i]+Math.cos(p*1.16)*19;farmPiece(c,5,x,y,30,29,{scaleX:.45+.55*Math.abs(Math.sin(T*6.5+i)),angle:Math.sin(p)*.25,shadow:false})}
 if(moving)for(let i=0;i<3;i++){const u=((T*28+i*557)%(1672+140))-70,y=90+i*55+Math.sin(T*.5+i)*18;const f=Math.sin(T*3+i);c.save();c.globalAlpha=.44;c.strokeStyle='#716e4b';c.lineWidth=2.5;c.lineCap='round';c.beginPath();c.moveTo(u-9,y-4-f*4);c.quadraticCurveTo(u-5,y-1,u,y+2);c.quadraticCurveTo(u+5,y-1,u+9,y-4-f*4);c.stroke();c.restore()}
 // Three little optional treasures are physical objects in the landscape.
 for(let i=0;i<FARM_TREASURES.length;i++){if(farmFound.has(i))continue;const d=FARM_TREASURES[i],[x,y]=d.at;farmPiece(c,d.sprite,x,y,31,35,{angle:Math.sin(T*.9+i)*.07,shadow:true});if(moving){c.save();c.globalAlpha=.48+.32*Math.sin(T*2.3+i);farmStar(c,x+15,y-16,5);c.restore()}}
 farmSparkles=farmSparkles.filter(s=>n-s.time<1.3);for(const sp of farmSparkles){const f=Math.max(0,(n-sp.time)/1.3);for(let i=0;i<7;i++){const a=i*Math.PI*2/7,r=8+f*35;c.save();c.globalAlpha=1-f;farmStar(c,sp.at[0]+Math.cos(a)*r,sp.at[1]+Math.sin(a)*r,6*(1-f)+1,sp.color);c.restore()}}
 // Morning and evening are optional lighting variants rather than different maps.
 if(farmPrefs.time==='morning'){c.fillStyle='#ffca7530';c.fillRect(v.left/FARM_SCALE,v.top/FARM_SCALE,vw/zoom/FARM_SCALE,vh/zoom/FARM_SCALE);const g=c.createLinearGradient(0,0,1672,941);g.addColorStop(0,'#fff3ad34');g.addColorStop(1,'#fff3ad00');c.fillStyle=g;c.fillRect(0,0,1672,941)}else if(farmPrefs.time==='evening'){c.fillStyle='#24346645';c.fillRect(0,0,1672,941);for(const [x,y,r] of [[340,340,10],[554,298,17],[267,672,14],[412,671,14],[1287,474,17]]){const g=c.createRadialGradient(x,y,1,x,y,r*2);g.addColorStop(0,'#ffe39bc0');g.addColorStop(1,'#ffc57700');c.fillStyle=g;c.fillRect(x-r*2,y-r*2,r*4,r*4)}if(moving)for(let i=0;i<20;i++){const x=(i*137.7+Math.sin(T*.4+i)*16)%1672,y=(i*87.1+Math.cos(T*.31+i)*13)%941;c.save();c.globalAlpha=.4+.35*Math.sin(T*1.2+i);ellipse(c,x,y,2,2,'#fff3a0',null);c.restore()}}
 c.restore();
}
function farmPerson(c,i,x,y,size=1,flip=false){drawPassengerFigure(c,stops[i],i,x,y,size,flip)}
function farmDrawBus(c,p,t){const moving=state.from!=null&&active,heading=p.angle??farmHeading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];farmHeading=heading;const vertical=Math.abs(Math.sin(heading))>.72,dir=vertical?(Math.sin(heading)>0?'S':'N'):(Math.cos(heading)>0?'E':'W');const type=dir==='N'?'north':dir==='S'?'south':'east',bob=farmMotion()&&moving?Math.sin(t*13)*1.7:0;const rot=vertical?heading-(dir==='N'?-Math.PI/2:Math.PI/2):heading-(dir==='W'?Math.PI:0);c.save();c.translate(p.x,p.y+bob);c.rotate(rot);if(farmPrefs.bus!=='yellow')c.filter=farmPrefs.bus==='red'?'hue-rotate(315deg) saturate(1.12)':'hue-rotate(70deg) saturate(.85)';const ok=nyPiece(c,type,0,0,vertical?69:158,vertical?142:91,dir==='W');c.filter='none';if(!ok)bus(c,{x:0,y:0,angle:0},t);if(!vertical){const riders=[...state.got].filter(i=>!farmMotion()||!farmBoards.some(b=>b.i===i)).slice(-3);for(let k=0;k<riders.length;k++){const x=(dir==='W'?1:-1)*(50-k*25);drawPassengerHead(c,stops[riders[k]],riders[k],x,-15,18,19,dir==='W')}}const boarding=farmBoards.some(b=>farmNow()-b.time<.85);if(boarding&&!vertical){const x=dir==='W'?-44:44;rr(c,x-8,-19,16,34,3,'#9b7132','#604c35',1.5);rr(c,x-4,-15,9,26,2,'#504c39',null)}c.restore()}
function drawFarmWorld(c,p,t){const now=farmNow(),T=farmMotion()?t:0;const dest=nodes[school];marker(c,dest.x,dest.y,'school',state.target===school,T);
 if(!freeDrive){for(let i=0;i<stops.length;i++){if(state.got.has(i))continue;const s=stops[i],q=nodes[s.node],off=config.kidOffsets[i],near=Math.hypot(p.x-q.x,p.y-q.y)<185;marker(c,q.x,q.y,'kid',state.target===s.node,T);artChild(c,q,s,i,T+(near?T*.4:0));if(near&&farmMotion()){const x=q.x+off[0],y=q.y+off[1]-53;const sign=off[0]>0?-1:1,wave=Math.sin(T*7+i)*.50;line(c,[[x+sign*13,y],[x+sign*24,y-13],[x+sign*(26+wave*5),y-22]],'#edc4a1',6);ellipse(c,x+sign*(26+wave*5),y-22,4,5,'#edc4a1','#977353',1)}}}
 farmBoards=farmBoards.filter(b=>now-b.time<.85);for(const b of farmBoards){if(!farmMotion())continue;const f=clamp((now-b.time)/.85,0,1),[dx,dy]=config.kidOffsets[b.i],x=(b.p.x+dx)*(1-f)+p.x*f,y=(b.p.y+dy)*(1-f)+p.y*f-Math.sin(f*Math.PI)*8;c.save();c.globalAlpha=1-f*.55;farmPerson(c,b.i,x,y,1-f*.5,dx<0);c.restore()}
 farmDrawBus(c,p,T);
 if(state.done&&farmWinAt){const f=Math.max(0,now-farmWinAt),door=[338*FARM_SCALE,682*FARM_SCALE];if(f<3.2&&farmMotion()){rr(c,door[0]-23,door[1]-26,46,48,3,'#493c30','#f4d79b',2);for(let i=0;i<stops.length;i++){const q=clamp((f-i*.14-.1)/1.3,0,1);if(q<=0||q>=1)continue;farmPerson(c,i,p.x+(door[0]-p.x)*q+(i%2?13:-13),p.y+(door[1]-p.y)*q,0.75)}for(let i=0;i<32;i++){const dx=Math.sin(i*12.931)*140,dy=Math.cos(i*2.51)*75,x=p.x+dx*Math.min(1,f),y=p.y-125+dy*f+25*f*f;c.save();c.globalAlpha=Math.max(0,1-f/3);c.translate(x,y);c.rotate(f*3+i);rr(c,-4,-3,8,6,1,['#f7d36b','#dc916c','#7fa483','#92bfd0'][i%4],null);c.restore()}}}
 updateAtlantisButtons(); // same compass port indicators for both curved worlds
}
