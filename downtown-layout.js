"use strict";
// Two full-size 1672px paintings joined side by side. Local streets form
// ordinary downtown blocks; east/west crossings connect the districts.
const TOWN_LAYOUT={
 width:3344,panelWidth:1672,height:941,roadWidth:42,stamp:[695,126,293,307],
 points:{
  nw:[97,116],bakeryNorth:[328,101],northWest:[578,101],civicNorth:[982,101],northEast:[1103,101],ne:[1565,123],
  bakeryWest:[79,315],west:[79,485],civicWest:[578,485],fountain:[842,485],civicEast:[1103,485],libraryEast:[1565,322],east:[1565,485],
  marketWest:[578,676],sw:[96,837],school:[333,852],southWest:[578,852],market:[835,852],southEast:[1103,852],park:[1368,852],se:[1570,842]
 },
 roads:[
  ['nw','E','bakeryNorth',[[110,105],[132,101],[200,101],[266,101]]],
  ['bakeryNorth','E','northWest',[]],
  ['northWest','E','civicNorth',[[630,101],[800,101],[845,101],[925,101]]],
  ['civicNorth','E','northEast',[]],
  ['northEast','E','ne',[[1210,101],[1380,101],[1507,101],[1530,110],[1548,120]]],
  ['nw','S','bakeryWest',[[85,137],[79,164],[79,229]]],
  ['bakeryWest','S','west',[]],
  ['west','S','sw',[[79,585],[79,760],[79,804],[85,824]]],
  ['northWest','S','civicWest',[]],
  ['civicWest','S','marketWest',[]],
  ['marketWest','S','southWest',[]],
  ['northEast','S','civicEast',[]],
  ['civicEast','S','southEast',[]],
  ['ne','S','libraryEast',[]],
  ['libraryEast','S','east',[]],
  ['east','S','se',[[1569,533],[1570,625],[1570,725],[1570,805]]],
  ['west','E','civicWest',[]],
  ['civicWest','E','fountain',[]],
  ['fountain','E','civicEast',[]],
  ['civicEast','E','east',[]],
  ['sw','E','school',[[113,848],[139,852],[235,852]]],
  ['school','E','southWest',[]],
  ['southWest','E','market',[]],
  ['market','E','southEast',[]],
  ['southEast','E','park',[]],
  ['park','E','se',[[1490,852],[1530,850],[1548,844]]]
 ],
 stops:[
  ['market',-10,-33],['bakeryNorth',7,-15],['bakeryWest',43,25],['fountain',-40,-36],
  ['eFire',-27,-35],['ePark',-16,-34],['eMuseum',-8,-37],['eGarden',0,-15]
 ],
 spawn:'southWest',spawnDir:'E',school:'school',door:[333,750],
 decor:{
  fountain:[843,373,70,38],
  pigeons:[[752,436,23,8],[926,391,18,11],[390,431,24,5],[1300,790,17,7],
    [1672+465,420,18,8],[1672+801,797,23,9],[1672+1474,789,17,7]],
  walkers:[[748,322,21,9],[905,793,27,6],[1291,347,20,8],[315,799,31,6],
    [1672+328,442,34,4],[1672+837,439,25,5],[1672+380,790,35,5],[1672+1270,807,17,4],[1672+1340,434,18,4]],
  cyclist:[[1340,804,43,8],[1672+328,806,75,4]],
  musicians:[[1284,718],[1672+1265,775]],
  banners:[[355,408,36],[742,674,34],[1513,416,37],[1672+420,427,36],[1672+977,427,35]],
  balloons:[[769,759,38],[1038,743,32],[1672+1178,788,33],[1672+1497,766,35]],
  dogs:[[1202,776,22,6],[1672+1237,800,19,5]],
  lights:[[176,385,20],[303,385,20],[526,246,21],[688,329,19],[993,327,20],[843,246,24],[1295,247,24],[1451,379,24],[333,715,24],[766,642,24],[901,641,23],[984,725,19],[1284,710,19],[1431,704,18],[1562,737,17],
   [1672+253,373,22],[1672+335,373,22],[1672+843,327,26],[1672+679,303,22],[1672+1015,303,22],[1672+1461,364,20],[1672+335,738,23],[1672+842,680,24],[1672+1235,655,20],[1672+1464,657,20]],
  marquee:Array.from({length:11},(_,i)=>[1672+751+i*18,253]).concat(Array.from({length:11},(_,i)=>[1672+751+i*18,287])),
  carouselLights:[[1672+1268,625],[1672+1295,633],[1672+1323,638],[1672+1351,641],[1672+1379,638],[1672+1407,633],[1672+1434,625]],
  garden:[[1672+1208,375,21,18],[1672+1370,411,20,15]]
 },
 treasures:[
  {name:'Golden town key',icon:'🗝️',clue:'Look near the town hall fountain.',at:[1005,423],sprite:8},
  {name:'Morning newspaper',icon:'📰',clue:'Look near the bakery patio.',at:[456,437],sprite:9},
  {name:'Toy fire truck',icon:'🚒',clue:'Explore the eastern firehouse.',at:[1672+397,452],sprite:10},
  {name:'Flower bouquet',icon:'💐',clue:'Look near the eastern greenhouse garden.',at:[1672+1486,421],sprite:11}
 ]
};
const TOWN_SPRITE_RECTS=[[33,61,306,321],[397,16,230,388],[700,18,358,390],[1134,9,275,395],[46,405,278,342],[375,433,297,306],[731,417,261,338],[1043,414,398,331],[82,767,178,309],[321,775,333,289],[675,774,410,301],[1107,759,302,319]];
// Same street scale, but different landmarks and stops in the east.
{
 const X=TOWN_LAYOUT.panelWidth;
 const p={
  eNW:[83,124],eNW2:[578,101],eNE2:[1103,101],eGarden:[1350,101],eNE:[1583,116],
  eW:[83,485],eFire:[333,485],eWM:[578,485],eTheatre:[842,485],eEM:[1103,485],eE:[1599,485],
  eSW:[83,847],eSW2:[578,851],eMuseum:[844,851],eSE2:[1103,851],ePark:[1350,851],eSE:[1583,837]
 };
 const roads=[
  ['eNW','E','eNW2',[[105,108],[132,101],[250,101]]],['eNW2','E','eNE2',[]],['eNE2','E','eGarden',[]],
  ['eGarden','E','eNE',[[1470,101],[1531,101],[1555,105]]],
  ['eNW','S','eW',[]],['eW','S','eSW',[]],
  ['eNW2','S','eWM',[]],['eWM','S','eSW2',[]],
  ['eNE2','S','eEM',[]],['eEM','S','eSE2',[]],
  ['eNE','S','eE',[[1594,139],[1599,165],[1599,350]]],
  ['eE','S','eSE',[[1599,600],[1599,748],[1599,804],[1593,825]]],
  ['eW','E','eFire',[]],['eFire','E','eWM',[]],['eWM','E','eTheatre',[]],['eTheatre','E','eEM',[]],['eEM','E','eE',[]],
  ['eSW','E','eSW2',[[108,849],[137,851],[250,851]]],['eSW2','E','eMuseum',[]],['eMuseum','E','eSE2',[]],['eSE2','E','ePark',[]],['ePark','E','eSE',[[1519,851],[1551,847],[1571,841]]]
 ];
 for(const [key,[x,y]] of Object.entries(p))TOWN_LAYOUT.points[key]=[X+x,y];
 for(const [u,d,v,via] of roads)TOWN_LAYOUT.roads.push([u,d,v,via.map(([x,y])=>[X+x,y])]);
 TOWN_LAYOUT.roads.push(
  ['ne','E','eNW',[[1620,123],[1660,123],[1672,124],[1701,126],[1734,125]]],
  ['east','E','eW',[[1625,485],[1672,485],[1728,485]]],
  ['se','E','eSW',[[1620,842],[1660,842],[1672,844],[1704,846],[1732,847]]]
 );
}
