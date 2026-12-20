"use strict";
const LEVELS=[
 {name:'Sunny Suburbs',theme:'suburb',sticker:'Sunshine Driver',icon:'☀',note:'A sunny first school run',x:[170,530,890,1250,1610],y:[160,480,800,1120],w:1800,h:1300,school:[3,0],spawn:[2,3],blocked:['1,1,E','2,2,E','3,0,S','0,2,S'],kids:[[1,3],[0,1],[2,0],[3,2],[4,1]],names:['Averie','Asher','Lyla','Bohdi','Kya'],palette:['#bed096','#cbd69c','#8a9191']},
 {name:'Country Roads',theme:'farm',sticker:'Farm Friend',icon:'✿',note:'Barns, animals and winding roads',x:[170,560,960,1360,1760],y:[160,520,880,1240],w:1940,h:1420,school:[3,2],spawn:[0,3],blocked:['1,0,E','2,1,S','0,1,S','3,1,E','1,2,E'],kids:[[1,3],[0,0],[2,0],[3,1],[2,3],[4,1]],names:['Lilley','Liam','Daisy','August','Penny','Lincoln'],palette:['#c9d29c','#e0d7a6','#9c9e88']},
 {name:'Woodland Village',theme:'forest',sticker:'Bridge Explorer',icon:'♠',note:'Forest, river and little bridges',x:[170,520,870,1250,1600,1950],y:[160,510,860,1210],w:2130,h:1390,school:[4,1],spawn:[0,3],blocked:['2,1,E','2,3,E','0,1,E','4,0,S','3,2,S'],kids:[[1,3],[0,0],[2,1],[3,0],[5,0],[4,3],[5,1]],names:['Sophie','Oliver','Violet','Dominic','Olivia','Barren','Sarah'],palette:['#a8c197','#c2d2a7','#8c9992']},
 {name:'Downtown Adventure',theme:'city',sticker:'Town Explorer',icon:'★',note:'Shops, fountain and town circle',x:[170,520,870,1250,1600,1950],y:[160,490,820,1150,1480],w:2130,h:1660,school:[4,2],spawn:[0,4],blocked:['0,1,S','1,0,E','3,3,E','2,3,S','4,0,S','0,3,E'],kids:[[1,4],[0,2],[1,0],[3,0],[5,0],[5,2],[2,3],[4,4]],names:['Luka','Lyla','Jeffrey','Averie','Asher','Daisy','Kya','Bohdi'],palette:['#d7d0ad','#c1cfad','#959b9a']},
 {name:'Winter Wonderland',theme:'winter',sticker:'Snowflake Star',icon:'❄',note:'Snowy roads and cozy cottages',x:[170,520,870,1220,1570,1920,2270],y:[160,490,820,1150,1480],w:2450,h:1660,school:[5,0],spawn:[3,4],blocked:['0,2,E','2,1,E','4,3,E','1,3,S','5,1,S','3,0,S','6,2,S'],kids:[[0,4],[1,1],[0,0],[2,0],[3,2],[4,4],[5,3],[6,0],[6,2],[2,3]],names:['Sarah','Lincoln','Lilley','Oliver','Penny','Dominic','Sophie','Barren','Violet','Liam'],palette:['#e2ebea','#d2e3e4','#9caeb7']},
 {name:'Holiday Land',theme:'holiday',sticker:'Holiday Hero',icon:'✦',note:'A magical school run through seven festive districts',x:[170,500,830,1160,1490,1820,2150,2480,2810],y:[180,510,840,1170,1500],w:2980,h:1680,school:[0,3],spawn:[1,4],blocked:['0,0,E','2,1,E','4,0,S','6,1,E','7,2,S','3,3,E','5,3,E','0,2,S','4,3,S','1,1,S'],kids:[[1,1],[3,1],[5,1],[7,1],[7,3],[5,3],[3,3]],passengers:[
  {name:'Santa',type:'santa',color:'#c54c49',symbol:'🎅'},
  {name:'Pumpkin King',type:'pumpkin',color:'#de8a35',symbol:'🎃'},
  {name:'Tooth Fairy',type:'fairy',color:'#b18ac8',symbol:'🧚'},
  {name:'Leprechaun',type:'leprechaun',color:'#58a76a',symbol:'🍀'},
  {name:'Turkey',type:'turkey',color:'#ba7948',symbol:'🦃'},
  {name:'Easter Bunny',type:'bunny',color:'#e2a3bc',symbol:'🐰'},
  {name:'Snowman',type:'snowman',color:'#83b5cf',symbol:'⛄'}
 ],palette:['#dfcfac','#d8d4b2','#969c94']},
 // Roads are traced on the illustrated scene (1672 × 941 source pixels,
 // scaled by 1.5). Only visibly painted streets appear in the driving graph.
 {name:'Manhattan Adventure',theme:'manhattan',sticker:'Big Apple Explorer',icon:'🗽',note:'Skyscrapers, Central Park and the big city',
  x:[45,197,278,468,706,839,1152,1453,1625].map(v=>v*1.5),
  y:[45,208,531,738,784,900].map(v=>v*1.5),w:2508,h:1412,roadWidth:76,school:[1,3],
  schoolBay:{from:[2,4],x:278*1.5,y:738*1.5},spawn:[5,3],spawnDir:'E',blocked:[],
  roads:{horizontal:[[1,0,7],[2,0,7],[3,3,6],[4,0,8]],vertical:[[1,1,2],[3,0,5],[4,2,4],[5,1,2],[6,0,5]]},
  kids:[[6,2],[3,1],[1,2],[6,1],[5,1],[7,2],[3,4],[6,4],[3,0],[1,1]],
  kidOffsets:[[42,-22],[42,-23],[37,-23],[40,-23],[40,-25],[25,-19],[-44,-21],[47,-25],[43,48],[-40,-23]].map(([x,y])=>[x*1.5,y*1.5]),
  names:['Averie','Asher','Lyla','Bohdi','Kya','Luka','Daisy','Lincoln','Olivia','Jeffrey'],palette:['#e6d4b1','#a9c773','#85898a']}
];
const KID_COLORS=['#db816f','#548bbd','#b485c4','#6da577','#dfb155','#b26f51','#6c9aa9','#c478aa','#83ad68','#da9361'];

// The other six worlds use the same illustrated paper-world format as
// Manhattan. Coordinates are traced on each actual painting, in a
// 1000-pixel-wide reference view, and scaled to the same playing size.
function illustratedMap(index,spec){
 const l=LEVELS[index],S=2.508, X=spec.x,Y=spec.y, ix=x=>X.indexOf(x),iy=y=>Y.indexOf(y);
 const pair=([x,y])=>[ix(x),iy(y)];
 Object.assign(l,{art:l.theme,x:X.map(x=>x*S),y:Y.map(y=>y*S),w:2508,h:1412,roadWidth:spec.roadWidth??74,
  blocked:[],roads:{horizontal:spec.h.map(([y,x1,x2])=>[iy(y),ix(x1),ix(x2)]),vertical:spec.v.map(([x,y1,y2])=>[ix(x),iy(y1),iy(y2)])},
  schoolBay:{from:pair(spec.bay.slice(0,2)),x:spec.bay[0]*S,y:spec.bay[2]*S},
  spawn:pair(spec.spawn),spawnDir:spec.dir??'E',kids:spec.kids.map(pair),
  kidOffsets:spec.offsets.map(([x,y])=>[x*S,y*S]),stamp:spec.stamp,mini:spec.mini,curves:spec.curves?.map(([x1,y1,x2,y2,a])=>[pair([x1,y1]),pair([x2,y2]),a*S])});
}
illustratedMap(0,{
 x:[35,131,142,270,510,725,965],y:[30,123,277,438,533],
 h:[[123,35,965],[277,35,965],[438,35,965]],
 v:[[270,30,533],[725,30,533],[131,123,277],[510,123,533]],
 bay:[142,438,420],spawn:[510,438],kids:[[270,438],[131,123],[510,277],[725,123],[725,438]],
 offsets:[[27,-10],[-20,-8],[24,-12],[26,-9],[24,-10]],stamp:[38,10,197,98]});
illustratedMap(1,{
 x:[35,119,162,278,336,487,577,687,696,776,965],y:[30,125,290,446,533],
 h:[[125,35,965],[290,35,965],[446,35,965]],
 v:[[278,30,125],[687,30,125],[119,125,290],[336,125,290],[577,125,290],[776,125,290],[278,290,533],[487,290,533],[696,290,533]],
 bay:[162,446,429],spawn:[278,446],kids:[[119,290],[278,125],[577,125],[776,290],[487,446],[696,290]],
 offsets:[[-22,-8],[-22,-11],[-24,-11],[24,-9],[-24,-10],[22,23]],stamp:[708,0,240,108]});
illustratedMap(2,{
 x:[35,134,149,279,455,545,755,965],y:[30,125,283,442,533],
 h:[[125,35,965],[283,35,965],[442,35,965]],
 v:[[134,30,283],[279,30,533],[755,30,533],[134,442,533]],
 bay:[149,442,424],spawn:[279,442],kids:[[134,125],[279,125],[755,125],[134,283],[755,283],[755,442],[279,533]],
 offsets:[[-21,-10],[25,-8],[27,-10],[-21,-9],[24,-10],[22,-12],[-23,-7]],
 curves:[[455,125,545,125,-16],[455,283,545,283,-16],[455,442,545,442,-16]],
 stamp:[327,0,219,119],mini:'forest'});
illustratedMap(3,{
 x:[35,141,254,505,754,965],y:[30,116,293,451,533],
 h:[[116,35,965],[293,35,965],[451,35,965]],
 v:[[254,30,533],[505,30,533],[754,30,533]],
 bay:[141,451,437],spawn:[505,451],kids:[[254,451],[35,293],[254,116],[505,116],[754,116],[965,293],[505,293],[754,451]],
 offsets:[[23,-10],[27,-9],[-22,-10],[25,-10],[22,-10],[-21,-11],[25,-10],[25,-11]],stamp:[523,138,204,127]});
illustratedMap(4,{
 x:[35,130,135,163,292,358,380,454,570,687,706,755,861,870,965],y:[30,124,295,459,533],
 h:[[124,35,965],[295,35,965],[459,35,965]],
 v:[[130,30,295],[687,30,124],[870,30,295],[358,124,295],[570,124,295],[755,124,295],[292,295,459],[454,295,459],[706,295,459],[135,459,533],[380,459,533],[687,459,533],[861,459,533]],
 bay:[163,459,438],spawn:[454,459],kids:[[292,459],[130,124],[358,124],[687,124],[570,295],[706,459],[755,295],[870,124],[965,295],[380,459]],
 offsets:[[22,-10],[21,-10],[-24,-10],[-22,-9],[-24,-12],[24,-10],[23,-10],[23,-10],[-21,-10],[-24,-9]],stamp:[365,4,234,108]});
illustratedMap(5,{
 x:[35,123,136,260,382,503,620,742,875,965],y:[30,145,297,459,533],
 h:[[145,35,965],[297,35,965],[459,35,965]],v:[[260,30,533],[503,30,533],[742,30,533]],
 bay:[136,459,437],spawn:[503,459],kids:[[123,145],[123,297],[620,145],[875,145],[875,297],[382,145],[875,459]],
 offsets:[[22,-12],[22,-12],[22,-12],[23,-12],[22,-12],[22,-12],[22,-12]],stamp:[13,1,234,129]});

// Join the painted streets to a continuous neighborhood bypass. This
// enlarges the paper board without moving or covering the original art.
// Shoreline streets in Manhattan are the only ordinary cul-de-sacs.
function addNeighborhoodLoop(l){
 const pad=152,baseW=l.w,baseH=l.h,outer=72;
 const left=outer,right=baseW+2*pad-outer,top=outer,bottom=baseH+2*pad-outer;
 const exits={W:[],E:[],N:[],S:[]},pts=[],links=[],lookup=new Map(),branches=[];
 function point(x,y){
  const key=x+','+y;if(!lookup.has(key)){lookup.set(key,pts.length);pts.push({x,y})}
  return lookup.get(key);
 }
 function exit(side,i,j){
  const x=l.x[i]+pad,y=l.y[j]+pad;
  const at=side==='W'?[left,y]:side==='E'?[right,y]:side==='N'?[x,top]:[x,bottom];
  const node=point(...at);
  exits[side].push(node);branches.push({from:[i,j],to:node,side});
 }
 for(const [j,a,b] of l.roads.horizontal){
  if(l.x[a]<100)exit('W',a,j);
  if(l.x[b]>baseW-100)exit('E',b,j);
 }
 for(const [i,a,b] of l.roads.vertical){
  if(l.y[a]<100)exit('N',i,a);
  if(l.y[b]>baseH-100)exit('S',i,b);
 }
 const nw=point(left,top),sw=point(left,bottom),se=point(right,bottom);
 const paths=[];
 function chain(list,axis){
  const order=[...new Set(list)].sort((a,b)=>pts[a][axis]-pts[b][axis]);
  for(let i=1;i<order.length;i++)links.push([order[i-1],order[i]]);
  paths.push(order.map(i=>[pts[i].x,pts[i].y]));
 }
 chain([nw,...exits.W,sw],'y');
 chain([nw,...exits.N,...(l.theme==='manhattan'?[]:[point(right,top)])],'x');
 chain([sw,...exits.S,se],'x');
 chain([...exits.E,se,...(l.theme==='manhattan'?[]:[point(right,top)])],'y');
 l.ring={pad,baseW,baseH,outer,pts,links,branches,paths};
 l.x=l.x.map(x=>x+pad);l.y=l.y.map(y=>y+pad);
 l.schoolBay.x+=pad;l.schoolBay.y+=pad;
 l.w=baseW+2*pad;l.h=baseH+2*pad;
}
LEVELS.forEach(addNeighborhoodLoop);
