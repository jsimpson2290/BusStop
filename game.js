"use strict";
const canvas=document.getElementById('world'), ctx=canvas.getContext('2d'), mini=document.getElementById('map'), mc=mini.getContext('2d');
let W,H,X,Y,R=88,nodes=[],edges=[],school,stops=[],level=0,config=LEVELS[0],freeDrive=false;
const dirs={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]},opp={N:'S',S:'N',E:'W',W:'E'};
const id=(i,j)=>j*X.length+i;
let edgeGeometries=new Map();
const edgeKey=(a,b)=>a<b?a+':'+b:b+':'+a;
function configureMap(index) {
 level=index;config=LEVELS[index];({w:W,h:H,x:X,y:Y}=config);
 R=config.roadWidth??88;nodes=[];edges=[];edgeGeometries=new Map();
 if(isZoo()){configureZooGraph();return;}
 if(isAtlantis()){configureAtlantisGraph();return;}
 if(isFarmPilot()){configureFarmGraph();return;}
 if(isCityPilot()){configureCityGraph();return;}
 if(isWoodPilot()){configureWoodGraph();return;}
 if(isFestPilot()){configureFestGraph();return;}
 if(isWinterPilot()){configureWinterGraph();return;}
 if(isSuburbPilot()){configureSuburbGraph();return;}
 if(isTownPilot()){configureTownGraph();return;}
 if(isCloudPilot()){configureCloudGraph();return;}
 for(let j=0;j<Y.length;j++)for(let i=0;i<X.length;i++)nodes.push({x:X[i],y:Y[j],i,j,adj:{}});
 const blocked=new Set(config.blocked);
 // Illustrated worlds use their individually traced street graphs.
 let allowed=null;
 if(config.roads){
  allowed=new Set();
  for(const [j,from,to] of config.roads.horizontal)for(let i=from;i<to;i++)allowed.add(edgeKey(id(i,j),id(i+1,j)));
  for(const [i,from,to] of config.roads.vertical)for(let j=from;j<to;j++)allowed.add(edgeKey(id(i,j),id(i,j+1)));
 }
 for(const n of nodes)for(const [d,[di,dj]] of Object.entries(dirs)){
  let i=n.i+di,j=n.j+dj;
  if(i<0||i>=X.length||j<0||j>=Y.length)continue;
  if(blocked.has(n.i+','+n.j+','+d)||blocked.has(i+','+j+','+opp[d]))continue;
  if(allowed&&!allowed.has(edgeKey(id(n.i,n.j),id(i,j))))continue;
  n.adj[d]=id(i,j);
 }
 // The new border roads contain junctions only at real turning points.
 if(config.ring){
  const r=config.ring,offset=nodes.length;
  for(const p of r.pts)nodes.push({...p,adj:{}});
  function connect(u,v){
   const a=nodes[u],b=nodes[v],d=a.y===b.y?(a.x<b.x?'E':'W'):(a.y<b.y?'S':'N');
   a.adj[d]=v;b.adj[opp[d]]=u;
  }
  for(const [u,v] of r.links)connect(offset+u,offset+v);
  for(const branch of r.branches)connect(id(...branch.from),offset+branch.to);
 }
 school=nodes.length;
 if(config.schoolBay){
  // A short spur ends inside the actual painted school drop-off bay.
  const bay=config.schoolBay,from=id(...bay.from);
  nodes.push({x:bay.x,y:bay.y,adj:{S:from}});nodes[from].adj.N=school;
 }else{
  const [si,sj]=config.school,west=id(si,sj+1),east=id(si+1,sj+1);
  nodes.push({x:(X[si]+X[si+1])/2,y:Y[sj+1],adj:{W:west,E:east}});
  nodes[west].adj.E=school;nodes[east].adj.W=school;
 }
 nodes.forEach((n,i)=>{for(const d of ['E','S'])if(n.adj[d]!=null)edges.push([i,n.adj[d],d])});
 stops=config.kids.map(([i,j],k)=>({node:id(i,j),name:config.names?.[k],color:KID_COLORS[k],...config.passengers?.[k]}));
 for(const [u,v,d] of edges){
  const p=nodes[u],q=nodes[v];let amp=0;
  if(!config.art&&config.theme==='farm'&&u!==school&&v!==school)amp=((p.i+p.j)%3===0?1:-1)*(d==='E'?30:26);
  if(!config.art&&config.theme==='city'&&u!==school&&v!==school){
   if(d==='E'&&p.i===2&&p.j===1)amp=-49;
   if(d==='E'&&p.i===2&&p.j===2)amp=49;
   if(d==='S'&&p.i===2&&p.j===1)amp=49;
   if(d==='S'&&p.i===3&&p.j===1)amp=-49;
  }
  if(config.curves){const curve=config.curves.find(([a,b])=>id(...a)===u&&id(...b)===v);if(curve)amp=curve[2]}
  const points=[];let length=0;
  for(let k=0;k<=24;k++){
   const t=k/24,offset=amp*Math.sin(Math.PI*t)**2;
   const pt={x:p.x+(q.x-p.x)*t+(d==='S'?-offset:0),y:p.y+(q.y-p.y)*t+(d==='E'?offset:0)};
   if(k)length+=Math.hypot(pt.x-points[k-1].x,pt.y-points[k-1].y);
   points.push({...pt,distance:length});
  }
  edgeGeometries.set(edgeKey(u,v),{u,v,d,points,length});
 }
}
function geometry(u,v){return edgeGeometries.get(edgeKey(u,v))}
function edgeLength(u,v){return geometry(u,v)?.length??Math.hypot(nodes[u].x-nodes[v].x,nodes[u].y-nodes[v].y)}
function edgePoint(u,v,t){
 const g=geometry(u,v);if(!g)return nodes[u];
 const dist=(g.u===u?t:1-t)*g.length;
 let k=1;while(k<g.points.length-1&&g.points[k].distance<dist)k++;
 let p=g.points[k-1],q=g.points[k],f=clamp((dist-p.distance)/(q.distance-p.distance||1),0,1);
 return {x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f,angle:Math.atan2(q.y-p.y,q.x-p.x)+(g.u===u?0:Math.PI)};
}
function edgePath(u,v){const g=geometry(u,v);if(!g)return [nodes[u],nodes[v]];return g.u===u?g.points:[...g.points].reverse()}
const colors=['#d88c79','#e2b65d','#79a2b4','#a9a0cc','#dfb48c','#9eaf82'];
let seed=555;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function poly(c,pts,fill,stroke='#80664f',line=2){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.lineJoin='round';c.stroke()}}
function rr(c,x,y,w,h,r,fill,stroke,line=2){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}}
function ellipse(c,x,y,rx,ry,fill,stroke,line=1.5){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}}
function line(c,pts,stroke,width=2){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=stroke;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}
function grain(c,x,y,w,h,col,quantity){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.strokeStyle=col;c.lineWidth=.8;for(let k=0;k<quantity;k++){let a=x+rnd()*w,b=y+rnd()*h;c.beginPath();c.moveTo(a,b);c.lineTo(a+2+rnd()*8,b-2-rnd()*3);c.stroke()}c.restore()}
const land=document.createElement('canvas');const a=land.getContext('2d');
function text(c,s,x,y,size,col='#604e36',align='center'){c.fillStyle=col;c.font='900 '+size+'px "Trebuchet MS",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
function crayon(c,x,y,w,h,col,n=180){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let k=0;k<n;k++){let u=x+rnd()*w,v=y+rnd()*h;c.strokeStyle=col;c.lineWidth=1+rnd()*1.6;c.beginPath();c.moveTo(u,v);c.lineTo(u+4+rnd()*13,v-2-rnd()*7);c.stroke()}c.restore()}
function tree(c,x,y,s=1,tone=0){c.save();c.translate(x,y);c.scale(s,s);ellipse(c,12,6,26,10,'#756c4880');poly(c,[[-4,1],[6,2],[7,-28],[-3,-28]],'#a98251','#785d3f');let col=['#6da16b','#7eac77','#acc06b','#8eb06b'][tone%4];let pts=[];for(let i=0;i<18;i++){let ang=i*Math.PI/9,r=i%2===0?27:22;pts.push([Math.cos(ang)*r,-37+Math.sin(ang)*r*.9])}poly(c,pts.map(p=>[p[0]+4,p[1]+4]),'#7d8f56',null);poly(c,pts,col,'#536f49',2);c.save();c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();crayon(c,-26,-59,53,48,'#e9e2a37a',95);line(c,[[-15,-34],[-5,-42],[8,-30],[17,-39]],'#476e4e90',1.5);c.restore();c.restore()}
function bush(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);ellipse(c,3,4,18,7,'#7a754b50');for(let j=0;j<3;j++)ellipse(c,j*10-10,-2-Math.abs(j-1)*-4,9,10,'#8ca45b','#637a49',1.4);c.restore()}
function flower(c,x,y,col){line(c,[[x,y],[x+1,y-9]],'#68854d',1.4);for(let i=0;i<5;i++){let ang=i*2*Math.PI/5;ellipse(c,x+Math.cos(ang)*3,y-11+Math.sin(ang)*3,2.7,2.4,col,null)}ellipse(c,x,y-11,2,2,'#e7c44f',null)}
function building(c,x,y,w,h,col,roof,kind='house'){// ground anchor at facade bottom, layered paper roof
 const rise=kind==='school'?58:46, deep=43;
 c.save();c.translate(x,y);
 poly(c,[[-w/2+8,8],[w/2+21,8],[w/2+40,-deep+12],[-w/2+24,-deep+12]],'#6a66475b',null);
 poly(c,[[w/2,0],[w/2+19,-deep],[w/2+19,-deep-rise],[w/2,-rise]],'#a08b6b','#725a43',2);
 poly(c,[[-w/2,0],[w/2,0],[w/2,-rise],[-w/2,-rise]],col,'#775e49',2.4);
 grain(c,-w/2+2,-rise+2,w-4,rise-3,'#fff4dc60',Math.round(w*1.4));
 line(c,[[-w/2,0],[w/2,0],[w/2+19,-deep]],'#efe1bd',4);
 const over=7;
 if(kind==='school'){poly(c,[[-w/2-over,-rise],[w/2+over,-rise],[w/2+deep/2+over,-rise-deep],[-w/2+deep/2-over,-rise-deep]],roof,'#79654d',3);poly(c,[[-w/2-over,-rise],[w/2+over,-rise],[w/2+over,-rise-8],[-w/2-over,-rise-8]],'#b08452','#79654d',1.5)}
 else{poly(c,[[-w/2-over,-rise],[w/2+over,-rise],[w/2+deep/2+over,-rise-deep],[deep/2,-rise-deep-35],[-w/2+deep/2-over,-rise-deep]],roof,'#735744',2);poly(c,[[-w/2-over,-rise],[0,-rise-38],[w/2+over,-rise]],roof,'#735744',2.5);line(c,[[0,-rise-38],[deep/2,-rise-deep-35]],'#f4d9af90',3);line(c,[[-w/2-over,-rise],[0,-rise-38],[w/2+over,-rise]],'#e9d2a9',3);for(let k=0;k<4;k++){let t=0.18+k*.18;line(c,[[-w/2*(1-t),-rise-38*t],[w/2*(1-t),-rise-38*t]],'#78574555',1.6)}}
 function window(px,py){rr(c,px-11,py-11,22,24,1,'#fff0c5','#7a6048',2);rr(c,px-8,py-8,16,18,1,'#8fb3bc','#5e8292',1);line(c,[[px,py-8],[px,py+10]],'#f9eece',2);line(c,[[px-8,py+1],[px+8,py+1]],'#f9eece',2)}
 if(kind==='school'){
  rr(c,-17,-33,34,33,2,'#826448','#644c36',2);line(c,[[0,-31],[0,-1]],'#e3c68c',2);for(let v=-w/2+22;v<w/2;v+=31)if(Math.abs(v)>23)window(v,-27);
  rr(c,-50,-rise-15,100,24,2,'#fbefd6','#70583a',2);text(c,'SCHOOL',0,-rise-3,18,'#566b67');
  line(c,[[w/2-3,-rise-30],[w/2-3,-rise-90]],'#6b5944',3);poly(c,[[w/2-3,-rise-90],[w/2+30,-rise-84],[w/2-3,-rise-72]],'#cf7759','#6e5641',1.5)
 }else{rr(c,-10,-28,20,28,2,'#8c684a','#654c3a',2);ellipse(c,4,-13,2,2,'#eaca85');window(-w*.30,-24);window(w*.30,-24)}
 c.restore()}
function path(c,x,y,w,h){rr(c,x,y,w,h,3,'#e7d0a5','#ae956d',1.3);grain(c,x,y,w,h,'#ad8b6570',w*h/60)}
function playground(c,x,y){rr(c,x-90,y-58,180,116,18,'#dec28b','#ac9066',2);crayon(c,x-87,y-55,174,110,'#fae3b77a',170);line(c,[[x-60,y+27],[x-47,y-42],[x-20,y-42],[x-7,y+27]],'#b16d52',5);line(c,[[x-47,y-42],[x-20,y-42]],'#cf8c65',6);line(c,[[x-39,y-40],[x-39,y+4],[x-26,y+4],[x-26,y-40]],'#776754',2.5);line(c,[[x-42,y+6],[x-23,y+6]],'#bd7355',6);poly(c,[[x+18,y+20],[x+40,y-36],[x+53,y-36],[x+29,y+20]],'#8aa9af','#577b88',2);line(c,[[x+54,y-36],[x+77,y+22]],'#8b6847',5);for(let k=0;k<5;k++)line(c,[[x+50+k*5,y-30+k*12],[x+59+k*5,y-30+k*12]],'#9c7651',3);text(c,'PLAY PARK',x,y+76,18,'#6a8150')}
function pond(c,x,y){let pts=[];for(let j=0;j<28;j++){let t=j/28*Math.PI*2,r=1+.08*Math.sin(j*1.7);pts.push([x+90*Math.cos(t)*r,y+59*Math.sin(t)*r])}poly(c,pts.map(([x,y])=>[x+5,y+5]),'#9da97b',null);poly(c,pts,'#82b9c0','#628b91',3);c.save();c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();crayon(c,x-95,y-62,190,124,'#dbefe680',220);for(let j=0;j<8;j++){let u=x-61+rnd()*112,v=y-36+rnd()*70;line(c,[[u,v],[u+10,v-2],[u+22,v]],'#e4e9d1',2)}c.restore();for(let i=0;i<5;i++)line(c,[[x-70+i*6,y+48],[x-76+i*6,y+31]],'#6c8a48',2)}
function drawLand(){a.fillStyle='#bed096';a.fillRect(0,0,W,H);crayon(a,0,0,W,H,'#76965347',8500);crayon(a,0,0,W,H,'#eff0bd50',6400);
 // patchwork lots
 for(let j=0;j<Y.length-1;j++)for(let i=0;i<X.length-1;i++){let x=X[i]+65,y=Y[j]+65,w=X[i+1]-X[i]-130,h=Y[j+1]-Y[j]-130;rr(a,x+3,y+4,w,h,13,'#95ac71',null);rr(a,x,y,w,h,12,['#cbd69c','#b4ca8a','#d0d69a','#c2d194'][(i+j*2)%4],'#9bad74',1.5);crayon(a,x+4,y+4,w-8,h-8,'#f8efb94b',360)}
 // street border and asphalt using single combined strokes for intersections
 function roads(stroke,width){a.strokeStyle=stroke;a.lineWidth=width;a.lineCap='round';for(let [u,v] of edges){a.beginPath();a.moveTo(nodes[u].x,nodes[u].y);a.lineTo(nodes[v].x,nodes[v].y);a.stroke()}}
 roads('#8d9067',R+15);roads('#e5cba0',R+9);roads('#8a9191',R);roads('#a1a6a0',R-7); // asphalt pencil texture clipped to roads
 a.save();a.beginPath();for(let [u,v] of edges){let p=nodes[u],q=nodes[v];a.rect(Math.min(p.x,q.x)-R/2+5,Math.min(p.y,q.y)-R/2+5,Math.abs(p.x-q.x)+R-10,Math.abs(p.y-q.y)+R-10)}a.clip();crayon(a,0,0,W,H,'#646e6c37',10000);crayon(a,0,0,W,H,'#e7e7d477',5300);a.restore();
 for(let [u,v,d] of edges){let p=nodes[u],q=nodes[v],len=Math.hypot(q.x-p.x,q.y-p.y);for(let t=60;t<len-55;t+=43){let z=t/len,xx=p.x+(q.x-p.x)*z,yy=p.y+(q.y-p.y)*z;line(a,[[xx,yy],[xx+(d==='E'?19:0),yy+(d==='S'?19:0)]],'#ede4c2',3.8)}}
 // A marked drop-off bay right in front of the school entrance.
 const s=nodes[school];
 a.save();a.setLineDash([8,5]);rr(a,s.x-62,s.y-35,124,70,7,'#9bb1b2','#4b869c',2.6);a.restore();
 line(a,[[s.x-61,s.y-40],[s.x+61,s.y-40]],'#62a3b8',6);
 text(a,'BUS DROP-OFF',s.x,s.y+27,11,'#426c7b');
 // houses and park in town blocks
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){let x=(X[i]+X[i+1])/2,y=(Y[j]+Y[j+1])/2;
  if(i===3&&j===0){
   // Connect the existing front walkway directly to the new bus bay.
   rr(a,x-26,y+83,52,Y[1]-R/2-(y+83),3,'#e7d0a5','#ae956d',1.3);
   path(a,x-26,y+18,52,72);
   building(a,x,y+18,190,60,'#e1bd81','#789bae','school');
   bush(a,x-92,y+52);bush(a,x+92,y+52);
   for(let k=0;k<8;k++)if(k!==3&&k!==4)flower(a,x-92+k*26,y+72,'#e38a7a');
   continue
  }
  if(i===1&&j===1){pond(a,x,y-10);tree(a,x-94,y+43,.9,3);tree(a,x+86,y+36,1,0);text(a,'DUCK POND',x,y+81,17,'#68844e');continue}
  if(i===2&&j===1){playground(a,x,y-12);tree(a,x-110,y+57,.8,1);tree(a,x+111,y+47,.9,2);continue}
  let offset=((i*2+j)%3-1)*12;path(a,x-15,y+10,30,77);building(a,x+offset,y+15,102,60,colors[(i+j*3)%colors.length],['#b87459','#898aab','#789586','#bb9164'][(i*3+j)%4]);tree(a,x-83,y+44,.87+ rnd()*.25,i+j);tree(a,x+88,y-22,.82,i+2*j);bush(a,x+64,y+61);bush(a,x-45,y-46,.8);for(let k=0;k<12;k++)flower(a,x-80+rnd()*166,y+50+rnd()*26,['#e38a7a','#faf0c5','#c68eaf'][k%3]);
  if(i===0||j===2){line(a,[[x-76,y+85],[x+75,y+85]],'#f6e8c9',4);for(let k=0;k<10;k++)line(a,[[x-76+k*17,y+76],[x-76+k*17,y+91]],'#e8d9b6',5)}
 }
 // outer cardboard landscape and school
 for(let x=60;x<W-40;x+=125){if(x>1400)continue;tree(a,x,89,.8+rnd()*.4,Math.floor(rnd()*4));if(x%2)flower(a,x+22,93,'#f0c758')}
 for(let y=235;y<H-80;y+=135){tree(a,76,y,1+rnd()*.3,1);tree(a,1731,y,.9+rnd()*.3,2)}
 for(let x=100;x<W-60;x+=125){tree(a,x,1267,.9+rnd()*.2,3);flower(a,x+29,1251,'#f5e4aa')}
 // school at far NE in lot above/below road. move facade near intersection
 tree(a,1485,94,1.0,3);tree(a,1725,92,1.1,2);
 // colorful street signs and sidewalk squares
 for(let i=0;i<X.length;i++){let x=X[i];line(a,[[x+54,1170],[x+54,1143]],'#86684a',3);rr(a,x+20,1134,69,19,3,'#f0d6a0','#8a6b47',1.4);text(a,['MAPLE','BIRCH','ELM','OAK','PINE'][i],x+54,1144,10)}
 // textured paper border
 a.strokeStyle='#9eac70';a.lineWidth=9;a.strokeRect(4,4,W-8,H-8)
}
let state,inputs=new Map(),active=null,gesture=null,muted=false,audio=null,toastT=0,raf=0,last=0,lastDriveMotion=-Infinity,cam={x:0,y:0},vw=1,vh=1,zoom=.9,pxRatio=1;
const passengerHud=document.getElementById('passengerHud'),drivingActions=document.getElementById('drivingActions'),dots=document.getElementById('dots'), count=document.getElementById('count'), objective=document.getElementById('objective'), toast=document.getElementById('toast'), modal=document.getElementById('modal');

function reset(){standardDoorUntil=0;if(isFarmPilot())farmResetTransient();if(isCityPilot())cityResetTransient();if(isWoodPilot())woodResetTransient();if(isFestPilot())festResetTransient();if(isWinterPilot())winterResetTransient();if(isSuburbPilot())suburbResetTransient();if(isTownPilot())townResetTransient();if(isCloudPilot())cloudResetTransient();lastDriveMotion=-Infinity;passengerHud.classList.remove('driving');drivingActions.classList.remove('driving');state={node:config.spawnNode??id(...config.spawn),from:null,to:null,t:0,dir:config.spawnDir??'W',got:new Set(),done:false,pulse:0,route:[],target:null,escort:null,followTrail:[],followPoint:null};inputs.clear();active=null;gesture=null;modal.classList.remove('show');toast.classList.remove('show');document.querySelectorAll('.dir').forEach(b=>b.classList.remove('active'));updateObjective();let p=position();cam.x=p.x;cam.y=p.y;draw(0)}
function position(){if(state.from==null)return nodes[state.node];return edgePoint(state.from,state.to,state.t)}
// Use actual road distance, not the number of junctions: otherwise an
// outside loop with fewer junctions could send the player on a long detour.
function bfs(start,target){
 const pending=new Set([start]),dist=new Map([[start,0]]),parents=new Map([[start,null]]);
 while(pending.size){
  let n=null,best=Infinity;for(const q of pending){const d=dist.get(q);if(d<best){best=d;n=q}}
  pending.delete(n);
  if(n===target){const path=[];while(n!=null){path.unshift(n);n=parents.get(n)}return path}
  for(const q of Object.values(nodes[n].adj)){const next=best+edgeLength(n,q);if(next<(dist.get(q)??Infinity)){dist.set(q,next);parents.set(q,n);pending.add(q)}}
 }
 return [];
}
function routeDistance(route){return route.length?route.slice(1).reduce((sum,n,i)=>sum+edgeLength(route[i],n),0):Infinity}
// Each progress portrait is a miniature copy of the actual roadside sprite.
// A blue ring identifies the next pickup; a check identifies collected riders.
function drawPassengerPortraits(){
 if(isZoo()||freeDrive)return;
 [...dots.children].forEach((el,i)=>{
  const cv=el.querySelector('canvas');if(!cv||!stops[i])return;
  const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);
  const s=stops[i];
  if(isAtlantis()){
   if(!atlSprite(c,s.sprite,cv.width/2,cv.height-3,51,60,s.dx<0,'bottom'))text(c,'🧜',cv.width/2,cv.height/2,43);
  }else if(isCloudPilot())cloudRider(c,s,cv.width/2,cv.height-3,52,62,{bottom:true});else drawPassengerFigure(c,s,i,cv.width/2,cv.height-3,.57,(config.kidOffsets?.[i]?.[0]??0)<0);
 });
}
function buildPassengerRoster(){
 dots.replaceChildren();if(freeDrive)return;
 for(const [i,s] of stops.entries()){
  const el=document.createElement('i');el.title=s.name;
  if(isZoo()){
   el.className='kid-dot zoo-dot';el.setAttribute('aria-hidden','true');
   el.style.setProperty('--kid',s.color);
  }else{
   el.className='kid-dot passenger-portrait';el.setAttribute('role','img');el.setAttribute('aria-label',s.name+' waiting');
   const cv=document.createElement('canvas');cv.width=56;cv.height=66;cv.setAttribute('aria-hidden','true');el.append(cv);
  }
  dots.append(el);
 }
 drawPassengerPortraits();
}
function syncPassengerRoster(){
 [...dots.children].forEach((el,i)=>{
  const collected=state.got.has(i),next=!collected&&state.target===stops[i]?.node;
  el.classList.toggle('on',collected);el.classList.toggle('next',next);
  el.setAttribute('aria-label',stops[i].name+(collected?' aboard':next?' — next pickup':' waiting'));
 });
}
function updateObjective(){if(isZoo()){zooUpdateObjective();return}if(freeDrive){state.target=null;state.route=[];objective.textContent=isAtlantis()?'Explore Atlantis at your own pace!':isCloudPilot()?'Explore the floating gardens at your own pace!':'Take any road and explore!';count.textContent='Free drive';return}let available=stops.filter((s,i)=>!state.got.has(i));let start=state.from==null?state.node:(state.t>.5?state.to:state.from);if(!available.length){state.target=school;state.route=bfs(start,school);objective.textContent=isAtlantis()?'Everyone is aboard! Swim to the royal palace.':config.theme==='holiday'?'All holiday friends aboard! Drive to Holiday School.':isCloudPilot()?'All sky friends aboard! Fly to Cloudtop Academy.':'Everyone is aboard! Drive to the front of the school.'}else{available.sort((a,b)=>routeDistance(bfs(start,a.node))-routeDistance(bfs(start,b.node)));state.target=available[0].node;state.route=bfs(start,state.target);objective.textContent='Next stop: '+available[0].name+'! Follow the blue trail.'}count.textContent=state.got.size+' / '+stops.length+(isAtlantis()?' riders':(config.theme==='holiday'||isCloudPilot())?' friends':' kids');syncPassengerRoster()}
function notify(s){toast.textContent=s;toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),2200)}
function chime(win=false){if(muted||(isFarmPilot()&&!farmPrefs.effects)||(isCityPilot()&&!cityPrefs.effects)||(isWoodPilot()&&!woodPrefs.effects)||(isFestPilot()&&!festPrefs.effects)||(isWinterPilot()&&!winterPrefs.effects)||(isSuburbPilot()&&!suburbPrefs.effects)||(isTownPilot()&&!townPrefs.effects)||(isCloudPilot()&&!cloudPrefs.effects))return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();[523,659,784,...(win?[1047]:[])].forEach((freq,i)=>{let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.11;o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.10*(isFarmPilot()?farmPrefs.effects/100:isCityPilot()?cityPrefs.effects/100:isWoodPilot()?woodPrefs.effects/100:isFestPilot()?festPrefs.effects/100:isWinterPilot()?winterPrefs.effects/100:isSuburbPilot()?suburbPrefs.effects/100:isTownPilot()?townPrefs.effects/100:isCloudPilot()?cloudPrefs.effects/100:1),t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.23);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.25)})}catch(e){}}
function arrive(n){if(isZoo()){zooArrive(n);return}if(freeDrive)return;for(let i=0;i<stops.length;i++)if(stops[i].node===n&&!state.got.has(i)){state.got.add(i);if(!isCloudPilot()&&!isAtlantis())standardDoorUntil=performance.now()/1000+2.5;if(isFarmPilot())farmBoard(i);else if(isCityPilot())cityBoard(i);else if(isWoodPilot())woodBoard(i);else if(isFestPilot())festBoard(i);else if(isWinterPilot())winterBoard(i);else if(isSuburbPilot())suburbBoard(i);else if(isTownPilot())townBoard(i);else if(isCloudPilot())cloudBoard(i);notify(stops[i].name+(isAtlantis()?' is on the turtle!':' is on the bus!'));chime()}if(n===school&&state.got.size===stops.length){state.done=true;inputs.clear();active=null;gesture=null;showInput();if(isFarmPilot()){farmClearTrip();farmFinish();}else if(isCityPilot()){cityClearTrip();cityFinish();}else if(isWoodPilot()){woodClearTrip();woodFinish();}else if(isFestPilot()){festClearTrip();festFinish();}else if(isWinterPilot()){winterClearTrip();winterFinish();}else if(isSuburbPilot()){suburbClearTrip();suburbFinish();}else if(isTownPilot()){townClearTrip();townFinish();}else if(isCloudPilot()){cloudClearTrip();cloudFinish();}else{completeLevel();modal.classList.add('show');chime(true);document.getElementById('winHome').focus()}}updateObjective()}
// A graph node can be a real junction, a pickup, or just a hidden point
// used to trace a road/bridge. Only the first two (and actual road ends)
// are meaningful places for a quick tap to finish.
function beginRoad(dir){
 const next=nodes[state.node].adj[dir];
 if(next==null)return false;
 state.from=state.node;state.to=next;state.t=0;state.dir=dir;
 return true;
}
function move(dt){
 if(state.done||!active||bookOpen)return;
 let budget=(isAtlantis()?235:255)*dt,guard=0;
 while(budget>0&&guard++<8){
  if(state.from==null&&!beginRoad(active)){
   // A missing direction is not a collision or rebound.
   if(!inputs.size)active=null;
   break;
  }
  // Reverse only when the driver explicitly asks for the opposite direction.
  if(active===opp[state.dir]){
   [state.from,state.to]=[state.to,state.from];
   state.t=1-state.t;state.dir=active;
  }
  const len=edgeLength(state.from,state.to);
  const distance=(1-state.t)*len;
  if(budget+1e-7<distance){state.t+=budget/len;break;}
  budget=Math.max(0,budget-distance);
  state.node=state.to;state.from=null;state.to=null;state.t=0;
  const before=state.got.size,escortBefore=state.escort;
  arrive(state.node);
  if(state.done)break;
  const travelled=state.dir, n=nodes[state.node];
  // Exclude the road we just drove in on. Two or more ways onward
  // require a choice, one is a simple continuation (straight or bent).
  const onward=Object.keys(n.adj).filter(d=>d!==opp[travelled]);
  if(inputs.size){
   // Holding an arrow still drives through successive intersections.
   // If a perpendicular turn is queued at a hidden straight waypoint,
   // carry on to the next junction instead of stopping in mid-street.
   if(n.adj[active]!=null)continue;
   if(onward.length===1&&(onward[0]===travelled||isAtlantis()||isFarmPilot()||isCityPilot()||isWoodPilot()||isFestPilot()||isWinterPilot()||isSuburbPilot()||isTownPilot()||isCloudPilot())){
    // Atlantis channels have real bends. Continue along a single open
    // channel while held rather than treating the bend like a blocked road.
    active=onward[0];beginRoad(active);continue;
   }
   break;
  }
  const pickedUp=state.got.size>before||(isZoo()&&state.escort!==escortBefore);
  if(pickedUp||state.node===school||onward.length===0){
   active=null;break;
  }
  if(onward.length>1){
   // A deliberate turn tapped while moving is honored at this junction.
   // Otherwise stop here and let the child choose the next direction.
   if(active!==travelled&&onward.includes(active))continue;
   active=null;break;
  }
  // A single way forward is not an intersection. Skip straight tracing
  // points, and follow an unbranched corner without another button press.
  // Keep a queued perpendicular turn across a straight segment, but don't
  // let an old direction cause an unintended U-turn after a forced bend.
  const only=onward[0];
  if(active===travelled||active===only||only!==travelled)active=only;
  beginRoad(only);
 }
}
function child(c,x,y,col,bob){c.save();c.translate(x,y+bob);ellipse(c,5,3,14,5,'#715b4270');line(c,[[-4,-11],[-7,0]],'#554e45',5);line(c,[[4,-11],[7,0]],'#554e45',5);rr(c,-11,-27,22,19,5,col,'#795e49',1.8);line(c,[[-10,-23],[-15,-14]],'#e9b58a',4);line(c,[[11,-23],[16,-16]],'#e9b58a',4);ellipse(c,0,-35,11,13,'#e5b182','#80583e',1.5);poly(c,[[-10,-36],[-11,-43],[-5,-49],[5,-48],[12,-42],[10,-35],[3,-40],[-2,-38],[-6,-42]],'#694f3b','#694f3b',1);ellipse(c,-4,-35,1.5,1.7,'#533f35');ellipse(c,4,-35,1.5,1.7,'#533f35');line(c,[[-3,-30],[0,-28],[4,-31]],'#a96952',1.5);c.restore()}
function marker(c,x,y,type,highlight,t){if((config.art||config.theme==='manhattan')&&type==='kid'){manhattanPickup(c,x,y,highlight,t);return}let color=type==='school'?'#58a2b9':'#e5826d',border=type==='school'?'#45778b':'#9d5b4e';ellipse(c,x,y,25+Math.sin(t*3)*3,25+Math.sin(t*3)*3,highlight?'#fff1ba77':'#ffefd04b',highlight?'#fff4b4':'#f1d6bf',highlight?3:1.5);rr(c,x-13,y-15,26,25,7,color,border,2);poly(c,[[x-5,y+8],[x,y+17],[x+5,y+8]],color,border,1.4);text(c,type==='school'?'S':'!',x,y-2,18,'#fff4d6')}
// Same approved Blender bus used by Farm, shared by the six traditional bus levels.
let standardDoorUntil=0;
function drawStandardBlenderBus(c,p,t,opts){
 const heading=p.angle??opts.heading??{N:-Math.PI/2,S:Math.PI/2,E:0,W:Math.PI}[state.dir];
 const moving=!!(state.from!=null&&active&&opts.motion),vertical=Math.abs(Math.sin(heading))>.72;
 const spriteIndex=((Math.round(heading/(Math.PI/4)))%8+8)%8;
 if(!farmBlenderSprites[spriteIndex])return false;
 const bob=moving?Math.sin(t*13)*1.1+Math.sin(t*7)*.45:0;
 c.save();c.translate(p.x,p.y+bob);
 if(opts.color!=='yellow')c.filter=opts.color==='red'?'hue-rotate(315deg) saturate(1.12)':opts.altFilter;
 ellipse(c,0,5,vertical?27:55,vertical?48:23,'#514b3638');
 const ok=farmBlenderBus(c,spriteIndex,134,121,{moving,t,heading,boarding:performance.now()/1000<standardDoorUntil,riders:[...state.got].slice(-5)});
 c.restore();return ok;
}
function bus(c,p,t){if(drawStandardBlenderBus(c,p,t,{color:'yellow',motion:!farmReduced?.matches}))return;if((config.art||config.theme==='manhattan')&&manhattanBus(c,p,state.dir))return;let angle=p.angle??{E:0,S:Math.PI/2,W:Math.PI,N:-Math.PI/2}[state.dir];c.save();c.translate(p.x,p.y);c.rotate(angle);
 rr(c,-35,-14+5,74,35,9,'#514b36a0',null);for(let x of [-21,23]){rr(c,x-6,-21,13,8,3,'#434740','#292e2b',1);rr(c,x-6,13,13,8,3,'#434740','#292e2b',1)}
 rr(c,-37,-17,74,34,7,'#df9e2c','#76582f',2.4);rr(c,-34,-13,68,26,5,'#f6ca4b','#b77e2e',2);rr(c,24,-12,9,24,3,'#5d9da9','#547077',1.5);rr(c,-31,-12,7,24,2,'#c7d8cc','#7f8f78',1);for(let i=0;i<5;i++){rr(c,-19+i*8,-16,6,6,1.3,'#76a6ad','#617c79',1);rr(c,-19+i*8,10,6,6,1.3,'#76a6ad','#617c79',1)}line(c,[[-33,-8],[22,-8]],'#ac782f',1.8);line(c,[[-33,8],[22,8]],'#ac782f',1.8);c.save();if(state.dir==='W'||state.dir==='N')c.rotate(Math.PI);text(c,'SCHOOL BUS',0,0,8,'#695126');c.restore();ellipse(c,34,-12,3,3,'#fff2bb');ellipse(c,34,12,3,3,'#fff2bb');ellipse(c,-35,-11,3,3,'#c76552');ellipse(c,-35,11,3,3,'#c76552');c.restore()}
function routePoints(){
 if(freeDrive||state.target==null)return [];
 const p=position();
 let r,partial=[];
 if(state.from==null)r=state.route;
 else{
  const a=bfs(state.from,state.target),b=bfs(state.to,state.target);
  const length=r=>r.slice(1).reduce((sum,n,i)=>sum+edgeLength(r[i],n),0);
  const edge=edgeLength(state.from,state.to);
  const viaFrom=length(a)+edge*state.t<length(b)+edge*(1-state.t);
  r=viaFrom?a:b;
  partial=[p];
  for(let i=1;i<=12;i++){
   let t=viaFrom?state.t*(1-i/12):state.t+(1-state.t)*i/12;
   partial.push(edgePoint(state.from,state.to,t));
  }
 }
 const points=partial.length?partial:[nodes[r[0]]];
 for(let i=0;i<r.length-1;i++)points.push(...edgePath(r[i],r[i+1]).slice(1));
 return points;
}
function drawRoute(c,scale=1){let r=routePoints();if(r.length<2)return;c.save();
 if((config.art||config.theme==='manhattan')&&scale===1){
  c.setLineDash([20,14]);const pts=r.map(p=>[p.x,p.y]);line(c,pts,'#fff6df',11);line(c,pts,'#2a9ec9',6.5);
 }else{c.setLineDash([8/scale,10/scale]);line(c,r.map(p=>[p.x,p.y]),'#4389a9',4/scale)}
 c.restore()
}
function resize(){let r=canvas.getBoundingClientRect();vw=r.width;vh=r.height;pxRatio=Math.min(devicePixelRatio||1,2);canvas.width=vw*pxRatio;canvas.height=vh*pxRatio;zoom=clamp(Math.min(vw/770,vh/570),.55,1.12);if(vw<550)zoom=clamp(vw/620,.58,.85);
 if(config.art||config.theme==='manhattan')zoom=Math.max(.60,vw/(config.ring?.baseW??W),vh/(config.ring?.baseH??H));
 if(isCloudPilot())zoom=clamp(Math.min(vw/1350,vh/930)*.81,.60,.88);
 draw(0)
}
function cameraOffset(){
 let hx=vw/2/zoom,hy=vh/2/zoom;
 if(config.ring||isZoo()){
  // Near the paper edge, allow a little tabletop to show so the bus
  // doesn't disappear behind the centered arrows, counter or minimap.
  const grow=d=>clamp((240-d)/145,0,1);
  const side=Math.min(78,vw*.15)/zoom,upper=Math.min(112,vh*.17)/zoom,lower=Math.min(168,vh*.24)/zoom;
  return {left:clamp(cam.x-hx,-side*grow(cam.x),Math.max(0,W-2*hx)+side*grow(W-cam.x)),
   top:clamp(cam.y-hy,-upper*grow(cam.y),Math.max(0,H-2*hy)+lower*grow(H-cam.y))};
 }
 return {left:clamp(cam.x-hx,0,Math.max(0,W-2*hx)),
  top:(config.art||config.theme==='manhattan')?clamp(cam.y-hy,0,Math.max(0,H-2*hy)):clamp(cam.y-hy,-Math.min(175,vh*.29)/zoom,Math.max(0,H-2*hy)+Math.min(85,vh*.12)/zoom)};
}
function drawMap(){if(mapPanel.hidden)return;if(isZoo()){drawZooMini();return}mc.clearRect(0,0,mini.width,mini.height);mc.save();mc.scale(mini.width/W,mini.height/H);mc.fillStyle=config.palette[0];mc.fillRect(0,0,W,H);if(isAtlantis()||isFarmPilot()||isCityPilot()||isWoodPilot()||isFestPilot()||isWinterPilot()||isSuburbPilot()||isTownPilot()||isCloudPilot()){mc.save();if(isCloudPilot())cloudBackdrop(mc);mc.globalAlpha=.8;mc.drawImage(land,0,0,W,H);mc.restore()}else if(config.art)artMiniDistricts(mc);else if(config.theme==='holiday')holidayDistricts(mc,false);else if(config.theme==='manhattan')manhattanMiniDistricts(mc);for(let [u,v] of edges){let p=nodes[u],q=nodes[v];line(mc,edgePath(u,v).map(p=>[p.x,p.y]),isCloudPilot()?'#fce9b7bb':isAtlantis()?'#b7e9e5':isWinterPilot()?'#b5d9e288':isTownPilot()?'#d6d6cd88':(isFarmPilot()||isWoodPilot()||isFestPilot()||isWinterPilot()||isSuburbPilot()||isTownPilot())?'#c29a6677':isCityPilot()?'#d6d6cd88':'#8a938e',(isCityPilot()||isFarmPilot()||isWoodPilot()||isFestPilot()||isWinterPilot()||isSuburbPilot()||isTownPilot()||isCloudPilot())?R*.37:R)}drawRoute(mc,.2);for(let i=0;i<stops.length;i++){if(freeDrive||state.got.has(i))continue;let p=nodes[stops[i].node];ellipse(mc,p.x,p.y,35,35,config.theme==='holiday'?stops[i].color:'#e5826d','#984d43',6)}let s=nodes[school];rr(mc,s.x-35,s.y-35,70,70,5,'#5aa4b9','#407281',5);let p=position();let {left,top}=cameraOffset();mc.strokeStyle='#fff4d6';mc.lineWidth=8;const vx=Math.max(0,left),vy=Math.max(0,top);mc.strokeRect(vx,vy,Math.max(0,Math.min(W,left+vw/zoom)-vx),Math.max(0,Math.min(H,top+vh/zoom)-vy));mc.save();mc.translate(p.x,p.y);mc.rotate(p.angle??{E:0,W:Math.PI,N:-Math.PI/2,S:Math.PI/2}[state.dir]);poly(mc,[[48,0],[-28,-30],[-14,0],[-28,30]],'#ffd065','#805b26',5);mc.restore();mc.restore()}
function draw(t){if(!state||!vw)return;let p=position();let {left:ox,top:oy}=cameraOffset();ctx.setTransform(pxRatio,0,0,pxRatio,0,0);ctx.fillStyle=isAtlantis()?'#208a9e':'#d9c69f';ctx.fillRect(0,0,vw,vh);ctx.save();ctx.scale(zoom,zoom);ctx.translate(-ox,-oy);if(isCloudPilot())drawCloudSky(ctx,t);else{ctx.fillStyle='#9c8868';ctx.fillRect(5,7,W,H)}ctx.drawImage(land,0,0);if(isZoo())drawZooAtmosphere(ctx,t);if(isAtlantis())drawAtlantisAtmosphere(ctx,t);if(isFarmPilot())drawFarmAtmosphere(ctx,t);if(isCityPilot())drawCityAtmosphere(ctx,t);if(isWoodPilot())drawWoodAtmosphere(ctx,t);if(isFestPilot())drawFestAtmosphere(ctx,t);if(isWinterPilot())drawWinterAtmosphere(ctx,t);if(isSuburbPilot())drawSuburbAtmosphere(ctx,t);if(isTownPilot())drawTownAtmosphere(ctx,t);if(isCloudPilot())drawCloudAtmosphere(ctx,t);drawRoute(ctx,1);if(isAtlantis()){drawAtlantisWorld(ctx,p,t);ctx.restore();drawGesture(ctx);drawMap();return;}if(isZoo()){drawZooWorld(ctx,p,t);ctx.restore();drawGesture(ctx);drawMap();return;}if(isFarmPilot()){drawFarmWorld(ctx,p,t);ctx.restore();drawGesture(ctx);drawMap();return;}if(isCityPilot()){drawCityWorld(ctx,p,t);ctx.restore();drawGesture(ctx);drawMap();return;}if(isWoodPilot()){drawWoodWorld(ctx,p,t);ctx.restore();drawGesture(ctx);drawMap();return;}if(isFestPilot()){drawFestWorld(ctx,p,t);ctx.restore();drawGesture(ctx);drawMap();return;}if(isWinterPilot()){drawWinterWorld(ctx,p,t);ctx.restore();drawGesture(ctx);drawMap();return;}if(isSuburbPilot()){drawSuburbWorld(ctx,p,t);ctx.restore();drawGesture(ctx);drawMap();return;}if(isTownPilot()){drawTownWorld(ctx,p,t);ctx.restore();drawGesture(ctx);drawMap();return;}if(isCloudPilot()){drawCloudWorld(ctx,p,t);ctx.restore();drawGesture(ctx);drawMap();return;}let s=nodes[school];marker(ctx,s.x,s.y,'school',state.target===school,t);
 for(let i=0;i<stops.length;i++){if(freeDrive||state.got.has(i))continue;let st=stops[i],q=nodes[st.node],isTarget=state.target===st.node;marker(ctx,q.x,q.y,'kid',isTarget,t);if(config.art||config.theme==='manhattan'){artChild(ctx,q,st,i,t)}else if(st.type){holidayCharacter(ctx,st.type,q.x+59,q.y-10,.94,Math.sin(t*3+i)*2);let labelWidth=Math.max(58,st.name.length*7+15);rr(ctx,q.x+59-labelWidth/2,q.y-119,labelWidth,20,4,'#fff1d1','#a68b65',1.5);text(ctx,st.name,q.x+59,q.y-109,13,'#684e39')}else{child(ctx,q.x+55,q.y-13,st.color,Math.sin(t*3+i)*2);let labelWidth=Math.max(52,st.name.length*7+12);rr(ctx,q.x+55-labelWidth/2,q.y-72,labelWidth,16,4,'#fff1d1','#a68b65',1.2);text(ctx,st.name,q.x+55,q.y-64,12,'#684e39')}}
 bus(ctx,p,t);ctx.restore();if(config.theme==='winter')drawSnow(ctx,t);drawGesture(ctx);drawMap()}
function loop(time){
 const dt=Math.min(Math.max((time-last)/1000||0,0),.1);last=time;
 const before=position();
 move(dt);
 const p=position();
 if(isZoo()&&!bookOpen&&!state.done)zooFollow(p);if(isFarmPilot())farmTick(time/1000);if(isCityPilot())cityTick(time/1000);if(isWoodPilot())woodTick(time/1000);if(isFestPilot())festTick(time/1000);if(isWinterPilot())winterTick(time/1000);if(isSuburbPilot())suburbTick(time/1000);if(isTownPilot())townTick(time/1000);if(isCloudPilot())cloudTick(time/1000);
 // Fade the complete counter only while the bus is actually moving. Brief
 // grace through intersections prevents flicker; a blocked or parked bus restores it.
 if(!bookOpen&&!state.done&&Math.hypot(p.x-before.x,p.y-before.y)>.1)lastDriveMotion=time;
 const driving=!bookOpen&&!state.done&&time-lastDriveMotion<160;
 passengerHud.classList.toggle('driving',driving);
 drivingActions.classList.toggle('driving',driving);
 // Lock the camera to the bus rather than letting it catch up afterward.
 cam.x=p.x;cam.y=isCloudPilot()?cloudFinalCameraY(p):p.y;
 draw(time/1000);raf=requestAnimationFrame(loop);
}
const buttons=[...document.querySelectorAll('.dir')];
function showInput(){buttons.forEach(b=>b.classList.toggle('active',[...inputs.values()].includes(b.dataset.dir)&&b.dataset.dir===active))}
function press(d,source=d){
 if(state.done||bookOpen)return;
 if(inputs.get(source)===d)return;
 inputs.delete(source);inputs.set(source,d);active=d;
 showInput();
}
function release(source){
 if(!inputs.delete(source))return;
 if(inputs.size)active=[...inputs.values()].at(-1);
 // With no held inputs, continue to the next real stopping point.
 showInput();
}
function cancelAll(){inputs.clear();active=null;gesture=null;showInput()}
const keymap={ArrowUp:'N',ArrowDown:'S',ArrowLeft:'W',ArrowRight:'E',w:'N',s:'S',a:'W',d:'E'};
window.addEventListener('keydown',e=>{if(bookOpen)return;const d=keymap[e.key]||keymap[e.key.toLowerCase()];if(d){e.preventDefault();if(!e.repeat)press(d,'key:'+e.code)}});
window.addEventListener('keyup',e=>{const d=keymap[e.key]||keymap[e.key.toLowerCase()];if(d){e.preventDefault();release('key:'+e.code)}});
window.addEventListener('blur',cancelAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAll()});
// Touch events are deliberately handled independently of pointer capture:
// mobile Safari / embedded webviews sometimes cancel a captured pointer during
// a long press.  Cancel default touch gestures and keep the finger's input
// active until that specific touch ends.
for(const b of buttons){
 b.addEventListener('contextmenu',e=>e.preventDefault());
 b.addEventListener('touchstart',e=>{
  e.preventDefault();
  for(const t of e.changedTouches)press(b.dataset.dir,'touch:'+t.identifier);
 },{passive:false});
 b.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||e.button!==0)return;
  e.preventDefault();
  press(b.dataset.dir,'pointer:'+e.pointerId);
  try{b.setPointerCapture(e.pointerId)}catch(_){}
 });
 b.addEventListener('lostpointercapture',e=>release('pointer:'+e.pointerId));
 b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)press(b.dataset.dir,'button:'+e.code)}});
 b.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();release('button:'+e.code)}});
}
window.addEventListener('touchmove',e=>{
 for(const t of e.changedTouches){
  const source='touch:'+t.identifier;
  if(!inputs.has(source))continue;
  e.preventDefault();
  const button=document.elementFromPoint(t.clientX,t.clientY)?.closest('.dir');
  if(button)press(button.dataset.dir,source);
 }
},{passive:false});
for(const event of ['touchend','touchcancel'])window.addEventListener(event,e=>{
 for(const t of e.changedTouches)if(inputs.has('touch:'+t.identifier)){
  if(e.cancelable)e.preventDefault();
  release('touch:'+t.identifier);
 }
},{passive:false});
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>release('pointer:'+e.pointerId));
// Drag anywhere on the playfield: the point under the finger becomes a
// temporary steering stick.  Moving the finger changes direction, holding
// it off-center keeps driving; a quick swipe drives to a meaningful stop.
const GESTURE_DEADZONE=10, GESTURE_RADIUS=28;
function localPoint(x,y){const r=canvas.getBoundingClientRect();return {x:x-r.left,y:y-r.top}}
function beginGesture(source,x,y){
 if(state.done||bookOpen||gesture)return false;
 const p=localPoint(x,y);
 gesture={source,originX:p.x,originY:p.y,x:p.x,y:p.y,dir:null,moved:false};
 return true;
}
function updateGesture(source,x,y){
 if(!gesture||gesture.source!==source||state.done)return false;
 const g=gesture,p=localPoint(x,y);
 g.x=p.x;g.y=p.y;
 let dx=g.x-g.originX,dy=g.y-g.originY,dist=Math.hypot(dx,dy);
 if(dist<GESTURE_DEADZONE){
  if(g.dir){release(source);if(!inputs.size)active=null;g.dir=null}
  return true;
 }
 g.moved=true;
 // A little angular hysteresis filters shaky fingers near the diagonals.
 const horizontal=g.dir==='E'||g.dir==='W',vertical=g.dir==='N'||g.dir==='S';
 let d;
 if(horizontal&&Math.abs(dx)>Math.abs(dy)*.82)d=dx>0?'E':'W';
 else if(vertical&&Math.abs(dy)>Math.abs(dx)*.82)d=dy>0?'S':'N';
 else d=Math.abs(dx)>Math.abs(dy)?(dx>0?'E':'W'):(dy>0?'S':'N');
 if(isAtlantis()||isFarmPilot()||isCityPilot()||isWoodPilot()||isFestPilot()||isWinterPilot()||isSuburbPilot()||isTownPilot()||isCloudPilot())d=atlSwipeDirection(dx,dy,d);
 if(d!==g.dir||!inputs.has(source)){g.dir=d;press(d,source)}
 // The center follows long drags, so the child can steer another way
 // without having to reach all the way back to the original touch point.
 if(dist>GESTURE_RADIUS){
  g.originX=g.x-dx/dist*GESTURE_RADIUS;
  g.originY=g.y-dy/dist*GESTURE_RADIUS;
 }
 return true;
}
function endGesture(source,cancelled=false){
 if(!gesture||gesture.source!==source)return false;
 const g=gesture;release(source);
 if(cancelled&&!inputs.size)active=null;
 gesture=null;if(isFarmPilot()&&!cancelled&&!g.moved)farmTap(g.x,g.y);if(isCityPilot()&&!cancelled&&!g.moved)cityTap(g.x,g.y);if(isWoodPilot()&&!cancelled&&!g.moved)woodTap(g.x,g.y);if(isFestPilot()&&!cancelled&&!g.moved)festTap(g.x,g.y);if(isWinterPilot()&&!cancelled&&!g.moved)winterTap(g.x,g.y);if(isSuburbPilot()&&!cancelled&&!g.moved)suburbTap(g.x,g.y);if(isTownPilot()&&!cancelled&&!g.moved)townTap(g.x,g.y);if(isCloudPilot()&&!cancelled&&!g.moved)cloudTap(g.x,g.y);
 return true;
}
function drawGesture(c){
 if(!gesture)return;
 const g=gesture,x=g.originX,y=g.originY;
 c.save();c.globalAlpha=.86;
 ellipse(c,x+2,y+3,34,34,'#66533955',null);
 ellipse(c,x,y,33,33,'#fff1cf99','#866f51',2);
 for(const [d,[dx,dy]] of Object.entries(dirs)){
  const a=Math.atan2(dy,dx);
  c.save();c.translate(x+dx*23,y+dy*23);c.rotate(a);
  poly(c,[[-4,-5],[5,0],[-4,5]],g.dir===d?'#b87c23':'#b2a282',null);
  c.restore();
 }
 ellipse(c,g.x,g.y,16,16,g.dir?'#f3c963':'#fff2d5','#927144',2);
 c.restore();
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('touchstart',e=>{
 for(const t of e.changedTouches)if(beginGesture('map-touch:'+t.identifier,t.clientX,t.clientY)){e.preventDefault();break}
},{passive:false});
window.addEventListener('touchmove',e=>{
 for(const t of e.changedTouches)if(updateGesture('map-touch:'+t.identifier,t.clientX,t.clientY)&&e.cancelable)e.preventDefault();
},{passive:false});
for(const event of ['touchend','touchcancel'])window.addEventListener(event,e=>{
 for(const t of e.changedTouches)if(endGesture('map-touch:'+t.identifier,event==='touchcancel')&&e.cancelable)e.preventDefault();
},{passive:false});
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||e.button!==0)return;
 if(beginGesture('map-pointer:'+e.pointerId,e.clientX,e.clientY)){
  e.preventDefault();try{canvas.setPointerCapture(e.pointerId)}catch(_){}
 }
});
window.addEventListener('pointermove',e=>{
 if(updateGesture('map-pointer:'+e.pointerId,e.clientX,e.clientY))e.preventDefault();
});
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>endGesture('map-pointer:'+e.pointerId,event==='pointercancel'));
canvas.addEventListener('lostpointercapture',e=>endGesture('map-pointer:'+e.pointerId,true));
let bookOpen=false,hintPending=true,hintTimer=null,winTimer=null,hasDriven=false,lastCompleted=null;
const steerHint=document.getElementById('steerHint');
function dismissSteerHint(){clearTimeout(hintTimer);hintTimer=null;steerHint.hidden=true;}
function showSteerHint(){
 dismissSteerHint();
 if(bookOpen||state.done){hintPending=true;return;}
 hintPending=false;
 steerHint.hidden=false;
 hintTimer=setTimeout(dismissSteerHint,5000);
}
steerHint.onclick=dismissSteerHint;
// The hint also gets out of the way as soon as the child begins steering.
for(const e of ['pointerdown','touchstart','keydown'])window.addEventListener(e,()=>{
 if(!steerHint.hidden)dismissSteerHint();
},{capture:true,passive:true});
const mapToggle=document.getElementById('mapToggle'),mapPanel=document.getElementById('mapPanel'),mapClose=document.getElementById('mapClose');
function setMapOpen(open,focus=false){mapPanel.hidden=!open;mapToggle.hidden=open;mapToggle.setAttribute('aria-expanded',String(open));if(open){farmCloseJournal();drawMap();if(focus)mapClose.focus()}else if(focus)mapToggle.focus()}
mapToggle.onclick=()=>setMapOpen(true,true);mapClose.onclick=()=>setMapOpen(false,true);
const book=document.getElementById('book'), levelGrid=document.getElementById('levelGrid'), modeBox=document.getElementById('freeMode');
const musicEl=document.getElementById('music'), soundBtn=document.getElementById('sound'), bookSound=document.getElementById('bookSound');
const shell=document.getElementById('homeShell'),homeSettings=document.getElementById('homeSettings'),settingsBtn=document.getElementById('settingsBtn'),resumeBtn=document.getElementById('closeBook'),roadCanvas=document.getElementById('trailRoad');
const levelCards=[];
let earned=new Set();
try{
 const saved=JSON.parse(localStorage.getItem('paperTownStickers')||'[]');
 if(Array.isArray(saved))earned=new Set(saved.filter(n=>Number.isInteger(n)&&n>=0&&n<LEVELS.length));
 muted=localStorage.getItem('paperTownMuted')==='true';
}catch(_){}
function updateSoundButtons(){soundBtn.textContent=muted?'♫ Off':'♫ On';bookSound.textContent=muted?'♫̸':'♫';[soundBtn,bookSound].forEach(b=>{b.setAttribute('aria-pressed',String(!muted))})}
// Quiet Quest is decoded once into a looping Web Audio buffer so the
// musical seam has no media-element seek gap. The native <audio> loop is
// retained as a fallback for browsers that cannot decode the buffer.
musicEl.volume=.35;
const QUIET_QUEST_SECONDS=118.68;
let musicBuffer=null,musicLoad=null,musicSource=null,musicGain=null,
    musicOffset=0,musicStartedAt=0,musicFallback=false;
function fallbackMusic(){
 if(!muted&&!document.hidden&&musicEl.paused)musicEl.play().catch(()=>{});
}
function playMusicBuffer(){
 if(muted||document.hidden||musicFallback||!musicBuffer||musicSource||!audio||audio.state!=='running')return;
 try{
  if(!musicGain){musicGain=audio.createGain();musicGain.gain.value=isCloudPilot()?cloudMusicLevel():isTownPilot()?townMusicLevel():isSuburbPilot()?suburbMusicLevel():isWinterPilot()?winterMusicLevel():isFestPilot()?festMusicLevel():isWoodPilot()?woodMusicLevel():isCityPilot()?cityMusicLevel():isFarmPilot()?farmMusicLevel():.35;musicGain.connect(audio.destination)}
  const source=audio.createBufferSource();
  source.buffer=musicBuffer;source.loop=true;source.loopStart=0;
  // MP3 encoders pad their final frame; use the approved master's length.
  source.loopEnd=Math.min(QUIET_QUEST_SECONDS,musicBuffer.duration);
  source.connect(musicGain);
  musicOffset%=source.loopEnd;musicStartedAt=audio.currentTime;
  source.start(0,musicOffset);musicSource=source;
 }catch(_){musicFallback=true;fallbackMusic()}
}
function pauseMusic(){
 musicEl.pause();
 if(musicSource){
  const source=musicSource;
  musicOffset=(musicOffset+Math.max(0,audio.currentTime-musicStartedAt))%source.loopEnd;
  musicSource=null;
  try{source.stop();source.disconnect()}catch(_){}
 }
}
function startMusic(){
 if(muted||document.hidden)return;
 if(musicFallback){fallbackMusic();return}
 try{
  const AudioCtor=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtor||typeof fetch!=='function')throw Error('Audio buffer not available');
  audio??=new AudioCtor();
  // Resume synchronously in the pointer/touch gesture for iOS autoplay.
  if(audio.state!=='running')audio.resume().then(playMusicBuffer).catch(()=>{});
  else playMusicBuffer();
  if(!musicLoad)musicLoad=fetch(musicEl.src).then(response=>{
   if(!response.ok)throw Error('Music file unavailable');return response.arrayBuffer();
  }).then(bytes=>audio.decodeAudioData(bytes)).then(buffer=>{
   musicBuffer=buffer;playMusicBuffer();
  }).catch(()=>{
   musicFallback=true;fallbackMusic();
  });
 }catch(_){musicFallback=true;fallbackMusic()}
}
function toggleSound(){
 muted=!muted;updateSoundButtons();
 try{localStorage.setItem('paperTownMuted',String(muted))}catch(_){}
 if(muted)pauseMusic();else startMusic();
}
soundBtn.onclick=toggleSound;bookSound.onclick=toggleSound;
for(const e of ['pointerdown','touchstart','click','keydown'])window.addEventListener(e,startMusic,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseMusic();else startMusic()});
updateSoundButtons();
function loadLevel(n,free=false,initial=false){
 if(state&&isFarmPilot())farmSaveTrip();if(state&&isCityPilot())citySaveTrip();if(state&&isWoodPilot())woodSaveTrip();if(state&&isFestPilot())festSaveTrip();if(state&&isWinterPilot())winterSaveTrip();if(state&&isSuburbPilot())suburbSaveTrip();if(state&&isTownPilot())townSaveTrip();if(state&&isCloudPilot())cloudSaveTrip();farmCancelFinish();cityCancelFinish();woodCancelFinish();festCancelFinish();winterCancelFinish();suburbCancelFinish();townCancelFinish();cloudCancelFinish();farmCloseJournal();setMapOpen(false);
 clearTimeout(winTimer);winTimer=null;hasDriven=!initial;
 cancelAll();restoreAtlantisButtons();freeDrive=free;configureMap(n);mini.width=isCloudPilot()?430:isTownPilot()?720:360;mini.height=260;document.getElementById('game').dataset.theme=config.theme;land.width=W;land.height=H;seed=555+n*79;
 if(isZoo())drawZooLand();else if(isAtlantis())drawAtlantisLand();else if(isFarmPilot())drawFarmLand();else if(isWoodPilot())drawWoodLand();else if(isFestPilot())drawFestLand();else if(isWinterPilot())drawWinterLand();else if(isSuburbPilot())drawSuburbLand();else if(isTownPilot())drawTownLand();else if(isCloudPilot())drawCloudLand();else if(config.art)drawArtLand();else if(n===0)drawLand();else if(config.theme==='holiday')drawHolidayLand();else if(config.theme==='manhattan')drawManhattanLand();else drawScenicLand();
 buildPassengerRoster();
 document.getElementById('driveTip').textContent=free?'Explore at your own pace!':isZoo()?'Find an animal, then guide it home!':isAtlantis()?'Follow the blue current through the winding reef channels!':isCloudPilot()?'Follow the blue trail across the skybridges!':'Follow the blue crayon trail to your next stop!';
 document.getElementById('kidsLegend').hidden=free;document.getElementById('pickupLabel').textContent=isZoo()?'Animals':isAtlantis()?'Merfolk':(config.theme==='holiday'||isCloudPilot())?'Friends':'Kids';
 document.getElementById('vehicleLabel').textContent=isZoo()?'Cart':isAtlantis()?'Turtle':isCloudPilot()?'Sky bus':'Bus';document.getElementById('destinationLabel').textContent=isZoo()?'Home':isAtlantis()?'Palace':isCloudPilot()?'Academy':'School';document.getElementById('mapHeading').textContent=isZoo()?'ZOO MAP':isAtlantis()?'OCEAN MAP':isCityPilot()?'MANHATTAN MAP':isWoodPilot()?'WOODLAND MAP':isFestPilot()?'HOLIDAY MAP':isWinterPilot()?'WINTER MAP':isSuburbPilot()?'SUBURBS MAP':isTownPilot()?'DOWNTOWN MAP':isCloudPilot()?'CLOUDTOP MAP':'TOWN MAP';
 passengerHud.setAttribute('aria-label',isZoo()?'Animals returned home':'Passenger progress');canvas.setAttribute('aria-label',isZoo()?'Papercraft zoo driving map. Swipe or drag to guide the animals home.':isAtlantis()?'Papercraft Atlantis. Swipe or drag to steer the sea turtle.':isCloudPilot()?'Floating papercraft islands. Swipe or drag to steer the sky bus.':'Papercraft neighborhood driving map. Swipe or drag to steer the bus.');
 hintPending=true;reset();if(isFarmPilot())farmRestoreTrip();if(isCityPilot())cityRestoreTrip();if(isWoodPilot())woodRestoreTrip();if(isFestPilot())festRestoreTrip();if(isWinterPilot())winterRestoreTrip();if(isSuburbPilot())suburbRestoreTrip();if(isTownPilot())townRestoreTrip();if(isCloudPilot())cloudRestoreTrip();farmRefreshUI();farmApplyMusic();resize();closeLevelBook();updateLevelCards();
}
// These previews use the same map data and papercraft renderer as the drive.
function drawHomeBus(c,w,h){
 if(nyPiece(c,'east',w/2,h/2,w*.92,h*.88))return;
 c.save();c.scale(w/190,h/128);c.translate(8,5);
 ellipse(c,90,107,74,9,'#8e765342',null);
 rr(c,10,33,146,60,10,'#b77e35','#805c36',2.5);
 rr(c,8,27,145,59,9,'#f2bf48','#8d6332',3);
 rr(c,145,53,23,33,5,'#e2a939','#8d6332',3);
 rr(c,17,35,120,22,4,'#f8d56e','#b48842',1.6);
 for(let x=22;x<128;x+=22){rr(c,x,38,17,17,2,'#84adb2','#547b83',1.6);line(c,[[x+4,41],[x+4,51]],'#c8e3d9',2)}
 rr(c,136,37,12,21,2,'#90b7bd','#6b8b8b',1.6);
 line(c,[[9,63],[156,63]],'#765d3e',3);line(c,[[12,67],[153,67]],'#9f7535',2);
 rr(c,124,59,17,23,2,'#f6cf67','#9b7539',1.7);line(c,[[132,60],[132,81]],'#9b7539',1.6);
 for(let x of [37,130]){ellipse(c,x,88,14,14,'#4b4d47','#333b39',2);ellipse(c,x,88,6,6,'#c2bb9e','#7c7f74',1.5)}
 rr(c,157,66,10,9,2,'#fff5cf','#b3955d',1.4);ellipse(c,13,77,3,4,'#b96551');
 crayon(c,18,29,109,5,'#fff3b6b0',30);c.restore();
}
function drawLandmark(c,l){
 c.clearRect(0,0,150,120);
 if(l.theme==='cloud'){if(nyReady(cloudAcademyArt)){const r=CLOUD_ACADEMY_RECT.length?CLOUD_ACADEMY_RECT[0]:[0,0,cloudAcademyArt.naturalWidth,cloudAcademyArt.naturalHeight];if(cloudPiece(c,cloudAcademyArt,[r],0,75,61,145,118))return}if(cloudGardenPiece(c,0,75,61,145,118))return;text(c,'☁️',75,60,55);return}
 if(l.theme==='atlantis'){if(atlSprite(c,0,75,60,138,110))return;text(c,'🐢',75,60,55);return}
 if(l.theme==='zoo'){if(zooPiece(c,6,75,105,145,false,true))return;text(c,'🐾',75,60,65);return}
 if(l.art&&l.stamp&&nyReady(sceneImages[l.art])){
  const img=sceneImages[l.art],[x,y,w,h]=l.stamp,scale=img.naturalWidth/1000;
  c.save();c.beginPath();c.roundRect(5,10,140,102,14);c.clip();c.drawImage(img,x*scale,y*scale,w*scale,h*scale,5,10,140,102);c.restore();return;
 }
 c.save();c.translate(73,104);c.scale(.9,.9);
 if(l.theme==='suburb'){tree(c,-46,3,.75,2);building(c,11,-3,89,60,'#dd9c83','#b77560')}
 else if(l.theme==='farm'){c.scale(.75,.75);barn(c,-10,-20);sheep(c,39,10)}
 else if(l.theme==='forest'){pine(c,-38,0,1);pine(c,9,-5,1.17);pine(c,45,4,.8);ellipse(c,0,2,38,9,'#82b9c0','#628b91',2)}
 else if(l.theme==='city'){c.scale(.84,.84);shop(c,-4,-5,'','#e0c383','#739ba1');flower(c,54,14,'#d78c78')}
 else if(l.theme==='manhattan'){manhattanStamp(c)}
 else if(l.theme==='holiday'){holidayCharacter(c,'santa',-35,0,.82);holidayCharacter(c,'pumpkin',4,0,.76);holidayCharacter(c,'bunny',43,2,.79)}
 else{pine(c,-28,0,1.0,true);snowman(c,23,-2,1.58)}
 c.restore()
}
function drawActualPreview(c,n){
 configureMap(n);land.width=W;land.height=H;seed=555+n*79;
 if(isZoo()){drawZooPreview(c);return}
 if(isAtlantis()){drawAtlantisLand();drawAtlantisPreview(c);return}
 if(isFarmPilot())drawFarmLand();else if(isWoodPilot())drawWoodLand();else if(isFestPilot())drawFestLand();else if(isWinterPilot())drawWinterLand();else if(isSuburbPilot())drawSuburbLand();else if(isTownPilot())drawTownLand();else if(isCloudPilot()){drawCloudLand();cloudDrawDynamicGarden(a,0);cloudWindmill(a,0)}else if(config.art)drawArtLand();else if(n===0)drawLand();else if(config.theme==='holiday')drawHolidayLand();else if(config.theme==='manhattan')drawManhattanLand();else drawScenicLand();
 const w=760,h=500,scale=isTownPilot()?Math.max(w/W,h/H):Math.min(w/W,h/H),x=(w-W*scale)/2,y=(h-H*scale)/2;
 c.fillStyle=config.palette[0];c.fillRect(0,0,w,h);
 // Downtown uses a fitted crop; other previews preserve the entire neighborhood.
 if(isCloudPilot()){c.save();c.translate(x,y);c.scale(scale,scale);cloudBackdrop(c);c.restore()}
 c.drawImage(land,x,y,W*scale,H*scale);
 c.save();c.translate(x,y);c.scale(scale,scale);
 for(const stop of stops){let p=nodes[stop.node];ellipse(c,p.x,p.y,16/scale,16/scale,'#e69a7480','#fff5d6aa',2/scale);ellipse(c,p.x,p.y,6/scale,6/scale,config.theme==='holiday'?stop.color:'#d77d68','#955e4d',1.5/scale)}
 const schoolNode=nodes[school];rr(c,schoolNode.x-13/scale,schoolNode.y-13/scale,26/scale,26/scale,5/scale,'#559db3','#fdf1d6',2.4/scale);poly(c,[[schoolNode.x-8/scale,schoolNode.y],[schoolNode.x,schoolNode.y-7/scale],[schoolNode.x+8/scale,schoolNode.y]],'#fff2d3',null);rr(c,schoolNode.x-6/scale,schoolNode.y,12/scale,7/scale,1/scale,'#fff2d3',null);
 const p=nodes[config.spawnNode??id(...config.spawn)];rr(c,p.x-20/scale,p.y-10/scale,40/scale,20/scale,5/scale,'#f7cc50','#805e2e',1.8/scale);rr(c,p.x+10/scale,p.y-6/scale,6/scale,12/scale,2/scale,'#79a7b0',null);for(let k=0;k<3;k++)rr(c,p.x-12/scale+k*7/scale,p.y-6/scale,5/scale,5/scale,1/scale,'#7faeb3',null);
 c.restore()
}
function paintTrail(){
 if(!bookOpen)return;
 const box=levelGrid.getBoundingClientRect();if(!box.width||!box.height)return;
 const dpr=Math.min(devicePixelRatio||1,2);roadCanvas.width=box.width*dpr;roadCanvas.height=box.height*dpr;const c=roadCanvas.getContext('2d');c.scale(dpr,dpr);
 const pts=levelCards.map(card=>{const r=card.getBoundingClientRect();return [r.left-box.left+r.width/2,r.top-box.top+r.height/2]});
 if(pts.length<2)return;
 function road(color,width,dashes=[]){c.save();c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.setLineDash(dashes);c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){const [x,y]=pts[i],p=pts[i-1];c.bezierCurveTo((p[0]+x)/2,p[1],(p[0]+x)/2,y,x,y)}c.stroke();c.restore()}
 road('#88a26b',42);road('#e8d3a5',36);road('#929a8e',29);road('#f7ecce',2.7,[12,12]);
}
function updateLevelCards(){
 const total=document.getElementById('stickerTotal');total.textContent='★ '+earned.size+' / '+LEVELS.length;total.setAttribute('aria-label',earned.size+' of '+LEVELS.length+' stickers earned');
 for(const [i,card] of levelCards.entries()){
  card.classList.toggle('last-completed',i===lastCompleted);
  const badge=card.querySelector('.earned');badge.hidden=!earned.has(i);const fr=card.querySelector('.farm-resume');if(fr)fr.hidden=!(i===1?farmHasSave(modeBox.checked):LEVELS[i].theme==='forest'?woodHasSave(modeBox.checked):LEVELS[i].theme==='holiday'?festHasSave(modeBox.checked):LEVELS[i].theme==='winter'?winterHasSave(modeBox.checked):LEVELS[i].theme==='suburb'?suburbHasSave(modeBox.checked):LEVELS[i].theme==='city'?townHasSave(modeBox.checked):LEVELS[i].theme==='cloud'?cloudHasSave(modeBox.checked):cityHasSave(modeBox.checked));
  card.setAttribute('aria-label',LEVELS[i].name+(modeBox.checked?', free drive':', '+LEVELS[i].kids.length+(LEVELS[i].theme==='zoo'?' animals to rescue':LEVELS[i].theme==='atlantis'?' riders to collect':LEVELS[i].theme==='holiday'?' holiday friends':LEVELS[i].theme==='cloud'?' sky friends':' kids'))+(earned.has(i)?', sticker earned':'')+((i===1&&farmHasSave(modeBox.checked)||LEVELS[i].theme==='manhattan'&&cityHasSave(modeBox.checked)||LEVELS[i].theme==='forest'&&woodHasSave(modeBox.checked)||LEVELS[i].theme==='holiday'&&festHasSave(modeBox.checked)||LEVELS[i].theme==='winter'&&winterHasSave(modeBox.checked)||LEVELS[i].theme==='suburb'&&suburbHasSave(modeBox.checked)||LEVELS[i].theme==='city'&&townHasSave(modeBox.checked)||LEVELS[i].theme==='cloud'&&cloudHasSave(modeBox.checked))?'. Resume saved trip.':'. Tap to drive.'));
 }
}
function createLevelCards(){
 drawHomeBus(document.getElementById('homeBus').getContext('2d'),190,128);
 for(const [i,l] of LEVELS.entries()){
  const card=document.createElement('button');card.type='button';card.className='level-card';
  card.innerHTML='<span class="map-preview"><canvas class="level-map" width="760" height="500" aria-hidden="true"></canvas></span><span class="earned" hidden aria-label="Sticker earned">★</span><span class="card-footer"><span class="card-title"><canvas class="landmark" width="150" height="120" aria-hidden="true"></canvas><h3>'+l.name+'</h3></span><span class="play-stamp" aria-hidden="true">▶</span></span>';
  if(l.theme==='farm'||l.theme==='manhattan'||l.theme==='forest'||l.theme==='holiday'||l.theme==='winter'||l.theme==='suburb'||l.theme==='city'||l.theme==='cloud'){const resume=document.createElement('span');resume.className='farm-resume';resume.textContent='Resume';resume.hidden=true;card.appendChild(resume)}
  card.onclick=()=>{startMusic();loadLevel(i,modeBox.checked)};
  levelGrid.appendChild(card);levelCards.push(card);
  const thumb=card.querySelector('.level-map');drawActualPreview(thumb.getContext('2d'),i);
  const icon=card.querySelector('.landmark');seed=700+i;drawLandmark(icon.getContext('2d'),l);
 }
}
const worldSettings=document.getElementById('worldSettings');
const worldPanels={farm:'farmPilotSettings',city:'cityPilotSettings',wood:'woodPilotSettings',fest:'festPilotSettings',winter:'winterPilotSettings',suburb:'suburbPilotSettings',town:'townPilotSettings',cloud:'cloudPilotSettings'};
function showWorldSettings(value){for(const [key,id] of Object.entries(worldPanels))document.getElementById(id).hidden=key!==value;worldSettings.value=value;}
worldSettings.addEventListener('change',()=>showWorldSettings(worldSettings.value));
const sharedSettingsKeys=['Time','Music','Ambient','Effects','Motion'];
const sharedSettingsWorlds=Object.keys(worldPanels);
function syncSharedSettings(){
 const source=worldSettings.value;
 for(const key of sharedSettingsKeys){
  const from=document.getElementById(source+key);if(!from)continue;
  for(const world of sharedSettingsWorlds){
   const to=document.getElementById(world+key);if(!to||to===from)continue;
   if(to.type==='checkbox')to.checked=from.checked;else to.value=from.value;
   to.dispatchEvent(new Event('input'));
  }
 }
}
document.getElementById('saveGlobalSettings').onclick=()=>{syncSharedSettings();toggleSettings(false);settingsBtn.focus()};
function toggleSettings(open){homeSettings.hidden=!open;settingsBtn.setAttribute('aria-expanded',String(open));if(open)showWorldSettings(({farm:'farm',manhattan:'city',forest:'wood',holiday:'fest',winter:'winter',suburb:'suburb',city:'town',cloud:'cloud'})[config.theme]||worldSettings.value);}
settingsBtn.onclick=()=>toggleSettings(homeSettings.hidden);
document.getElementById('closeSettings').onclick=()=>{toggleSettings(false);settingsBtn.focus()};
function openLevelBook(){
 if(state&&isFarmPilot())farmSaveTrip();if(state&&isCityPilot())citySaveTrip();if(state&&isWoodPilot())woodSaveTrip();if(state&&isFestPilot())festSaveTrip();if(state&&isWinterPilot())winterSaveTrip();if(state&&isSuburbPilot())suburbSaveTrip();if(state&&isTownPilot())townSaveTrip();if(state&&isCloudPilot())cloudSaveTrip();farmCancelFinish();cityCancelFinish();woodCancelFinish();festCancelFinish();winterCancelFinish();suburbCancelFinish();townCancelFinish();cloudCancelFinish();farmCloseJournal();setMapOpen(false);
 clearTimeout(winTimer);winTimer=null;cancelAll();dismissSteerHint();bookOpen=true;modeBox.checked=freeDrive;updateLevelCards();modal.classList.remove('show');toggleSettings(false);resumeBtn.hidden=!hasDriven||state.done;
 book.classList.add('show');setGameplayInert(true);requestAnimationFrame(paintTrail);document.getElementById('bookTitle').focus({preventScroll:true});
}
function setGameplayInert(inert){for(const el of document.querySelectorAll('#world,.hud,.map-card,#mapToggle,#farmTools,#farmJournal,.bottom,#steerHint'))el.inert=inert;}
function closeLevelBook(){bookOpen=false;book.classList.remove('show');setGameplayInert(false);toggleSettings(false);if(hintPending&&!state.done)showSteerHint()}
function completeLevel(){
 dismissSteerHint();earned.add(level);lastCompleted=level;
 try{localStorage.setItem('paperTownStickers',JSON.stringify([...earned]))}catch(_){}
 document.getElementById('winSticker').textContent=config.icon;
 document.getElementById('stickerName').textContent=config.sticker+' sticker earned!';
 document.getElementById('winMsg').textContent=isZoo()?'All '+stops.length+' animals are safely back with their families. Amazing job, zoo keeper!':isAtlantis()?'All '+stops.length+' merfolk arrived safely at the royal palace. Wonderful swimming!':config.theme==='holiday'?'You brought all '+stops.length+' holiday friends safely to Holiday School. Magical driving!':isCloudPilot()?'You brought all '+stops.length+' sky friends safely to Cloudtop Academy. Wonderful flying!':'You brought all '+stops.length+' kids safely to school. Super job, bus driver!';
 updateLevelCards();clearTimeout(winTimer);winTimer=setTimeout(openLevelBook,isCloudPilot()?12000:(isFarmPilot()||isCityPilot()||isWoodPilot()||isFestPilot()||isWinterPilot()||isSuburbPilot()||isTownPilot())?7000:3000);
}
document.getElementById('levelsBtn').onclick=openLevelBook;
resumeBtn.onclick=()=>{if(hasDriven&&!state.done)closeLevelBook()};
document.getElementById('restart').onclick=()=>{if(!bookOpen){if(isFarmPilot()){clearTimeout(winTimer);winTimer=null;farmClearTrip()}if(isCityPilot()){clearTimeout(winTimer);winTimer=null;cityClearTrip()}if(isWoodPilot()){clearTimeout(winTimer);winTimer=null;woodClearTrip()}if(isFestPilot()){clearTimeout(winTimer);winTimer=null;festClearTrip()}if(isWinterPilot()){clearTimeout(winTimer);winTimer=null;winterClearTrip()}if(isSuburbPilot()){clearTimeout(winTimer);winTimer=null;suburbClearTrip()}if(isTownPilot()){clearTimeout(winTimer);winTimer=null;townClearTrip()}if(isCloudPilot()){clearTimeout(winTimer);winTimer=null;cloudClearTrip()}reset();showSteerHint()}};
document.getElementById('winHome').onclick=openLevelBook;
modeBox.addEventListener('change',updateLevelCards);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&bookOpen){if(!homeSettings.hidden)toggleSettings(false);else if(hasDriven&&!state.done)closeLevelBook()}});
window.addEventListener('resize',()=>{resize();requestAnimationFrame(paintTrail)});
// Wait briefly for the local artwork, with a fully drawn fallback if it is missing.
function bootGame(){createLevelCards();loadLevel(0,false,true);resize();hintPending=true;openLevelBook();startMusic();requestAnimationFrame(loop)}
let booted=false;function bootOnce(){if(booted)return;booted=true;bootGame()}
const artwork=[nyScene,nyPlaypieces,nyAtlas,kidAtlas,holidayAtlas,zooAtlas,zooRearCart,atlantisAtlas,atlantisLife,farmAtlas,cityAtlas,woodAtlas,festAtlas,winterAtlas,suburbAtlas,townAtlas,townEastScene,cloudAtlas,cloudIslands,cloudMillArt,...cloudGardenArts,...Object.values(sceneImages)].filter(Boolean);
function bootWhenReady(){if(artwork.every(img=>img.complete))bootOnce()}
// If a slow phone reaches the fallback first, replace it as each image
// arrives without resetting the player's trip or completed pickups.
function refreshArrivingArt(img){
 if(img===cityAtlas){if(isCityPilot())cityRefreshUI();return}
 if(img===woodAtlas){if(isWoodPilot())woodRefreshUI();return}
 if(img===festAtlas){if(isFestPilot())festRefreshUI();return}
 if(img===winterAtlas){if(isWinterPilot())winterRefreshUI();return}
 if(img===suburbAtlas){if(isSuburbPilot())suburbRefreshUI();return}
 if(img===townAtlas){if(isTownPilot())townRefreshUI();return}
 if(img===cloudAtlas){if(isCloudPilot()){cloudRefreshUI();drawPassengerPortraits()}return}
 if([nyPlaypieces,kidAtlas,holidayAtlas,atlantisAtlas].includes(img))drawPassengerPortraits();
 const idx=LEVELS.findIndex(l=>sceneImages[l.art]===img||(l.theme==='cloud'&&[cloudIslands,cloudMillArt,...cloudGardenArts].includes(img))||(l.theme==='city'&&img===townEastScene)||(l.theme==='manhattan'&&img===nyScene)||(l.theme==='zoo'&&img===zooAtlas)||(l.theme==='atlantis'&&(img===atlantisAtlas||img===atlantisLife))||(l.theme==='farm'&&img===farmAtlas));
 if(img===nyPlaypieces){const c=document.getElementById('homeBus').getContext('2d');c.clearRect(0,0,190,128);drawHomeBus(c,190,128)}
 if(img===nyAtlas){const i=LEVELS.findIndex(l=>l.theme==='manhattan');drawLandmark(levelCards[i].querySelector('.landmark').getContext('2d'),LEVELS[i])}
 if(idx<0)return;
 const activeLevel=level,card=levelCards[idx];
 drawActualPreview(card.querySelector('.level-map').getContext('2d'),idx);
 drawLandmark(card.querySelector('.landmark').getContext('2d'),LEVELS[idx]);
 configureMap(activeLevel);land.width=W;land.height=H;
 if(isZoo())drawZooLand();else if(isAtlantis())drawAtlantisLand();else if(isFarmPilot())drawFarmLand();else if(isWoodPilot())drawWoodLand();else if(isFestPilot())drawFestLand();else if(isWinterPilot())drawWinterLand();else if(isSuburbPilot())drawSuburbLand();else if(isTownPilot())drawTownLand();else if(isCloudPilot())drawCloudLand();else if(config.art)drawArtLand();else drawManhattanLand();
}
for(const img of artwork){img.addEventListener('load',()=>{if(booted)refreshArrivingArt(img);else bootWhenReady()},{once:true});img.addEventListener('error',bootWhenReady,{once:true})}
window.addEventListener('pagehide',()=>{if(state&&isFarmPilot())farmSaveTrip();if(state&&isCityPilot())citySaveTrip();if(state&&isWoodPilot())woodSaveTrip();if(state&&isFestPilot())festSaveTrip();if(state&&isWinterPilot())winterSaveTrip();if(state&&isSuburbPilot())suburbSaveTrip();if(state&&isTownPilot())townSaveTrip();if(state&&isCloudPilot())cloudSaveTrip()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&state){if(isFarmPilot())farmSaveTrip();if(isCityPilot())citySaveTrip();if(isWoodPilot())woodSaveTrip();if(isFestPilot())festSaveTrip();if(isWinterPilot())winterSaveTrip();if(isSuburbPilot())suburbSaveTrip();if(isTownPilot())townSaveTrip();if(isCloudPilot())cloudSaveTrip()}});
bootWhenReady();setTimeout(bootOnce,10000);
