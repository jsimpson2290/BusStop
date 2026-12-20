"use strict";
// Zoo paths are traced directly over the approved illustration, in
// original art pixels. Explicit ports let the familiar arrow controls
// work on gently curved paths without adding false junctions.
const ZOO_SCALE=1.5;
const ZOO_POINTS={
  westTop:[360,276], giraffeLoose:[410,274], pandaHome:[545,270], cafeWestTop:[597,279],
  zebraLoose:[343,361], westMid:[375,454], westGarden:[418,471], flamingoCorner:[564,451],
  westGardenBottom:[418,604], penguinHome:[259,595],
  elephantLoose:[630,656], gardenBottom:[795,707], eastGardenBottom:[1101,650],
  spawn:[794,839], koalaLoose:[949,845], carouselSouthEast:[1221,822], carouselNorthEast:[1249,704],
  entryPlaza:[510,840],
  centralEast:[1090,464], giraffeHome:[1134,461], zebraHome:[1221,460], pandaLoose:[1292,462], eastMid:[1363,464],
  eastNorth:[1371,301], elephantHome:[1244,292], penguinLoose:[1092,275], eastTop:[970,277],
  centralNorth:[958,437], koalaHome:[1244,637], eastLower:[1368,619],
  keeperLane:[1469,617], lionLane:[1490,470]
};
// [start, compass heading, finish, optional intervening art coordinates]
const ZOO_ROADS=[
 ['westTop','E','giraffeLoose'],['giraffeLoose','E','pandaHome'],['pandaHome','E','cafeWestTop'],
 ['westTop','S','zebraLoose',[[347,311]]],['zebraLoose','S','westMid',[[348,404],[357,437]]],
 ['westMid','E','westGarden'],['westGarden','E','flamingoCorner',[[473,462],[523,462]]],
 ['cafeWestTop','S','flamingoCorner',[[586,313],[582,347],[583,394],[584,425]]],
 ['westGarden','S','westGardenBottom',[[415,510],[422,542],[423,574]]],
 ['westGardenBottom','W','penguinHome',[[380,600],[324,597]]],
 ['westGardenBottom','E','elephantLoose',[[460,618],[499,630],[547,638],[590,649]]],
 ['elephantLoose','E','gardenBottom',[[668,671],[706,692],[747,704]]],
 ['gardenBottom','E','eastGardenBottom',[[881,699],[967,689],[1035,675]]],
 ['gardenBottom','S','spawn',[[790,756],[787,803]]],
 ['spawn','W','entryPlaza',[[708,840],[625,846],[555,848]]],
 ['spawn','E','koalaLoose'],['koalaLoose','E','carouselSouthEast',[[1049,845],[1145,841],[1195,835]]],
 ['carouselSouthEast','N','carouselNorthEast',[[1256,790],[1261,754],[1255,730]]],
 ['carouselNorthEast','N','koalaHome',[[1237,684],[1228,662]]],
 ['eastGardenBottom','E','koalaHome',[[1160,643],[1205,642]]],
 ['eastGardenBottom','N','centralEast',[[1090,607],[1087,569],[1086,530],[1085,497]]],
 ['centralNorth','E','centralEast',[[980,447],[1007,452],[1049,459]]],
 ['centralEast','E','giraffeHome'],['giraffeHome','E','zebraHome'],['zebraHome','E','pandaLoose'],
 ['pandaLoose','E','eastMid'],
 ['eastMid','N','eastNorth',[[1344,427],[1344,382],[1360,346]]],
 ['eastTop','E','penguinLoose',[[1011,269],[1050,270]]],
 ['penguinLoose','E','elephantHome',[[1150,286],[1197,290]]],
 ['elephantHome','E','eastNorth',[[1301,293],[1340,296]]],
 ['eastTop','S','centralNorth',[[945,306],[940,338],[954,382],[958,417]]],
 ['eastMid','S','eastLower',[[1361,497],[1373,534],[1370,576]]],
 ['koalaHome','E','eastLower',[[1296,626],[1339,620]]],
 ['eastLower','E','keeperLane'],
 ['eastMid','E','lionLane',[[1418,467]]]
];
const ZOO_ANIMALS=[
 {name:'Panda',type:'panda',symbol:'🐼',color:'#82bd60',loose:'pandaLoose',home:'pandaHome',inside:[580,235],icon:0},
 {name:'Penguin',type:'penguin',symbol:'🐧',color:'#53b6d1',loose:'penguinLoose',home:'penguinHome',inside:[302,564],icon:1},
 {name:'Elephant',type:'elephant',symbol:'🐘',color:'#a2a0df',loose:'elephantLoose',home:'elephantHome',inside:[1206,260],icon:2},
 {name:'Zebra',type:'zebra',symbol:'🦓',color:'#bd85cf',loose:'zebraLoose',home:'zebraHome',inside:[1280,416],icon:3},
 {name:'Koala',type:'koala',symbol:'🐨',color:'#e98cb5',loose:'koalaLoose',home:'koalaHome',inside:[1287,594],icon:4},
 {name:'Giraffe',type:'giraffe',symbol:'🦒',color:'#eab253',loose:'giraffeLoose',home:'giraffeHome',inside:[1080,412],icon:5}
];
const ZOO_IDS=Object.fromEntries(Object.keys(ZOO_POINTS).map((k,i)=>[k,i]));
const ZOO_LEVEL={name:'Zoo Rescue Adventure',theme:'zoo',art:'zoo',sticker:'Zoo Keeper',icon:'🐾',note:'Find animals and bring them home',w:2508,h:1411.5,x:[],y:[],roadWidth:67,blocked:[],spawn:[ZOO_IDS.spawn,0],spawnNode:ZOO_IDS.spawn,spawnDir:'E',kids:ZOO_ANIMALS.map(s=>[ZOO_IDS[s.loose],0]),palette:['#b6ca77','#d9cb9d','#e5b77d'],stamp:[285,687,129,134].map((v,i)=>v/1.672)};
LEVELS.push(ZOO_LEVEL);
const zooScene=document.getElementById('art-zoo'),zooAtlas=document.getElementById('zooAtlas'),zooRearCart=document.getElementById('zooRearCart');
sceneImages.zoo=zooScene;
const isZoo=()=>config.theme==='zoo';

function configureZooGraph(){
  nodes=Object.values(ZOO_POINTS).map(([x,y])=>({x:x*ZOO_SCALE,y:y*ZOO_SCALE,adj:{}}));
  edges=[];edgeGeometries=new Map();school=-1;
  for(const [a,d,b,via=[]] of ZOO_ROADS){
    const u=ZOO_IDS[a],v=ZOO_IDS[b];
    if(nodes[u].adj[d]!=null||nodes[v].adj[opp[d]]!=null)throw Error('Zoo path port conflict: '+a+' '+d+' '+b);
    nodes[u].adj[d]=v;nodes[v].adj[opp[d]]=u;edges.push([u,v,d]);
    const raw=[ZOO_POINTS[a],...via,ZOO_POINTS[b]].map(([x,y])=>({x:x*ZOO_SCALE,y:y*ZOO_SCALE}));
    // Interpolate a soft curve through the traced road center points.
    let points=[],length=0;
    function add(x,y){const p=points.at(-1);if(p)length+=Math.hypot(x-p.x,y-p.y);points.push({x,y,distance:length})}
    add(raw[0].x,raw[0].y);
    for(let i=0;i<raw.length-1;i++){
      const p0=raw[Math.max(0,i-1)],p1=raw[i],p2=raw[i+1],p3=raw[Math.min(raw.length-1,i+2)];
      const sample=Math.max(3,Math.ceil(Math.hypot(p2.x-p1.x,p2.y-p1.y)/9));
      for(let j=1;j<=sample;j++){
        const t=j/sample,t2=t*t,t3=t2*t;
        const f=k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);
        add(f('x'),f('y'));
      }
    }
    edgeGeometries.set(edgeKey(u,v),{u,v,d,points,length});
  }
  stops=ZOO_ANIMALS.map(s=>({...s,node:ZOO_IDS[s.loose],homeNode:ZOO_IDS[s.home]}));
}
function drawZooLand(){
  a.fillStyle='#c6d194';a.fillRect(0,0,W,H);
  if(nyReady(zooScene)){a.drawImage(zooScene,0,0,W,H);return}
  for(const [u,v] of edges){const pts=edgePath(u,v).map(p=>[p.x,p.y]);line(a,pts,'#f5e1b4',82);line(a,pts,'#dfb178',67)}
}
function zooPiece(c,index,x,y,size,flip=false,base=true){
  if(!nyReady(zooAtlas))return false;
  const sw=zooAtlas.naturalWidth/4,sh=zooAtlas.naturalHeight/2;
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  c.drawImage(zooAtlas,(index%4)*sw,Math.floor(index/4)*sh,sw,sh,-size/2,base?-size*.85:-size/2,size,size);
  c.restore();return true;
}
function zooAnimal(c,s,x,y,size=100,t=0,flip=false){
  const bob=Math.sin(t*3+s.icon)*1.7;
  if(!zooPiece(c,s.icon,x,y+bob,size,flip)){text(c,s.symbol,x,y-size*.28,size*.74,'#694e30')}
}
function zooCircle(c,x,y,s,active,t,home=false){
  const r=active?22+Math.sin(t*3)*2:15;
  if(active)ellipse(c,x,y+1,r+9,r+9,'#fff6d58c','#fffbdf',3);
  ellipse(c,x,y, r, r*.72,home?'#6ca269':s.color,'#fff6df',3);
  if(home){rr(c,x-13,y-13,26,23,7,'#fff8de','#53784a',1.9);text(c,s.symbol,x,y-1,17)}
}
function zooGate(c,s,active,t,done){
  const p=nodes[s.homeNode];
  if(done){
    const [x,y]=s.inside;zooAnimal(c,s,x*ZOO_SCALE,y*ZOO_SCALE,78,t);
    ellipse(c,p.x,p.y,14,12,'#70af66','#fff6df',2.5);text(c,'✓',p.x,p.y,17,'#fff8df');
    return;
  }
  if(active){
    zooCircle(c,p.x,p.y,s,true,t,true);
    // A familiar face = matching destination; color is a secondary cue.
    zooPiece(c,s.icon,p.x,p.y-24,55,false,true);
  }else{
    ellipse(c,p.x,p.y,12,9,'#fff8e7a0','#6e944a',1.6);
    text(c,s.symbol,p.x,p.y-1,14,'#5f6740');
  }
}
function zooCart(c,p,t){
  const dir=state.dir,vertical=dir==='N'||dir==='S';
  const size=vertical?136:165;
  ellipse(c,p.x,p.y+9,vertical?29:52,14,'#684b2c48');
  if(dir==='N'&&nyReady(zooRearCart)){c.drawImage(zooRearCart,p.x-size/2,p.y+18-size*.85,size,size);return}
  if(!zooPiece(c,vertical?7:6,p.x,p.y+18,size,dir==='W',true)){
    rr(c,p.x-42,p.y-24,84,39,10,'#db8b35','#835b31',3);
    for(let i=0;i<6;i++)rr(c,p.x-39+i*12,p.y-20,9,25,3,'#f8e6bb',null);
    ellipse(c,p.x-27,p.y+15,12,12,'#43443c');ellipse(c,p.x+27,p.y+15,12,12,'#43443c');
  }
}
function zooUpdateObjective(){
  if(freeDrive){state.target=null;state.route=[];count.textContent='Free drive';objective.textContent='Explore the zoo!';return}
  const start=state.from==null?state.node:(state.t>.5?state.to:state.from);
  if(state.escort!=null){
    const s=stops[state.escort];state.target=s.homeNode;state.route=bfs(start,state.target);objective.textContent='Guide the '+s.name.toLowerCase()+' to its exhibit!';
  }else{
    const available=stops.filter((_,i)=>!state.got.has(i));
    available.sort((a,b)=>routeDistance(bfs(start,a.node))-routeDistance(bfs(start,b.node)));
    state.target=available[0]?.node??null;state.route=state.target==null?[]:bfs(start,state.target);
    objective.textContent=available.length?'Find the '+available[0].name.toLowerCase()+'! Follow the blue trail.':'All animals are home!';
  }
  count.textContent=state.got.size+' / '+stops.length+' home';
  [...dots.children].forEach((e,i)=>{e.classList.toggle('on',state.got.has(i));e.classList.toggle('escorting',state.escort===i)});
}
function zooArrive(n){
  if(freeDrive)return;
  if(state.escort!=null){
    const i=state.escort,s=stops[i];
    if(n===s.homeNode){
      state.got.add(i);state.escort=null;state.followTrail=[];state.followPoint=null;state.zooCelebration={node:n,at:Date.now()};
      notify('The '+s.name.toLowerCase()+' is home!');chime();
      if(state.got.size===stops.length){
        state.done=true;inputs.clear();active=null;gesture=null;showInput();completeLevel();modal.classList.add('show');chime(true);document.getElementById('winHome').focus();
      }
    }
  }else{
    const i=stops.findIndex((s,i)=>s.node===n&&!state.got.has(i));
    if(i>=0){state.escort=i;state.followTrail=[{...nodes[n]}];state.followPoint={...nodes[n]};notify('The '+stops[i].name.toLowerCase()+' is following you!');chime()}
  }
  zooUpdateObjective();
}
// Sample the cart's actual motion; the animal trails its previous route
// rather than cutting across enclosures on turns.
function zooFollow(p){
  if(state.escort==null)return;
  const trail=state.followTrail;
  if(!trail.length||Math.hypot(p.x-trail.at(-1).x,p.y-trail.at(-1).y)>5)trail.push({x:p.x,y:p.y});
  let distance=148,at={x:p.x,y:p.y};
  for(let i=trail.length-1;i>=0;i--){
    const q=trail[i],len=Math.hypot(q.x-at.x,q.y-at.y);
    if(len>=distance){
      const f=distance/len;state.followPoint={x:at.x+(q.x-at.x)*f,y:at.y+(q.y-at.y)*f};
      if(i>1)trail.splice(0,i-1);
      return;
    }
    distance-=len;at=q;
  }
  state.followPoint={...at};
}
// Ambient animation is registered to original illustration pixels. Nothing in
// this renderer changes the road graph, vehicle, doors, or pickup locations.
const ZOO_MOTION_QUERY=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const ZOO_SWAY_FRAMES=21;
// [left, top, width, height, displacement in art pixels, period, phase, weight]
// Keep patches around leaves / fabric / hanging cars, away from road surfaces.
const ZOO_SWAY_REGIONS=[
 [4,9,92,94,4.3,6.6,.5,0], [76,0,83,90,5.0,7.2,2,0],
 [230,0,100,88,3.8,8.3,1.2,0], [544,6,102,111,4.4,7.7,3.9,0],
 [712,0,89,89,4.0,6.9,4.7,0], [1406,5,111,91,4.0,7.5,.8,0],
 [1551,37,119,122,5.1,8.2,3.4,0],
 [20,69,104,118,4.5,7.8,3.1,0], [330,76,92,98,4.6,7.4,1.6,0],
 [612,51,84,94,4.4,6.5,4.9,0], [1027,96,172,80,3.6,8.8,2.3,0],
 [1310,102,111,83,3.5,8.3,5.2,0],
 [0,445,80,104,4.7,6.8,1.9,0], [378,283,89,65,3.6,6.7,.8,0],
 [504,279,72,72,3.7,7.4,4.4,0], [463,454,100,99,5.2,7.0,.2,0],
 [565,425,105,112,5.2,7.9,2.2,0], [798,458,87,99,4.6,7.4,3.7,0],
 [1001,458,85,89,4.0,8.0,5.4,0], [1115,467,94,65,3.5,7.7,4.2,0],
 [1261,468,86,76,3.5,8.2,2.9,0], [0,583,97,113,5.2,7.0,1.3,0],
 [334,590,132,98,4.1,8.5,4.5,0], [1090,644,83,88,4.2,7.2,3.9,0],
 [1510,803,161,136,5.2,7.7,.9,0], [511,844,128,96,5.3,7.8,3.5,0],
 [958,853,114,87,4.3,8.4,2.1,0], [1361,813,125,124,4.6,7.7,5.2,0],
 // Hanging gondolas have a slower arc, anchored near the cable.
 [944,23,85,96,2.7,8.9,1.2,1], [1056,24,88,99,2.9,9.7,4.2,1],
 // Entry and merry-go-round cloth flags.
 [107,590,43,42,2.7,3.9,2.1,1], [324,593,48,41,2.6,4.4,4,1],
 [1045,655,40,37,2.2,3.5,1.6,1]
].map(([x,y,w,h,amplitude,period,phase,weight])=>({x,y,w,h,amplitude,period,phase,weight,atlas:null}));
let zooMotionUnavailable=false;
function zooBuildSway(region){
  const {x,y,w,h,amplitude,weight}=region;
  const source=document.createElement('canvas');source.width=w;source.height=h;
  const sc=source.getContext('2d',{willReadFrequently:true});sc.drawImage(zooScene,x,y,w,h,0,0,w,h);
  const original=sc.getImageData(0,0,w,h);
  if(!original?.data)return null;
  const atlas=document.createElement('canvas');atlas.width=w*ZOO_SWAY_FRAMES;atlas.height=h;
  const ac=atlas.getContext('2d'),frame=ac.createImageData(w,h),src=original.data,dst=frame.data;
  // Displacement goes smoothly to zero at every patch boundary. The original
  // illustration's paper texture is sampled, rather than redrawn or replaced.
  const dx=new Float32Array(w*h);
  for(let v=0;v<h;v++){
    const fy=v/(h-1),vertical=Math.pow(Math.sin(Math.PI*fy),1.25)*(weight===1?.45+1.2*fy:1.45-.65*fy);
    for(let u=0;u<w;u++){
      const fx=u/(w-1);
      dx[v*w+u]=amplitude*vertical*Math.pow(Math.sin(Math.PI*fx),1.6);
    }
  }
  for(let k=0;k<ZOO_SWAY_FRAMES;k++){
    const f=k/(ZOO_SWAY_FRAMES-1)*2-1;
    if(Math.abs(f)<.0001){ac.putImageData(original,k*w,0);continue}
    for(let v=0;v<h;v++)for(let u=0;u<w;u++){
      const i=(v*w+u)*4,at=Math.min(w-1,Math.max(0,u-dx[v*w+u]*f)),l=Math.floor(at),r=Math.min(w-1,l+1),mix=at-l;
      const lo=(v*w+l)*4,hi=(v*w+r)*4;
      for(let b=0;b<3;b++)dst[i+b]=src[lo+b]+(src[hi+b]-src[lo+b])*mix;
      dst[i+3]=255;
    }
    ac.putImageData(frame,k*w,0);
  }
  return atlas;
}
function zooSway(c,t){
  if(zooMotionUnavailable||!nyReady(zooScene))return;
  const {left,top}=cameraOffset(),right=left+vw/zoom,bottom=top+vh/zoom;
  let built=false;
  // Build at most one visible patch each frame; offscreen scenery consumes
  // no animation draw calls. Each built atlas takes one drawImage per frame.
  for(const r of ZOO_SWAY_REGIONS){
    const {x,y,w,h,period,phase}=r,X=x*ZOO_SCALE,Y=y*ZOO_SCALE,WW=w*ZOO_SCALE,HH=h*ZOO_SCALE;
    if(X+WW<left||X>right||Y+HH<top||Y>bottom)continue;
    if(!r.atlas&&!built){
      built=true;
      try{r.atlas=zooBuildSway(r)}catch(_){zooMotionUnavailable=true;return}
      if(!r.atlas){zooMotionUnavailable=true;return}
    }
    if(!r.atlas)continue;
    const sway=.83*Math.sin(t*Math.PI*2/period+phase)+.17*Math.sin(t*Math.PI*2/(period*.59)+phase*1.37);
    const frame=Math.round((sway+1)*.5*(ZOO_SWAY_FRAMES-1));
    c.drawImage(r.atlas,frame*w,0,w,h,X,Y,WW,HH);
  }
}
function zooWater(c,t){
  // All coordinates below are in the source art's original pixel grid.
  c.save();c.scale(ZOO_SCALE,ZOO_SCALE);c.lineCap='round';c.lineJoin='round';
  // White-blue glints travel down the painted waterfall faces, dissolving
  // before the rock ledges. Different falls never pulse in exact sync.
  const falls=[
    [214,176,32,40], [174,287,48,34], [745,115,66,45], [924,150,29,31],
    [690,479,34,20], [661,502,68,26], [670,559,43,24]
  ];
  c.strokeStyle='#dcf9ff';c.lineWidth=1.3;
  for(let j=0;j<falls.length;j++){
    const [x,y,w,h]=falls[j];
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    for(let i=0;i<6;i++){
      const p=(t*(.50+j*.015)+i*.173+j*.193)%1;
      const xx=x+4+(i+.5)/6*(w-8)+Math.sin(p*4+i)*.7,yy=y+p*h;
      c.globalAlpha=.48*Math.sin(Math.PI*p);
      c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+.9,yy+3,xx+.4,yy+7);c.stroke();
    }
    c.restore();
  }
  // Soft, expanding, hand-painted ripples on pond and fountain surfaces.
  const pools=[
    [198,227,15,4], [104,383,18,5], [204,391,24,5], [279,378,18,4],
    [443,383,16,4], [517,387,15,4], [365,544,22,5], [323,564,14,3],
    [747,620,22,5], [780,632,18,4], [701,589,19,4],
    [803,201,22,4], [880,195,15,4], [223,874,16,4]
  ];
  for(let i=0;i<pools.length;i++){
    const [x,y,rx,ry]=pools[i];
    const f=(t*.28+i*.381)%1;
    c.globalAlpha=.46*Math.sin(Math.PI*f);c.lineWidth=1.1;
    c.beginPath();c.ellipse(x,y,rx*(.35+.65*f),ry*(.35+.65*f),0,.15,Math.PI*1.85);c.stroke();
  }
  // The entrance fountain's four illustrated jets have individual droplets
  // and tiny splashes; the basin, sculptures, and stone plaza stay fixed.
  for(const [j,[x,y,h]] of [[179,870,17],[210,878,15],[253,881,17],[286,872,19]].entries()){
    for(let i=0;i<5;i++){
      const f=(t*.94+i*.20+j*.29)%1,xx=x+Math.sin(i*2.4+j)*f*3.6,yy=y-4*h*f*(1-f);
      c.globalAlpha=.67*Math.sin(Math.PI*f);c.fillStyle='#e9fcff';
      c.beginPath();c.ellipse(xx,yy,1.35,1.65,0,0,Math.PI*2);c.fill();
    }
    const splash=(t*.75+j*.37)%1;
    c.globalAlpha=.55*(1-splash);c.strokeStyle='#e5faff';c.lineWidth=1.3;
    c.beginPath();c.ellipse(x,y,3+splash*5,1+splash*2,0,0,Math.PI*2);c.stroke();
  }
  c.restore();
}
function drawZooAtmosphere(c,t){
  if(bookOpen||ZOO_MOTION_QUERY?.matches||!Number.isFinite(t))return;
  zooSway(c,t);zooWater(c,t);
}
function drawZooWorld(c,p,t){
  if(!freeDrive){
    for(let i=0;i<stops.length;i++){
      const s=stops[i];
      zooGate(c,s,state.escort===i,t,state.got.has(i));
      if(state.got.has(i)||state.escort===i)continue;
      const q=nodes[s.node],target=state.target===s.node;
      zooCircle(c,q.x,q.y,s,target,t);
      zooAnimal(c,s,q.x,q.y-1,s.type==='giraffe'?130:108,t);
    }
    if(state.escort!=null){
      const follow=state.followPoint??p,s=stops[state.escort];
      if(Math.hypot(follow.x-p.x,follow.y-p.y)>35){
        ellipse(c,follow.x,follow.y+4,22,8,'#75542b44');
        zooAnimal(c,s,follow.x,follow.y+4,s.type==='giraffe'?130:108,t,state.dir==='W');
      }else{
        // At pickup, show a face above the cart until there is room to trail.
        const x=p.x+(state.dir==='W'?65:-65),y=p.y-17;
        zooPiece(c,s.icon,x,y,67,false,false);
      }
    }
  }
  zooCart(c,p,t);
  if(state.zooCelebration){
    const age=(Date.now()-state.zooCelebration.at)/1300;
    if(age<1){
      const q=nodes[state.zooCelebration.node];c.save();c.globalAlpha=Math.min(1,2*(1-age));
      for(let i=0;i<7;i++){
        const angle=i*Math.PI*2/7,rad=32+age*71,x=q.x+Math.cos(angle)*rad,y=q.y+Math.sin(angle)*rad-48-age*20;
        const points=[];for(let j=0;j<8;j++){const a=j*Math.PI/4,r=j%2?4:10;points.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}
        poly(c,points,'#f5cc57','#fff5ce',1.6);
      }c.restore();
    }else state.zooCelebration=null;
  }
}
function drawZooMini(){
  mc.clearRect(0,0,360,260);mc.save();mc.scale(360/W,260/H);
  mc.fillStyle='#b4cb79';mc.fillRect(0,0,W,H);
  if(nyReady(zooScene)){mc.globalAlpha=.60;mc.drawImage(zooScene,0,0,W,H);mc.globalAlpha=1}
  for(const [u,v] of edges)line(mc,edgePath(u,v).map(p=>[p.x,p.y]),'#fde5b3cc',50);
  drawRoute(mc,.2);
  if(!freeDrive)for(let i=0;i<stops.length;i++){
    const s=stops[i],home=nodes[s.homeNode],loose=nodes[s.node];
    if(!state.got.has(i)&&state.escort!==i)ellipse(mc,loose.x,loose.y,44,44,s.color,'#6b5032',4);
    if(state.escort===i)rr(mc,home.x-45,home.y-45,90,90,8,'#75bd68','#fff8de',5);
    if(state.got.has(i))ellipse(mc,home.x,home.y,25,25,'#65a251','#fff8de',4);
  }
  const p=position();let {left,top}=cameraOffset();
  mc.strokeStyle='#fff8d6';mc.lineWidth=8;const x=Math.max(0,left),y=Math.max(0,top);
  mc.strokeRect(x,y,Math.max(0,Math.min(W,left+vw/zoom)-x),Math.max(0,Math.min(H,top+vh/zoom)-y));
  ellipse(mc,p.x,p.y,52,52,'#f8b84c','#664a28',7);mc.restore();
}
function drawZooPreview(c){
  drawZooLand();const w=760,h=500,scale=Math.min(w/W,h/H),x=(w-W*scale)/2,y=(h-H*scale)/2;
  c.fillStyle='#b8ca80';c.fillRect(0,0,w,h);c.drawImage(land,x,y,W*scale,H*scale);
  c.save();c.translate(x,y);c.scale(scale,scale);
  for(const s of stops){const q=nodes[s.node];ellipse(c,q.x,q.y,19/scale,15/scale,s.color,'#fff4dc',2/scale);zooAnimal(c,s,q.x,q.y,110,0)}
  const p=nodes[config.spawnNode];zooPiece(c,6,p.x,p.y+11,150,false,true);c.restore();
}
