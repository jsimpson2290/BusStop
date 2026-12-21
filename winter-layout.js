"use strict";
// Native painting coordinates. Connected village loops skirt the frozen
// skating pond and gardens. The school has its own low-speed drop-off lane.
const WINTER_LAYOUT={
 width:1672,height:941,roadWidth:57,stamp:[123,355,221,139],
 points:{
  nwJ:[132,319],north:[303,123],northEastBend:[471,233],northFront:[275,321],upperLeftJ:[461,362],
  west:[70,459],westBottom:[361,527],lowerLeftJ:[499,524],upperLeftCenter:[536,445],
  pond:[757,405],upperCenterEast:[974,434],centerBottom:[746,632],lowerCenterEast:[978,634],
  upperRightJ:[1128,372],shop:[1459,282],park:[1617,439],rightJ:[1342,577],
  lowJ:[1056,714],lowerJ:[1057,798],rightBend:[1513,742],eastBottom:[1320,879],
  southCottages:[800,862],school:[402,903],schoolEnd:[174,891]
 },
 roads:[
  ['nwJ','N','north',[[112,269],[120,221],[148,183],[187,148],[241,133],[266,124]]],
  ['north','E','northEastBend',[[345,127],[389,133],[429,157],[457,188]]],
  ['northEastBend','S','upperLeftJ',[[470,274],[460,309],[457,338]]],
  ['upperLeftJ','W','northFront',[[430,355],[398,349],[351,338],[314,329]]],
  ['northFront','W','nwJ',[[233,319],[192,319],[150,323]]],
  ['nwJ','S','west',[[102,361],[80,395],[71,426]]],
  ['west','S','westBottom',[[84,502],[100,526],[130,551],[172,566],[219,568],[275,560],[320,539]]],
  ['westBottom','E','lowerLeftJ',[[402,520],[444,524],[484,531]]],
  ['upperLeftJ','S','upperLeftCenter',[[486,383],[511,409]]],
  ['upperLeftCenter','S','lowerLeftJ',[[522,475],[510,501]]],
  ['upperLeftCenter','E','pond',[[574,441],[633,425],[691,413]]],
  ['pond','E','upperCenterEast',[[814,408],[873,415],[929,420],[956,431]]],
  ['lowerLeftJ','E','centerBottom',[[527,571],[572,606],[624,631],[687,642]]],
  ['centerBottom','E','lowerCenterEast',[[798,638],[853,632],[905,633],[959,634]]],
  ['upperCenterEast','S','lowerCenterEast',[[980,458],[991,481],[1000,501],[1007,529],[1007,551],[1002,576],[991,602]]],
  ['upperCenterEast','E','upperRightJ',[[1018,412],[1065,396],[1110,382]]],
  ['upperRightJ','N','shop',[[1159,317],[1197,282],[1248,262],[1308,254],[1364,265],[1414,281]]],
  ['shop','E','park',[[1518,293],[1567,323],[1600,366],[1611,405]]],
  ['park','S','rightJ',[[1607,478],[1583,519],[1540,548],[1492,566],[1442,572],[1386,569]]],
  ['upperRightJ','E','rightJ',[[1149,413],[1178,450],[1214,485],[1259,526],[1309,549]]],
  ['rightJ','S','lowJ',[[1310,609],[1293,620],[1254,631],[1198,637],[1150,653],[1106,679],[1079,699]]],
  ['lowerCenterEast','E','lowJ',[[1003,663],[1030,690]]],
  ['lowJ','S','lowerJ',[[1055,742],[1055,770]]],
  ['rightJ','E','rightBend',[[1332,608],[1342,621],[1373,632],[1420,646],[1457,665],[1493,697],[1507,721]]],
  ['rightBend','S','eastBottom',[[1512,788],[1494,825],[1468,851],[1424,864],[1372,878]]],
  ['eastBottom','W','lowerJ',[[1248,879],[1186,869],[1137,856],[1094,827]]],
  ['lowerJ','W','southCottages',[[1019,833],[980,853],[924,862],[863,860]]],
  ['southCottages','W','school',[[745,871],[685,878],[631,869],[567,875],[509,882],[454,894]]],
  ['school','W','schoolEnd',[[355,893],[308,882],[254,876],[217,876],[195,881]]]
 ],
 stops:[
  ['north',54,83],['northFront',-23,-35],['west',64,18],['westBottom',11,-45],
  ['pond',3,-46],['centerBottom',-11,-37],['shop',7,-38],['park',-65,18],
  ['eastBottom',-14,-43],['southCottages',14,-39]
 ],
 spawn:'upperLeftCenter',spawnDir:'E',school:'school',door:[403,800],
 decor:{
  chimneys:[[291,147],[353,180],[212,379],[331,370],[706,444],[808,442],[883,460],[1125,472],[1556,103],[871,680],[1262,670],[1367,690]],
  skate:[[788,258,103,55],[796,259,58,32]],
  sleds:[[1368,78,-99,102]],
  actors:[
   ['bird',0,545,343,13,4,37,34,'Hello, red cardinal!'],
   ['bird',0,1152,543,12,3,31,30,'A cardinal in the snow!'],
   ['bunny',1,192,518,17,5,42,44,'Hop hop! A little snow bunny.'],
   ['bunny',1,952,726,13,4,35,38,'A cozy little snow bunny!'],
   ['fox',2,95,684,15,4,53,45,'A little fox enjoying the snow!'],
   ['fox',2,1583,677,12,4,46,40,'A red fox in the forest!'],
   ['snowman',8,1310,467,0,0,50,57,'A friendly snowman!'],
   ['lantern',11,651,817,0,0,34,40,'A warm little winter lantern.']
  ],
  pines:[[43,299,43,61],[567,674,44,61],[718,803,37,52],[1093,246,41,58],[1607,601,47,62],[1545,881,42,58]],
  ice:[[702,249,34],[818,302,40],[921,244,28],[740,164,22],[1340,133,16]],
  lights:[[254,248,18],[317,244,15],[384,246,18],[187,473,17],[244,465,14],[295,455,18],[341,456,17],[670,565,20],[780,565,20],[866,555,18],[1167,566,19],[1475,220,20],[1565,201,18],[1393,197,15],[631,291,18],[980,309,18],[1245,399,19],[1437,409,16],[1483,411,16],[223,782,17],[402,775,24],[266,720,18],[533,720,18],[594,785,17],[812,778,19],[904,781,18],[1217,788,20],[1323,783,17]]
 },
 treasures:[
  {name:'Sparkling snowflake',icon:'❄️',clue:'Look beside the frozen pond.',at:[1017,343],sprite:6},
  {name:'Warm winter mittens',icon:'🧤',clue:'Look beside the little purple chalet.',at:[1229,586],sprite:7},
  {name:'Snowy pinecones',icon:'🌲',clue:'Look close to the snowy school garden.',at:[283,828],sprite:9},
  {name:'Hot cocoa',icon:'☕',clue:'Look near the alpine shop.',at:[1607,242],sprite:10}
 ]
};
const WINTER_SPRITE_RECTS=[[24,42,326,310],[388,32,310,322],[737,34,334,322],[1090,4,334,371],[8,396,349,298],[406,372,279,333],[746,379,307,325],[1080,371,358,334],[68,703,302,376],[400,714,313,359],[749,705,309,368],[1103,699,291,381]];
