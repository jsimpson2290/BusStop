"use strict";
// Original papercraft Holiday Land: seven themed neighborhoods and a school district.
const HOLIDAY_DISTRICTS=[
 {type:'santa',name:'CHRISTMAS',ground:'#bcd5c1',lot:'#dbe4ca',trim:'#799c83',wall:'#d69176',roof:'#b6534c'},
 {type:'pumpkin',name:'HALLOWEEN',ground:'#eaba85',lot:'#f1d09d',trim:'#c6955d',wall:'#e5a05c',roof:'#855d8d'},
 {type:'fairy',name:'TOOTH FAIRY',ground:'#d5c6dc',lot:'#e9d9e7',trim:'#b8a1cb',wall:'#e0b4d0',roof:'#a78dc7'},
 {type:'leprechaun',name:'ST. PATRICK’S',ground:'#b4d39e',lot:'#d3e4aa',trim:'#8fb278',wall:'#a8c78a',roof:'#5f956e'},
 {type:'school',name:'FESTIVAL PLAZA',ground:'#d6dab1',lot:'#eee1b6',trim:'#aab88b',wall:'#e4c685',roof:'#82a6ad'},
 {type:'snowman',name:'WINTER MAGIC',ground:'#d9e9eb',lot:'#eaf2ef',trim:'#b1cbd3',wall:'#c9b9ae',roof:'#8ba8ba'},
 {type:'bunny',name:'EASTER',ground:'#d1d9ab',lot:'#f3dfd3',trim:'#b5c494',wall:'#eac7a1',roof:'#d6a4c1'},
 {type:'turkey',name:'THANKSGIVING',ground:'#d7bb88',lot:'#e7cfa2',trim:'#b4a073',wall:'#cf8a5f',roof:'#a36e56'}
];
function holidayDistrict(i,j){return HOLIDAY_DISTRICTS[Math.min(1,Math.floor(j/2))*4+Math.min(3,Math.floor(i/2))]}
function holidayDistricts(c,detail){
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  const d=HOLIDAY_DISTRICTS[j*4+i],x=i?X[i*2]:0,y=j?Y[j*2]:0,w=(i===3?W:X[i*2+2])-x,h=(j===1?H:Y[j*2+2])-y;
  c.fillStyle=d.ground;c.fillRect(x,y,w,h);
  if(detail)crayon(c,x,y,w,h,'#fff6dd66',Math.round(w*h/215));
 }
}
function holidayStar(c,x,y,r,fill='#edc45d',stroke='#aa864e'){
 const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.44:r;pts.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}poly(c,pts,fill,stroke,1.7)
}
function holidayGift(c,x,y,s=1,col='#d48272'){
 c.save();c.translate(x,y);c.scale(s,s);ellipse(c,6,2,23,6,'#775e4940');rr(c,-19,-27,38,28,2,col,'#8f6e50',1.8);rr(c,-21,-30,42,7,2,col,'#8f6e50',1.4);rr(c,-3,-30,6,31,0,'#f0d78d',null);line(c,[[-19,-15],[19,-15]],'#f4dc99',4);ellipse(c,-7,-33,8,4,'#f0d78d','#aa9154');ellipse(c,7,-33,8,4,'#f0d78d','#aa9154');c.restore()
}
function holidayCane(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#e9eedc';c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(0,3);c.lineTo(0,-31);c.arc(11,-31,11,Math.PI,0);c.stroke();for(let i=0;i<4;i++)line(c,[[-4,-5-i*8],[4,-11-i*8]],'#c85c58',3.6);line(c,[[11,-42],[15,-35]],'#c85c58',4);line(c,[[21,-34],[18,-29]],'#c85c58',4);c.restore()
}
function holidayPumpkin(c,x,y,s=1,face=false){
 c.save();c.translate(x,y);c.scale(s,s);ellipse(c,5,4,29,9,'#95734f42');ellipse(c,-15,-14,15,19,'#d78a3e','#9b663a',1.5);ellipse(c,14,-14,15,19,'#d78a3e','#9b663a',1.5);ellipse(c,0,-15,19,22,'#e9a44d','#a16d34',1.7);line(c,[[0,-35],[2,-42],[9,-44]],'#648454',5);if(face){ellipse(c,-7,-16,3.3,4.5,'#695137',null);ellipse(c,7,-16,3.3,4.5,'#695137',null);line(c,[[-7,-8],[0,-5],[7,-8]],'#684d32',2.8)}else{line(c,[[-6,-29],[-8,-12],[-5,-1]],'#f3c175',2.2)}c.restore()
}
function holidayShamrock(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);line(c,[[1,2],[-2,12],[-6,17]],'#5c8a58',5);for(let [xx,yy] of [[-10,-5],[0,-14],[10,-5]])ellipse(c,xx,yy,11,10,'#72ac71','#47794c',1.7);ellipse(c,0,0,8,8,'#72ac71',null);c.restore()
}
function holidayPot(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);ellipse(c,5,4,29,7,'#68745045');ellipse(c,0,-16,25,20,'#55534c','#3f493d',2.2);ellipse(c,0,-29,24,8,'#74644b','#473e30',2);for(let i=0;i<7;i++)ellipse(c,-18+i*6,-30-(i%3)*3,6,4,'#f1c653','#bb903c',1);c.restore()
}
function holidayRainbow(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);for(const [i,color] of ['#c18180','#e4be6c','#9fbe7c','#83b7bd','#b39fc2'].entries()){c.strokeStyle=color;c.lineWidth=10;c.beginPath();c.arc(0,0,57-i*10,Math.PI,Math.PI*2);c.stroke()}for(let q of [-1,1]){ellipse(c,52*q,2,20,10,'#f4ecdc','#bac4b2',1.4);ellipse(c,46*q,-5,13,10,'#f4ecdc','#bac4b2',1.4)}c.restore()
}
function holidayEgg(c,x,y,s=1,col='#d5a3c3'){
 c.save();c.translate(x,y);c.scale(s,s);ellipse(c,4,2,16,5,'#8d764c40');ellipse(c,0,-18,15,21,col,'#ab8c87',1.5);line(c,[[-13,-18],[-6,-13],[0,-18],[6,-13],[13,-18]],'#fff2cd',4);for(let i=-1;i<=1;i++)ellipse(c,i*8,-25,2.5,2.5,'#fff2cd',null);c.restore()
}
function holidayTooth(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);poly(c,[[-15,-16],[-9,-22],[0,-19],[9,-22],[15,-16],[12,3],[7,15],[2,4],[-3,4],[-8,15],[-13,4]],'#fff8e4','#b0a5b1',1.8);ellipse(c,-5,-9,1.7,2,'#8a6f9b',null);ellipse(c,5,-9,1.7,2,'#8a6f9b',null);line(c,[[-4,-3],[0,-1],[4,-3]],'#bb8f9b',1.3);c.restore()
}
function holidayCharacter(c,type,x,y,s=1,bob=0){
 c.save();c.translate(x,y+bob);c.scale(s,s);ellipse(c,6,4,23,7,'#6a604a65');
 const ink='#705747',skin='#e6b18a';
 function face(cx,cy,rx=13,ry=15,fill=skin){ellipse(c,cx,cy,rx,ry,fill,ink,1.6);ellipse(c,cx-5,cy-2,1.9,2.2,'#4e433c');ellipse(c,cx+5,cy-2,1.9,2.2,'#4e433c');line(c,[[cx-4,cy+6],[cx,cy+8],[cx+4,cy+6]],'#a46554',1.5)}
 function shoes(){rr(c,-18,-5,16,7,3,'#494b42',ink,1.5);rr(c,3,-5,16,7,3,'#494b42',ink,1.5)}
 if(type==='santa'){
  shoes();rr(c,-20,-43,40,39,12,'#c6534c','#8f453f',2);rr(c,-20,-12,40,7,3,'#f5efdc','#bba68a',1);line(c,[[-19,-23],[19,-23]],'#4f4c43',7);rr(c,-5,-29,10,12,1,'#e7c56c','#90763e',1.3);rr(c,-2,-26,4,6,0,'#4f4c43',null);for(let side of [-1,1]){line(c,[[side*16,-37],[side*24,-20]],'#bd4c46',9);ellipse(c,side*24,-18,5,5,'#f3edda','#bba68a',1)}
  face(0,-55,14,15);for(let i=0;i<5;i++)ellipse(c,-11+i*5,-47+Math.abs(2-i)*-1,7,9,'#f1eee2','#d0c4b2',1);ellipse(c,0,-50,3,2.5,'#dc9c86',null);line(c,[[-4,-44],[0,-42],[4,-44]],'#a66555',1.4);poly(c,[[-15,-64],[-4,-88],[18,-67],[24,-58],[12,-64]],'#cb554b','#82483f',2);rr(c,-16,-68,32,7,3,'#fff3de','#c9bda1',1.2);ellipse(c,23,-58,6,6,'#fff1dc','#c9bda1')
 }else if(type==='pumpkin'){
  shoes();poly(c,[[-17,-42],[17,-42],[21,-8],[-21,-8]],'#79648d','#594b69',2);poly(c,[[-15,-43],[0,-28],[15,-43],[5,-8],[-5,-8]],'#b487bc','#694d77',1.5);rr(c,-5,-15,10,5,2,'#e6c568','#8b733e');for(let side of [-1,1])line(c,[[side*14,-37],[side*21,-24]],'#79648d',7);
  holidayPumpkin(c,0,-41,.87,true);poly(c,[[-15,-78],[-20,-94],[-7,-85],[0,-99],[8,-85],[20,-94],[15,-78]],'#eec65f','#9d7c3d',1.7);for(let i=-1;i<=1;i++)ellipse(c,i*10,-82,2,2,'#ac744b',null)
 }else if(type==='fairy'){
  for(let side of [-1,1]){c.save();c.rotate(side*.15);ellipse(c,side*18,-37,14,23,'#d8eef0c9','#91b9c2',1.6);ellipse(c,side*16,-22,10,12,'#e2ecf2d9','#a3bad0',1.3);c.restore()}
  for(let side of [-1,1])line(c,[[side*6,-20],[side*8,-3]],'#d3a083',4);shoes();poly(c,[[-9,-43],[9,-43],[20,-14],[-20,-14]],'#ce9dc9','#986eaa',1.8);for(let j=0;j<4;j++)line(c,[[-11+j*7,-33],[-17+j*11,-16]],'#f8dbea',1.7);ellipse(c,0,-60,16,18,'#b48454','#8f6846',1.7);face(0,-57,12,13);ellipse(c,-5,-76,8,7,'#ba8b5b','#8f6846');holidayStar(c,-8,-73,6,'#f5d877');line(c,[[9,-37],[22,-32]],skin,5);line(c,[[22,-32],[31,-56]],'#ad946b',3);holidayStar(c,31,-58,10,'#f5d877');holidayTooth(c,0,-34,.38)
 }else if(type==='leprechaun'){
  shoes();rr(c,-18,-42,36,35,7,'#589967','#41744e',2);poly(c,[[-11,-41],[0,-24],[11,-41]],'#f4edce','#7f9b6e',1.5);line(c,[[-16,-19],[16,-19]],'#514d3e',6);rr(c,-5,-23,10,9,1,'#efcc63','#94783b',1.3);face(0,-53,14,15);for(let i=0;i<5;i++)ellipse(c,-11+i*5,-44,5,7,'#c9814e','#a26747',1);ellipse(c,0,-50,3,3,'#df9e7d',null);rr(c,-12,-84,24,21,3,'#468a58','#416b48',1.8);rr(c,-21,-66,42,6,3,'#468a58','#416b48',1.6);rr(c,-11,-70,22,5,1,'#4e5142',null);rr(c,-4,-72,8,8,1,'#edca69','#96783f',1.2);holidayShamrock(c,22,-24,.45)
 }else if(type==='turkey'){
  for(let i=0;i<7;i++){c.save();c.translate(-3,-24);c.rotate(-1.22+i*.405);ellipse(c,0,-23,8,29,['#bc7652','#d99556','#e2b35d','#d58a59','#bf7154','#e4b260','#ba764f'][i],'#95664b',1.5);line(c,[[0,-45],[0,-12]],'#f3d1a066',2);c.restore()}
  ellipse(c,0,-23,19,23,'#b47c53','#805f46',2);ellipse(c,10,-43,12,13,'#c29368','#835f46',1.8);ellipse(c,14,-46,2.2,2.6,'#50433a');poly(c,[[20,-42],[30,-37],[20,-34]],'#efbd62','#ae8040',1.6);ellipse(c,18,-33,4,8,'#b95a52','#8d4a43',1.5);for(let side of [-1,1]){line(c,[[side*8,-4],[side*9,5],[side*13,5]],'#b79058',3)}
 }else if(type==='bunny'){
  ellipse(c,-11,-78,7,24,'#f3eedc','#a7a397',1.6);ellipse(c,10,-78,7,24,'#f3eedc','#a7a397',1.6);ellipse(c,-11,-80,3,14,'#eab5bd',null);ellipse(c,10,-80,3,14,'#eab5bd',null);ellipse(c,0,-20,17,22,'#f0ead8','#a7a397',1.7);ellipse(c,-13,-3,9,6,'#f4efdf','#a7a397',1.5);ellipse(c,13,-3,9,6,'#f4efdf','#a7a397',1.5);face(0,-49,16,17,'#f7f1df');ellipse(c,-6,-43,7,5,'#fff9e8',null);ellipse(c,6,-43,7,5,'#fff9e8',null);ellipse(c,0,-46,3.5,2.7,'#d593a4',null);line(c,[[-12,-41],[-23,-39]],'#a29089',1.3);line(c,[[12,-41],[23,-39]],'#a29089',1.3);holidayEgg(c,19,-6,.58,'#d3a4cd')
 }else if(type==='snowman'){
  ellipse(c,0,-16,22,22,'#eff4ee','#a3bdc2',2);ellipse(c,0,-46,17,16,'#f4f6ed','#a3bdc2',2);for(let side of [-1,1]){line(c,[[side*17,-23],[side*29,-38],[side*35,-40]],'#98795e',3);line(c,[[side*29,-38],[side*29,-45]],'#98795e',2)}
  ellipse(c,-5,-49,2.1,2.5,'#515b5b');ellipse(c,5,-49,2.1,2.5,'#515b5b');poly(c,[[0,-46],[13,-42],[0,-40]],'#df9a4b','#aa7440',1.2);line(c,[[-6,-40],[0,-37],[6,-40]],'#617078',1.8);rr(c,-12,-75,24,15,2,'#597584','#455e68',1.7);rr(c,-20,-62,40,6,2,'#597584','#455e68',1.7);line(c,[[-15,-32],[15,-32],[19,-20]],'#c16f70',6);for(let j=0;j<3;j++)ellipse(c,0,-25+j*9,3,3,'#768c90',null)
 }
 c.restore()
}
function holidayTree(c,x,y,s=1){
 pine(c,x,y,s,false);for(let i=0;i<6;i++){let px=x+(i%2?1:-1)*(9+(i%3)*5)*s,py=y-(23+(i%3)*15)*s;ellipse(c,px,py,3*s,3*s,['#d9756a','#e6ca66','#8ebcc9'][i%3],'#ad986a',.7)}holidayStar(c,x,y-87*s,8*s)
}
function festiveDoor(c,x,y,w=18,h=27){
 rr(c,x-w/2,y-h,w,h,3,'#9c785d','#72563f',1.7);ellipse(c,x+w*.28,y-h*.47,2,2,'#eacf84',null)
}
function festiveWindow(c,x,y){
 rr(c,x-10,y-11,20,21,3,'#fff0cf','#9a795e',1.8);rr(c,x-7,y-8,14,15,2,'#8eb9c0','#77949b',1);line(c,[[x,y-8],[x,y+7]],'#f1e8ce',1.8);line(c,[[x-7,y],[x+7,y]],'#f1e8ce',1.8)
}
function pumpkinCottage(c,x,y){
 holidayPumpkin(c,x,y,2.05,false);festiveDoor(c,x,y,23,31);festiveWindow(c,x-28,y-34);festiveWindow(c,x+28,y-34);
 // A tiny folded paper leaf makes an awning.
 poly(c,[[x-15,y-30],[x,y-40],[x+15,y-30],[x,y-26]],'#8aa66e','#638055',1.6);
 holidayPumpkin(c,x-63,y+22,.7,true);holidayPumpkin(c,x+60,y+26,.58,true);
}
function toothCottage(c,x,y){
 ellipse(c,x+12,y+4,64,15,'#6a576e3c');
 // Giant smiling-paper-tooth silhouette, with lavender wings and a little gold star.
 ellipse(c,x-52,y-37,18,31,'#c6dce1','#9cb8c8',2);ellipse(c,x+52,y-37,18,31,'#c6dce1','#9cb8c8',2);
 poly(c,[[x-57,y-58],[x-43,y-90],[x-17,y-93],[x,y-84],[x+20,y-93],[x+45,y-90],[x+57,y-58],[x+49,y-12],[x+26,y+5],[x+12,y-15],[x-12,y-15],[x-26,y+5],[x-49,y-12]],'#fff4e5','#a59bb7',2.8);
 festiveWindow(c,x-28,y-43);festiveWindow(c,x+28,y-43);festiveDoor(c,x,y-1,22,30);holidayStar(c,x,y-72,15,'#f3d473');holidayStar(c,x+70,y+24,11,'#f3d473');
 for(let i=0;i<4;i++)flower(c,x-60+i*40,y+33,'#d99dca');
}
function eggCottage(c,x,y){
 ellipse(c,x+8,y+5,61,13,'#887b5d3c');ellipse(c,x,y-57,54,65,'#d9abd0','#ac86aa',2.7);
 // A broad, crayon-striped shell is the roof of the egg-shaped house.
 c.save();c.beginPath();c.ellipse(x,y-57,54,65,0,0,Math.PI*2);c.clip();line(c,[[x-60,y-72],[x-40,y-82],[x-20,y-72],[x,y-82],[x+20,y-72],[x+40,y-82],[x+60,y-72]],'#f4d98c',13);crayon(c,x-54,y-118,108,110,'#fff0d755',170);c.restore();
 festiveDoor(c,x,y+3,20,28);festiveWindow(c,x-29,y-38);festiveWindow(c,x+29,y-38);holidayEgg(c,x-65,y+28,.72,'#b9d1a0');holidayEgg(c,x+64,y+30,.72,'#ead596');
}
function snowRink(c,x,y){
 // A shallow ice rink occupies its own garden, not the house's front door.
 ellipse(c,x+5,y+6,88,58,'#a5bcc840');ellipse(c,x,y,87,56,'#b7dce7','#8dbac9',2.8);ellipse(c,x,y,75,44,'#c4e5ec','#cce9e8',1.7);
 for(let i=0;i<5;i++)line(c,[[x-52+i*20,y-10+i%2*20],[x-34+i*20,y-13+i%2*20]],'#f5f9ee',2.2);
 pine(c,x-68,y-35,.66,true);snowman(c,x+67,y-24,.96);rr(c,x-25,y+67,50,10,2,'#ac8f70','#816f5f',1.6);
}
function holidayHouse(c,x,y,d,variation){
 const t=d.type;
 if(t==='santa'){
  if(variation){building(c,x,y,115,60,'#c6a17b','#ac6558');poly(c,[[x-63,y-46],[x,y-85],[x+63,y-46],[x+46,y-46],[x+26,y-58],[x+12,y-51],[x,y-66],[x-15,y-54],[x-28,y-61],[x-48,y-46]],'#f6e9d4','#cab89e',1.7);for(let k=0;k<7;k++)ellipse(c,x-39+k*13,y-45,4,4,['#d17a76','#83af8b','#e1ba64'][k%3],null);holidayCane(c,x-67,y+25,.8);holidayGift(c,x+62,y+32,.85,'#b77b9e');holidayCane(c,x+78,y+18,.65);return}
  snowyHouse(c,x,y,d.wall,d.roof);holidayCane(c,x-73,y+24,.85);holidayGift(c,x+55,y+33,.8,'#cb756f');holidayGift(c,x+80,y+39,.6,'#86a775');holidayTree(c,x-85,y-12,.78);rr(c,x-48,y-53,96,14,2,'#f8e5c4','#a6845b',1.3);text(c,variation?'TOYS':'SANTA',x,y-46,11,'#895445')
 }else if(t==='pumpkin'){
  if(variation){pumpkinCottage(c,x,y);return}
  building(c,x,y,120,60,variation?'#e8b475':d.wall,d.roof);holidayPumpkin(c,x-64,y+29,.88,true);holidayPumpkin(c,x+62,y+31,.7,false);holidayPumpkin(c,x+82,y+35,.43,true);tree(c,x-80,y-10,.77,2);holidayStar(c,x,y-67,14,'#e4b958');line(c,[[x-54,y-35],[x-27,y-23],[x,y-35],[x+27,y-23],[x+54,y-35]],'#6d557d',2)
 }else if(t==='fairy'){
  if(variation){toothCottage(c,x,y);return}
  building(c,x,y,110,60,d.wall,variation?'#91b9c8':d.roof);holidayTooth(c,x,y-65,.94);holidayStar(c,x-63,y-10,15,'#f5d877');holidayStar(c,x+78,y+12,18,'#f1ce77');for(let k=0;k<6;k++)flower(c,x-64+k*26,y+35,['#e5a0c4','#a99ad2','#efcf7b'][k%3]);ellipse(c,x+76,y-24,17,28,'#abcadd','#92afc1',1.6);holidayStar(c,x+76,y-49,8,'#f1d066')
 }else if(t==='leprechaun'){
  building(c,x,y,115,60,variation?'#e1d095':d.wall,variation?'#679f65':d.roof);holidayShamrock(c,x,y-67,1.1);holidayPot(c,x+71,y+28,.9);holidayRainbow(c,x-83,y+8,.72);for(let k=0;k<3;k++)holidayShamrock(c,x-51+k*22,y+32,.43)
 }else if(t==='turkey'){
  if(variation){building(c,x,y,116,60,'#e6bd82','#a87355');holidayPumpkin(c,x-67,y+35,.67);hay(c,x+62,y+29);fence(c,x-43,y+52,86);for(let k=0;k<3;k++)tree(c,x-85+k*36,y-20,.58,2)}
  else{barn(c,x,y);hay(c,x-65,y+36);holidayPumpkin(c,x+67,y+38,.58)}
 }else if(t==='bunny'){
  if(variation){eggCottage(c,x,y);return}
  building(c,x,y,110,60,variation?'#d9c7ed':d.wall,d.roof);
  for(let side of [-1,1]){ellipse(c,x+side*18,y-86,9,23,'#f8efdd','#b2a5a0',1.7);ellipse(c,x+side*18,y-86,4,15,'#e6b3c2',null)}
  for(let k=0;k<4;k++)holidayEgg(c,x-61+k*40,y+36,.65,['#e2a6c7','#b1cbb0','#e4c66c','#a9b9d9'][k]);
  for(let k=0;k<3;k++)flower(c,x-74+k*72,y+49,'#e49ba7')
 }else if(t==='snowman'){
  if(variation){snowRink(c,x,y-10);return}
  snowyHouse(c,x,y,d.wall,d.roof);pine(c,x-75,y+12,.8,true);snowman(c,x+67,y+37,1.25);for(let k=0;k<4;k++)ellipse(c,x-33+k*22,y+38,7,3,'#f9f8ed',null)
 }else{
  building(c,x,y,115,60,d.wall,d.roof);holidayGift(c,x+66,y+33,.72,'#d1a5c4');holidayTree(c,x-73,y+24,.76);holidayStar(c,x,y-69,12,'#f4d36a')
 }
}
function drawHolidaySchool(){
 const s=nodes[school],x=s.x,y=s.y-137;
 path(a,x-25,y,50,93);building(a,x,y,198,60,'#e5c58d','#80a8af','school');
 rr(a,x-83,y-73,166,26,3,'#ffedc7','#a88859',2);text(a,'HOLIDAY SCHOOL',x,y-60,14,'#526f71');
 holidayStar(a,x,y-97,21,'#f8d36c');for(let k=0;k<7;k++)holidayStar(a,x-81+k*27,y-7,6,['#e7b85d','#c98588','#91bab9'][k%3]);
 holidayGift(a,x-85,y+44,.85,'#bc8ac0');holidayGift(a,x+85,y+42,.85,'#82b49a');holidayTree(a,x-112,y+19,.82);holidayStar(a,x+108,y+24,16);
 a.save();a.setLineDash([8,5]);rr(a,s.x-62,s.y-35,124,70,7,'#9bb1b2','#4b869c',2.6);a.restore();line(a,[[s.x-61,s.y-40],[s.x+61,s.y-40]],'#62a3b8',6);text(a,'BUS DROP-OFF',s.x,s.y+27,11,'#426c7b')
}
function drawHolidayLand(){
 holidayDistricts(a,true);
 // Two-by-two blocks form each district. Neutral roads connect every theme.
 for(let j=0;j<Y.length-1;j++)for(let i=0;i<X.length-1;i++){
  const d=holidayDistrict(i,j),x=X[i]+62,y=Y[j]+62,w=X[i+1]-X[i]-124,h=Y[j+1]-Y[j]-124;
  rr(a,x+4,y+5,w,h,14,d.trim,null);rr(a,x,y,w,h,13,d.lot,d.trim,2);crayon(a,x+4,y+4,w-8,h-8,'#fff2d270',350);
 }
 function roads(col,width){for(const [u,v] of edges)line(a,edgePath(u,v).map(p=>[p.x,p.y]),col,width)}
 roads('#93977b',R+15);roads('#e8cda5',R+9);roads('#8d9692',R);roads('#a2aaa1',R-7);
 for(const [u,v] of edges){const len=edgeLength(u,v);for(let d=58;d<len-38;d+=43){const p=edgePoint(u,v,d/len),q=edgePoint(u,v,Math.min(1,(d+18)/len));line(a,[[p.x,p.y],[q.x,q.y]],'#f4e9cb',3.5)}for(let k=0;k<len/6;k++){const p=edgePoint(u,v,rnd()),off=(rnd()-.5)*(R-13),xx=p.x-Math.sin(p.angle)*off,yy=p.y+Math.cos(p.angle)*off;line(a,[[xx,yy],[xx+5+rnd()*6,yy-2-rnd()*2]],'#e6e7d06b',1.1)}}
 for(let j=0;j<Y.length-1;j++)for(let i=0;i<X.length-1;i++){
  if(i===config.school[0]&&j===config.school[1])continue;
  const d=holidayDistrict(i,j),x=(X[i]+X[i+1])/2,y=(Y[j]+Y[j+1])/2;
  path(a,x-15,y+11,30,91);holidayHouse(a,x,y+11,d,(i+j)%2);
  if(j%2===0&&i%2===0){rr(a,x-78,y+70,156,22,4,'#f8e6c9',d.trim,2);text(a,d.name,x,y+81,12,'#66563e')}
 }
 drawHolidaySchool();
 // Border decorations match the adjacent district just like the houses.
 for(let x=70;x<W-50;x+=118){let i=Math.min(7,Math.floor(x/(W/8)));let top=holidayDistrict(i,0).type,bottom=holidayDistrict(i,3).type;
  if(top==='santa')holidayTree(a,x,94,.78);else if(top==='pumpkin')holidayPumpkin(a,x,91,.7,true);else if(top==='fairy')holidayStar(a,x,67,21,'#efcf77');else holidayShamrock(a,x,69,1.2);
  if(bottom==='snowman')pine(a,x,H-29,.8,true);else if(bottom==='bunny')holidayEgg(a,x,H-35,.82,['#d1a3c4','#b7c1dd','#e5ce82'][Math.floor(x/118)%3]);else if(bottom==='turkey')tree(a,x,H-30,.83,2);else holidayGift(a,x,H-34,.75,'#c58fa2');
 }
 for(let y=245;y<H-90;y+=134){let top=y<Y[2];if(top){holidayTree(a,75,y,.72);holidayShamrock(a,W-70,y,.9)}else{tree(a,75,y,.78,1);tree(a,W-70,y,.78,2)}}
 a.strokeStyle='#a99c77';a.lineWidth=9;a.strokeRect(4,4,W-8,H-8)
}
