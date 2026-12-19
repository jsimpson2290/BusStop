"use strict";
function pine(c,x,y,s=1,snow=false){
 c.save();c.translate(x,y);c.scale(s,s);
 ellipse(c,12,8,29,10,'#63746844',null);rr(c,-5,-15,10,18,1,'#987d59','#74624b',1.5);
 for(let i=0;i<3;i++){
  let top=-87+i*22,w=25+i*7,bt=top+45;
  poly(c,[[3,top+3],[w+5,bt+3],[-w+5,bt+3]],'#557659',null);
  poly(c,[[0,top],[w,bt],[-w,bt]],['#729778','#648e76','#789e7d'][i],'#4b725e',2);
  if(snow)poly(c,[[0,top],[w*.56,top+25],[w*.20,top+20],[0,top+26],[-w*.27,top+18],[-w*.6,top+26]],'#edf3ed','#c1d5d6',1);
  else line(c,[[-w*.53,bt-7],[-4,bt-13],[w*.54,bt-7]],'#b7ce9460',2);
 }c.restore()
}
function fence(c,x,y,w){
 line(c,[[x,y],[x+w,y]],'#b5925a',5);line(c,[[x,y+9],[x+w,y+9]],'#ead4ab',3);
 for(let i=0;i<=w;i+=23)rr(c,x+i-2,y-6,5,20,1,'#e2c69e','#ad8d65',1)
}
function hay(c,x,y){
 ellipse(c,x+6,y+5,25,10,'#7b794950',null);rr(c,x-25,y-17,50,28,8,'#e2bd61','#9d8043',2);
 ellipse(c,x+18,y-3,12,13,'#e8c875','#a88a4c',1.6);
 for(let i=0;i<4;i++)line(c,[[x-21+i*7,y-11],[x-18+i*7,y+8]],'#b9964f',1.3)
}
function sheep(c,x,y,goat=false){
 c.save();c.translate(x,y);ellipse(c,5,5,22,7,'#71704b55',null);
 for(let j of [-11,11])line(c,[[j,0],[j+1,6]],'#836f54',4);
 for(let j of [-10,0,10])ellipse(c,j,-6,12,13,goat?'#c69b7c':'#fff0d2','#a99172',1.4);
 ellipse(c,19,-9,8,9,'#a68871','#715a49',1.5);ellipse(c,22,-11,1.5,1.5,'#493f36',null);ellipse(c,17,-18,4,5,'#a78c76',null);c.restore()
}
function barn(c,x,y){
 building(c,x,y,148,60,'#c97659','#9b674d');
 rr(c,x-29,y-37,58,37,2,'#a65c49','#754b3a',2);
 for(const d of [-1,1])line(c,[[x-25*d,y-33],[x+25*d,y-3]],'#f1deb8',4);
 rr(c,x-52,y-55,104,17,3,'#f8ebc9','#826649',1.4);text(c,'FARM',x,y-46,11);
 hay(c,x+90,y+39);fence(c,x-100,y+58,210)
}
function cropField(c,x,y,w=182,h=100){
 rr(c,x-w/2,y-h/2,w,h,15,'#c4a56b','#a18653',2);
 for(let j=0;j<5;j++){let yy=y-h/2+16+j*17;line(c,[[x-w/2+10,yy+6],[x+w/2-10,yy+6]],'#94754c',4);
  for(let i=0;i<8;i++){let xx=x-w/2+18+i*(w-30)/8;line(c,[[xx,yy+4],[xx,yy-8]],'#76894d',2);ellipse(c,xx-3,yy-2,4,3,'#8ca658',null);ellipse(c,xx+3,yy-4,4,3,'#9db665',null);ellipse(c,xx,yy-8,2.8,4,'#e1b84b',null)}
 }
}
function shop(c,x,y,label,col,roof='#8b9ca1'){
 building(c,x,y,147,60,col,roof);
 rr(c,x-59,y-52,118,19,3,'#f8efd4','#8f775b',1.7);text(c,label,x,y-43,12,'#524536');
 poly(c,[[x-67,y-24],[x+66,y-24],[x+74,y-8],[x-74,y-8]],'#efe2c0','#8d7557',2);
 for(let i=0;i<5;i++)poly(c,[[x-65+i*27,y-23],[x-52+i*27,y-23],[x-49+i*27,y-8],[x-64+i*27,y-8]],roof,null);
}
function snowman(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);ellipse(c,9,6,22,8,'#829fa52e',null);
 ellipse(c,0,-9,16,15,'#f1f5f0','#b2c9ca',1.8);ellipse(c,0,-27,12,12,'#f2f7f2','#b2c9ca',1.5);
 line(c,[[-9,-19],[9,-19],[13,-13]],'#ba6863',4);
 ellipse(c,-4,-29,1.7,1.7,'#4a5156',null);ellipse(c,4,-29,1.7,1.7,'#4a5156',null);
 poly(c,[[0,-26],[10,-24],[0,-23]],'#d59251',null);
 rr(c,-10,-43,20,10,2,'#627e8d','#4a6571',1);line(c,[[-14,-35],[14,-35]],'#536d78',4);
 line(c,[[-13,-10],[-23,-22]],'#8b7658',2.8);line(c,[[13,-12],[22,-18]],'#8b7658',2.8);c.restore()
}
function snowyHouse(c,x,y,col,roof){
 building(c,x,y,108,60,col,roof);
 poly(c,[[x-60,y-47],[x,y-86],[x+60,y-47],[x+45,y-47],[x+34,y-53],[x+19,y-48],[x+5,y-58],[x-14,y-52],[x-28,y-57],[x-43,y-49]],'#edf4ed','#bfced0',1.5);
 for(let i=0;i<7;i++)ellipse(c,x-48+i*16,y-43,2.9,3.1,['#e7bc58','#bf8176','#8bb0bf'][i%3],null);
}
function fountain(c,x,y){
 ellipse(c,x+5,y+6,95,69,'#95896d44',null);
 ellipse(c,x,y,91,66,'#e1cfaa','#a39477',2.5);
 ellipse(c,x,y,67,44,'#8cb7bd','#74929d',3);
 ellipse(c,x,y,31,19,'#e9dbb9','#9f9379',2);
 rr(c,x-9,y-43,18,43,5,'#c0ae8e','#9a886b',2);ellipse(c,x,y-43,23,9,'#e5d6b8','#ad9e83',2);
 for(let i=0;i<4;i++){let xx=x-30+i*20;line(c,[[x,y-43],[xx,y-29],[xx,y-15]],'#d7eff0',2)}
 text(c,'TOWN CIRCLE',x,y+88,16,'#756649');
}
function riverCenter(y){return (X[2]+X[3])/2+18*Math.sin(y/185)}
function drawRiver(c){
 const banks=[];for(let y=-10;y<=H+15;y+=20)banks.push([riverCenter(y)-53,y]);
 const right=[];for(let y=H+15;y>=-10;y-=20)right.push([riverCenter(y)+53,y]);
 poly(c,[...banks,...right],'#7fb4bc','#6e9da3',3);
 for(let y=30;y<H;y+=23){let x=riverCenter(y);line(c,[[x-29,y],[x-4,y-3],[x+24,y]],'#d0e4de99',2)}
}
function bridge(c,y){
 const x=riverCenter(y);rr(c,x-83,y-R/2,166,R,6,'#bca27b','#8c755c',2.5);
 for(let i=0;i<10;i++)line(c,[[x-75+i*16,y-40],[x-75+i*16,y+40]],'#9d8566',1.4);
 for(let side of [-1,1]){line(c,[[x-85,y+side*39],[x+85,y+side*39]],'#f1ddb5',5);for(let i=0;i<5;i++)rr(c,x-82+i*40,y+side*38-5,5,12,1,'#d0b58f','#92775a',1)}
 line(c,[[x-70,y],[x+70,y]],'#f4e7c6',2);text(c,'BRIDGE',x,y-20,10,'#785e42')
}
function scenicSchool(c){
 const s=nodes[school],x=s.x,y=s.y-137;
 path(c,x-24,y,48,93);
 building(c,x,y,196,60,config.theme==='winter'?'#dfc8ac':'#e1bd81',config.theme==='winter'?'#7f9db2':'#789bae','school');
 if(config.theme==='winter'){
  poly(c,[[x-102,y-59],[x-80,y-99],[x+116,y-99],[x+98,y-59]],'#ebf3ef','#c5d6d8',2);
  rr(c,x-50,y-73,100,24,2,'#fbefd6','#70583a',2);text(c,'SCHOOL',x,y-61,18,'#566b67');
  pine(c,x-104,y+41,.78,true);snowman(c,x+90,y+59,.85)
 }else{
  bush(c,x-91,y+50);bush(c,x+91,y+50);
  for(let k=0;k<6;k++)if(k!==2&&k!==3)flower(c,x-83+k*33,y+70,'#e29582')
 }
 c.save();c.setLineDash([8,5]);rr(c,s.x-62,s.y-35,124,70,7,'#9bb1b2','#4b869c',2.6);c.restore();
 line(c,[[s.x-61,s.y-40],[s.x+61,s.y-40]],'#62a3b8',6);text(c,'BUS DROP-OFF',s.x,s.y+27,11,'#426c7b');
}
function drawScenicLand(){
 const theme=config.theme, winter=theme==='winter', city=theme==='city', forest=theme==='forest', farm=theme==='farm';
 a.fillStyle=config.palette[0];a.fillRect(0,0,W,H);
 crayon(a,0,0,W,H,winter?'#ffffffb0':'#758b6550',Math.round(W*H/280));
 crayon(a,0,0,W,H,winter?'#9fbcc336':'#faf0bb6c',Math.round(W*H/350));
 const plots=theme==='farm'?['#d5d69b','#e4d3a0','#bbcc91']:theme==='forest'?['#b1c79b','#c0d0a1','#a6c097']:winter?['#e5eded','#d9e7e8','#eaf0ef']:['#c3d0a7','#e0d3b6','#d6d6b6'];
 for(let j=0;j<Y.length-1;j++)for(let i=0;i<X.length-1;i++){
  const x=X[i]+64,y=Y[j]+64,w=X[i+1]-X[i]-128,h=Y[j+1]-Y[j]-128;
  if(forest&&i===2)continue;
  rr(a,x+3,y+4,w,h,13,winter?'#b6c8cd':'#9bab817d',null);
  rr(a,x,y,w,h,12,plots[(i+j)%3],winter?'#b7c9ce':'#9cac83',1.8);
  crayon(a,x+4,y+4,w-8,h-8,winter?'#ffffff94':'#f9edc05c',240)
 }
 if(forest)drawRiver(a);
 function paintRoads(color,width){for(const [u,v] of edges)line(a,edgePath(u,v).map(p=>[p.x,p.y]),color,width)}
 paintRoads(winter?'#afc6ca':'#87916f',R+15);paintRoads(winter?'#eaf1ee':'#e8cea3',R+9);
 paintRoads(config.palette[2],R);paintRoads(winter?'#afbec4':city?'#a4aaa6':'#a1a6a0',R-7);
 for(const [u,v,d] of edges){
  const len=edgeLength(u,v);
  for(let p=58;p<len-42;p+=43){const x=edgePoint(u,v,p/len),y=edgePoint(u,v,Math.min(1,(p+18)/len));line(a,[[x.x,x.y],[y.x,y.y]],'#efe9d9',3.4)}
  for(let k=0;k<len/5;k++){
   const t=rnd(),at=edgePoint(u,v,t),off=(rnd()-.5)*(R-12),xx=at.x-Math.sin(at.angle)*off,yy=at.y+Math.cos(at.angle)*off;
   line(a,[[xx,yy],[xx+5+rnd()*6,yy-2-rnd()*2]],winter?'#e5eded8c':'#dce0c75e',1.1)
  }
 }
 if(forest)for(let j=0;j<Y.length;j++)if(nodes[id(2,j)].adj.E!=null)bridge(a,Y[j]);
 for(let j=0;j<Y.length-1;j++)for(let i=0;i<X.length-1;i++){
  const x=(X[i]+X[i+1])/2,y=(Y[j]+Y[j+1])/2;
  if(i===config.school[0]&&j===config.school[1])continue;
  if(forest&&i===2){
   for(let s of [-1,1]){pine(a,x+s*100,y+57,.9);pine(a,x+s*116,y-3,.72)}
   continue
  }
  if(farm){
   if((i+j)%3===0){barn(a,x-14,y+15);tree(a,x-96,y+32,1,2);hay(a,x+82,y-32);sheep(a,x-73,y+75);sheep(a,x+39,y+78)}
   else if((i+j)%3===1){cropField(a,x,y+9,190,100);tree(a,x-87,y+71,.85,2);tree(a,x+97,y-36,.85,1);fence(a,x-90,y+75,180)}
   else{building(a,x,y+3,111,60,'#e4cc9a','#b98a66');tree(a,x-83,y+34,.9,1);fence(a,x-82,y+66,180);sheep(a,x+19,y+45);sheep(a,x+54,y+58,true);hay(a,x-60,y+61)}
  }else if(forest){
   if((i+j)%4===0){pond(a,x,y+10);pine(a,x-102,y+43,.95);pine(a,x+104,y+12,1);pine(a,x+73,y+66,.75)}
   else if((i+j)%4===1){building(a,x,y+21,122,60,'#d2b58a','#947c64');pine(a,x-88,y+65,.94);pine(a,x+90,y+37,1);pine(a,x-90,y-32,.72);fence(a,x-53,y+70,106)}
   else{for(let k=0;k<5;k++)pine(a,x-87+(k%3)*78,y-23+Math.floor(k/3)*85,.8+rnd()*.38);if((i+j)%4===2)flower(a,x+64,y+72,'#f0c97d')}
  }else if(city){
   if(i===2&&j===1){fountain(a,x,y-5);continue}
   const labels=['BAKERY','LIBRARY','BOOKS','FLOWERS','MARKET','CAFE','POST','TOYS'];
   if((i+j)%5===0){playground(a,x,y+4);tree(a,x-102,y+54,.8,2);tree(a,x+102,y+54,.8,1)}
   else{path(a,x-18,y+13,36,84);shop(a,x,y+14,labels[(i+j*3)%labels.length],colors[(i+j)%colors.length],['#a56e68','#739ba1','#9a8aaa','#c69862'][(i+j)%4]);
    tree(a,x-99,y+64,.7,2);tree(a,x+99,y+50,.7,0);rr(a,x-68,y+65,35,12,4,'#ad8b66','#8d7159',1.5);rr(a,x+40,y+65,32,12,4,'#ad8b66','#8d7159',1.5)}
  }else{
   if((i+j)%5===0){pond(a,x,y+19);ellipse(a,x,y+19,75,43,'#c4e0e0','#a5c3c8',1.5);for(let k=0;k<4;k++)line(a,[[x-40+k*24,y+8],[x-24+k*24,y+15]],'#f3f7f1',3);pine(a,x-100,y+38,.92,true);snowman(a,x+92,y+55,.9)}
   else{path(a,x-15,y+15,30,69);snowyHouse(a,x,y+15,colors[(i+j)%colors.length],['#8a9ba8','#aa8582','#8d91b2','#a4a996'][(i+j)%4]);pine(a,x-85,y+52,.85,true);pine(a,x+85,y-6,.75,true);snowman(a,x+57,y+72,.8)}
  }
 }
 scenicSchool(a);
 for(let x=65;x<W-55;x+=116){if(forest&&Math.abs(x-riverCenter(80))<100)continue;if(winter||forest)pine(a,x,89,.75+rnd()*.22,winter);else tree(a,x,89,.85+rnd()*.12,Math.floor(rnd()*4));if(forest&&Math.abs(x-riverCenter(H-50))<100)continue;if(winter||forest)pine(a,x,H-29,.8+rnd()*.2,winter);else tree(a,x,H-29,.9,2)}
 for(let y=225;y<H-70;y+=130){if(winter||forest){pine(a,72,y,.92,winter);pine(a,W-65,y,.88,winter)}else{tree(a,72,y,.85,1);tree(a,W-65,y,.85,2)}}
 a.strokeStyle=winter?'#b4c7cd':'#a3ac81';a.lineWidth=9;a.strokeRect(4,4,W-8,H-8);
}
function drawSnow(c,t){
 c.save();c.globalAlpha=.63;
 for(let i=0;i<45;i++){
 const x=((i*173.3+Math.sin(t*.42+i)*14+t*(6+(i%3)*2))%(vw+30)+vw+30)%(vw+30)-15;
 const y=((i*97+t*(11+(i%5)*2))%(vh+20))-10;
 ellipse(c,x,y,1.5+(i%4)*.55,1.5+(i%4)*.55,'#ffffff',null)
 }c.restore()
}
function drawLevelArt(c,theme,w,h){
 c.save();c.scale(w/380,h/180);
 const winter=theme==='winter',forest=theme==='forest';
 c.fillStyle=winter?'#dfebeb':forest?'#b1c59f':theme==='city'?'#d7d4b7':'#c4d29b';c.fillRect(0,0,380,180);
 line(c,[[0,145],[115,138],[210,148],[380,135]],'#d7be93',47);
 line(c,[[0,145],[115,138],[210,148],[380,135]],'#979f9b',39);
 line(c,[[0,145],[115,138],[210,148],[380,135]],'#e9e2cc',2);
 if(theme==='farm'){barn(c,119,102);cropField(c,275,73,130,82);sheep(c,230,119)}
 else if(forest){pine(c,40,112,1.1);pine(c,110,103,1.2);pine(c,277,114,1.2);pine(c,337,95,1.1);pond(c,192,73)}
 else if(theme==='city'){shop(c,90,97,'CAFE','#ddbb8c','#b47b6d');shop(c,268,97,'BOOKS','#91b7bb','#758c9b');fountain(c,182,116)}
 else if(winter){snowyHouse(c,112,98,'#cfa18c','#91a0b3');pine(c,25,113,.9,true);pine(c,267,106,1,true);snowman(c,205,119,1.1);pine(c,343,121,.9,true)}
 else{building(c,105,99,95,60,'#db9d88','#b17b66');building(c,256,99,101,60,'#e7c37d','#7899a8');tree(c,192,114,1.1,1);tree(c,29,105,.8,2)}
 rr(c,147,135,68,23,5,'#f3c84f','#8f663a',2);for(let i=0;i<4;i++)rr(c,154+i*12,137,8,8,1,'#8eaab0',null);ellipse(c,157,158,7,7,'#4e4d42',null);ellipse(c,205,158,7,7,'#4e4d42',null);
 c.restore()
}
