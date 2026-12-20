"use strict";
// A faithful clean rendering of the approved Manhattan concept illustration.
// The road network is separately traced in levels.js, so the hand-drawn
// image is scenery only; movement and pickups remain genuine gameplay.
const nyScene=document.getElementById('manhattanScene');
const nyPlaypieces=document.getElementById('manhattanPlaypieces');
const nyAtlas=document.getElementById('manhattanAtlas');
const nyPieces={
 east:[28,132,462,273],north:[661,36,215,438],south:[1161,35,224,437],
 boy:[104,541,326,455],girlA:[614,538,314,457],girlB:[1111,536,349,455]
};
const nyReady=img=>img&&img.complete&&img.naturalWidth>0;
function nyPiece(c,type,x,y,maxW,maxH,flip=false,anchor='center'){
 if(!nyReady(nyPlaypieces))return false;
 const r=nyPieces[type],f=Math.min(maxW/r[2],maxH/r[3]),w=r[2]*f,h=r[3]*f;
 const sx=nyPlaypieces.naturalWidth/1536,sy=nyPlaypieces.naturalHeight/1024;
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);
 c.shadowColor='#4b392d50';c.shadowBlur=3;c.shadowOffsetX=2;c.shadowOffsetY=4;
 c.drawImage(nyPlaypieces,r[0]*sx,r[1]*sy,r[2]*sx,r[3]*sy,-w/2,anchor==='bottom'?-h:-h/2,w,h);
 c.restore();return true;
}
function manhattanBus(c,p,dir){
 if(state.done)dir='E'; // park sideways in the striped school bay
 const type=dir==='N'?'north':dir==='S'?'south':'east';
 const vertical=dir==='N'||dir==='S';
 return nyPiece(c,type,p.x,p.y,vertical?69:158,vertical?142:91,dir==='W');
}
function manhattanPickup(c,x,y,highlight,t){
 c.save();
 if(highlight)ellipse(c,x,y,27+2*Math.sin(t*3),27+2*Math.sin(t*3),'#fff1ba66','#ffe4a8',3);
 ellipse(c,x,y,19,19,'#fff4de','#dec9a7',1.8);
 ellipse(c,x,y,12.2,12.2,'#ed785c','#d16c50',1.4);
 c.restore();
}
const nyGirls=new Set(['Lyla','Averie','Kya','Daisy','Olivia','Lilley','Penny','Sophie','Violet','Sarah']);
function manhattanChild(c,q,st,i,t){
 const [dx,dy]=config.kidOffsets?.[i]??[58,-10],x=q.x+dx,y=q.y+dy;
 const bob=Math.sin(t*3+i)*1.5;
 drawPassengerFigure(c,st,i,x,y+bob,1,dx<0);
 const labelWidth=Math.max(60,st.name.length*8+15);
 let labelY=y-109;
 if(labelY<12)labelY=y+12;
 rr(c,x-labelWidth/2,labelY-9,labelWidth,19,4,'#fff1d1','#a68b65',1.3);
 text(c,st.name,x,labelY+.5,14,'#684e39');
}
function manhattanStamp(c){
 if(nyReady(nyAtlas)){
  const sx=nyAtlas.naturalWidth/1760,sy=nyAtlas.naturalHeight/880;
  c.drawImage(nyAtlas,68*sx,0,315*sx,446*sy,-59,-104,72,103);
  c.drawImage(nyAtlas,954*sx,0,319*sx,446*sy,-4,-86,62,87);
 }else{
  c.save();c.scale(.75,.75);building(c,-22,-4,69,60,'#dabb83','#8ca5b2');building(c,32,0,61,60,'#babfbe','#7899b0');c.restore();
 }
}
function manhattanMiniDistricts(c){
 // Simple map regions mirror the illustrated park and winding shoreline.
 const r=config.ring;c.save();if(r)c.translate(r.pad,r.pad);
 const worldW=r?.baseW??W;
 c.fillStyle='#66acc7';
 poly(c,[[1440*1.5,0],[worldW,0],[worldW,610*1.5],[1605*1.5,565*1.5],[1500*1.5,445*1.5],[1494*1.5,175*1.5]],'#66acc7',null);
 rr(c,490*1.5,0,635*1.5,184*1.5,10,'#9cbd7d',null);
 ellipse(c,765*1.5,85*1.5,113*1.5,38*1.5,'#76b4c2',null);
 ellipse(c,1600*1.5,385*1.5,66*1.5,25*1.5,'#d7cc94','#aba174',2);c.restore();
}
function drawManhattanLand(){
 if(nyReady(nyScene)){
  // Use the finished illustrated scene itself, without replacing its
  // beautiful paper texture with block geometry. The road graph matches.
  a.imageSmoothingEnabled=true;a.imageSmoothingQuality='high';
  drawLoopWorld(nyScene);
  return;
 }
 // Lightweight playable fallback if an image fails to download.
 a.fillStyle='#ddcdad';a.fillRect(0,0,W,H);manhattanMiniDistricts(a);
 for(const [u,v] of edges){
  const p=edgePath(u,v).map(q=>[q.x,q.y]);line(a,p,'#ecd5af',R+12);line(a,p,'#8f9594',R);
  a.save();a.setLineDash([17,18]);line(a,p,'#f4e9d0',3);a.restore();
 }
 const s=nodes[school];building(a,s.x,s.y-35,175,60,'#d88e76','#a66b55','school');
 a.save();a.setLineDash([8,5]);rr(a,s.x-54,s.y-25,108,50,5,'#a6bab7','#5e8994',2);a.restore();
}

// A matching painted world, school bus and paper-cutout cast across levels.
const sceneImages=Object.fromEntries(['suburb','farm','forest','city','winter','holiday'].map(t=>[t,document.getElementById('art-'+t)]));
const kidAtlas=document.getElementById('kidAtlas'),holidayAtlas=document.getElementById('holidayAtlas');
const holidayTypes=['santa','pumpkin','fairy','leprechaun','turkey','bunny','snowman'];
const extraBoys=['Asher','Bohdi','Liam','August','Lincoln','Oliver','Dominic','Barren','Luka','Jeffrey'];
const extraGirls=['Lyla','Averie','Kya','Lilley','Daisy','Penny','Sophie','Violet','Olivia','Sarah'];
function atlasPiece(c,img,col,row,cols,x,y,maxW,maxH,flip=false,anchor='bottom'){
 if(!nyReady(img))return false;
 const sw=img.naturalWidth/cols,sh=img.naturalHeight/2,f=Math.min(maxW/sw,maxH/sh),w=sw*f,h=sh*f;
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.shadowColor='#4b392d50';c.shadowBlur=3;c.shadowOffsetX=2;c.shadowOffsetY=4;
 c.drawImage(img,col*sw,row*sh,sw,sh,-w/2,anchor==='bottom'?-h:-h/2,w,h);
 c.restore();return true;
}
// Resolve each rider to ONE artwork identity. Roadside, boarding,
// in-bus windows, unloading and progress portraits all use this resolver.
function passengerAppearance(st,i,theme=config.theme){
 if(st.type){
  const n=holidayTypes.indexOf(st.type);
  if(n>=0)return {image:holidayAtlas,col:n%4,row:Math.floor(n/4),cols:4,w:105,h:107};
 }
 const girl=nyGirls.has(st.name),n=(girl?extraGirls:extraBoys).indexOf(st.name);
 let type;
 if(theme==='manhattan')type=girl?(Math.floor(i/2)%2?'girlB':'girlA'):'boy';
 else if(st.name==='Averie'||st.name==='Asher'||n<0)type=girl?'girlA':'boy';
 else if(n%4===0)type=girl?'girlB':'boy';
 if(type)return {image:nyPlaypieces,type,w:73,h:97};
 return {image:kidAtlas,col:n%3,row:girl?1:0,cols:3,w:93,h:104};
}
function drawPassengerFigure(c,st,i,x,y,size=1,flip=false){
 const a=passengerAppearance(st,i);
 const ok=a.type?nyPiece(c,a.type,x,y,a.w*size,a.h*size,flip,'bottom'):
  atlasPiece(c,a.image,a.col,a.row,a.cols,x,y,a.w*size,a.h*size,flip);
 if(!ok){
  c.save();c.translate(x,y);c.scale((flip?-1:1)*size,size);
  if(st.type)holidayCharacter(c,st.type,0,0,.9,0);else child(c,0,0,st.color,0);
  c.restore();
 }
}
// Crop the head from the exact same source artwork, never a generic face.
// Coordinates reference the original 1536 × 1024 sprite sheets.
const NY_HEADS={boy:[105,541,260,214],girlA:[614,538,314,220],girlB:[1111,536,292,222]};
const KID_HEADS=[
 [[112,14,260,228],[607,14,258,228],[1114,14,265,228]],
 [[80,526,300,226],[596,534,276,230],[1105,534,268,224]]
];
function drawPassengerHead(c,st,i,x,y,w,h,flip=false){
 const a=passengerAppearance(st,i),rect=a.type?NY_HEADS[a.type]:a.image===kidAtlas?KID_HEADS[a.row][a.col]:null;
 c.save();c.translate(x,y);
 c.beginPath();c.roundRect(-w/2,-h/2,w,h,2);c.clip();
 if(rect&&nyReady(a.image)){
  const [sx,sy,sw,sh]=rect,k=Math.min(w/sw,h/sh),dw=sw*k,dh=sh*k;
  if(flip)c.scale(-1,1);
  const rx=a.image.naturalWidth/1536,ry=a.image.naturalHeight/1024;
  c.drawImage(a.image,sx*rx,sy*ry,sw*rx,sh*ry,-dw/2,-dh/2,dw,dh);
 }else{
  const k=h/26;c.scale(k,k);drawPassengerFigure(c,st,i,0,36,1,flip);
 }
 c.restore();
}
function artChild(c,q,st,i,t){
 if(config.theme==='manhattan'){manhattanChild(c,q,st,i,t);return}
 const [dx,dy]=config.kidOffsets?.[i]??[58,-10],x=q.x+dx,y=q.y+dy,bob=Math.sin(t*3+i)*1.5;
 drawPassengerFigure(c,st,i,x,y+bob,1,dx<0);
 const labelWidth=Math.max(60,st.name.length*8+15);
 let labelY=y-111;if(labelY<12)labelY=y+12;
 rr(c,x-labelWidth/2,labelY-9,labelWidth,19,4,'#fff1d1','#a68b65',1.3);
 text(c,st.name,x,labelY+.5,14,'#684e39');
}
function artMiniDistricts(c){
 const img=sceneImages[config.art];
 if(nyReady(img)){
  c.save();c.globalAlpha=.64;const r=config.ring;c.drawImage(img,r?.pad??0,r?.pad??0,r?.baseW??W,r?.baseH??H);
  c.globalAlpha=.37;c.fillStyle=config.palette[0];c.fillRect(0,0,W,H);c.restore();
 }
}
function drawArtLand(){
 const img=sceneImages[config.art];
 if(nyReady(img)){
  a.imageSmoothingEnabled=true;a.imageSmoothingQuality='high';drawLoopWorld(img);return;
 }
 a.fillStyle=config.palette[0];a.fillRect(0,0,W,H);
 for(const [u,v] of edges){
  const p=edgePath(u,v).map(q=>[q.x,q.y]);line(a,p,'#e9d8b4',R+12);line(a,p,config.palette[2],R);
  a.save();a.setLineDash([17,18]);line(a,p,'#f4e9d0',3);a.restore();
 }
 const s=nodes[school];building(a,s.x,s.y-35,175,60,'#d88e76','#a66b55','school');
 a.save();a.setLineDash([8,5]);rr(a,s.x-54,s.y-25,108,50,5,'#a6bab7','#5e8994',2);a.restore();
}


// Draw the outer streets on a narrow, textured paper board. Sampling the
// original illustration's asphalt keeps the added roads in the same style.
const roadTextureSample={
 suburb:[130,127],farm:[90,129],forest:[310,130],city:[165,121],
 winter:[200,129],holiday:[555,150],manhattan:[720,129]
};
const ringGround={suburb:'#a6c76b',farm:'#d3ca88',forest:'#82aa69',city:'#e6d2ae',winter:'#e2eaf2',holiday:'#c3d299',manhattan:'#e2ccab'};
function drawLoopWorld(img){
 const r=config.ring;if(!r){a.drawImage(img,0,0,W,H);return}
 const {pad,baseW,baseH,outer,paths,branches}=r;
 const sample=roadTextureSample[config.theme],sx=img.naturalWidth/1000,sy=img.naturalHeight/563;
 const tile=document.createElement('canvas');tile.width=138;tile.height=18;
 const tc=tile.getContext('2d');
 tc.drawImage(img,sample[0]*sx,sample[1]*sy,55*sx,7*sy,0,0,tile.width,tile.height);
 const roadPattern=a.createPattern(tile,'repeat')||'#56565b';
 const curb=config.theme==='winter'?'#f2eee0':'#e8d1a5';
 a.save();a.fillStyle=ringGround[config.theme];a.fillRect(0,0,W,H);
 // The edge is intentionally narrow: the hand-painted original blocks
 // stay at the same scale and keep all their scenery.
 crayon(a,0,0,W,H,'#fff1d24a',6500);
 crayon(a,0,0,W,H,'#766b4e24',4200);
 if(config.theme==='manhattan'){
  // Continue the waterfront beyond its original cropped edge; the road
  // stays on land below, and the Statue of Liberty remains untouched.
  const mark=baseW*.86+pad,shoreY=pad+baseH*.63;
  poly(a,[[mark,0],[W,0],[W,shoreY+42],[W-65,shoreY+20],[pad+baseW,shoreY],[mark,pad]],'#44aaca','#358eab',2);
  a.save();a.beginPath();a.moveTo(mark,0);a.lineTo(W,0);a.lineTo(W,shoreY+42);a.lineTo(W-65,shoreY+20);a.lineTo(pad+baseW,shoreY);a.lineTo(mark,pad);a.closePath();a.clip();
  crayon(a,mark,0,W-mark,shoreY+42,'#bdebeb8c',1000);a.restore();
 }
 if(config.theme==='forest'){
  // Preserve the woodland river as it crosses the two new border roads.
  for(const [x,t,b] of [[pad+baseW*.514,0,pad],[pad+baseW*.502,pad+baseH,H]]){
   const river=158;
   rr(a,x-river/2-10,t,river+20,b-t,4,'#c8b88c',null);
   rr(a,x-river/2,t,river,b-t,4,'#3dadd5',null);
   crayon(a,x-river/2,t,river,b-t,'#bdeaf1ab',130);
  }
 }
 const roads=paths.slice();
 // Paint just outside the picture; the original artwork is composited on
 // top, so the old blocks, buildings and character locations are untouched.
 for(const br of branches){
  const p=r.pts[br.to],x=config.x[br.from[0]],y=config.y[br.from[1]];
  const end=br.side==='W'?[pad+12,y]:br.side==='E'?[pad+baseW-12,y]:br.side==='N'?[x,pad+12]:[x,pad+baseH-12];
  roads.push([[p.x,p.y],end]);
 }
 for(const p of roads)line(a,p,'#79674455',R+29);
 for(const p of roads)line(a,p,curb,R+23);
 for(const p of roads)line(a,p,'#c4b18a',R+5);
 for(const p of roads)line(a,p,roadPattern,R);
 a.save();a.setLineDash([21,24]);for(const p of roads)line(a,p,'#f8e8b5',4.5);a.restore();
 if(config.theme==='forest'){
  // The road is a little timber bridge here, rather than asphalt in water.
  for(const [x,y] of [[pad+baseW*.514,outer],[pad+baseW*.502,H-outer]]){
   const width=198;
   rr(a,x-width/2,y-R/2-8,width,R+16,9,'#9d5b29','#704925',3);
   rr(a,x-width/2+5,y-R/2+1,width-10,R-2,4,'#dbac64','#a16a33',2);
   for(let k=1;k<14;k++)line(a,[[x-width/2+5+k*(width-10)/14,y-R/2+3],[x-width/2+5+k*(width-10)/14,y+R/2-3]],'#a87540',2.5);
   for(const side of [-1,1]){
    line(a,[[x-width/2,y+side*(R/2+3)],[x+width/2,y+side*(R/2+3)]],'#8c5025',10);
    line(a,[[x-width/2+2,y+side*(R/2+1)],[x+width/2-2,y+side*(R/2+1)]],'#f0cc87',3);
   }
  }
 }
 a.drawImage(img,pad,pad,baseW,baseH);
 a.restore();
}
