"use strict";
// Traced in native painting pixels. The flowering central roundabout is
// bordered by separate holiday district loops and connected at real junctions.
const FEST_LAYOUT={
 width:1672,height:941,roadWidth:55,stamp:[222,123,272,204],
 points:{
  santa:[145,182],pumpkin:[47,503],school:[451,827],southWest:[614,805],
  midSW:[694,534],midNW:[718,326],snow:[821,309],midNE:[925,326],
  easter:[1264,71],gold:[1639,428],southEast:[1317,695],
  fairy:[1112,600],midSE:[971,534],harvest:[995,859]
 },
 roads:[
  ['santa','S','pumpkin',[[114,228],[104,271],[73,315],[42,362],[27,408],[28,452]]],
  ['pumpkin','S','school',[[72,552],[104,587],[137,622],[159,668],[182,720],[215,767],[260,794],[318,815],[384,825]]],
  ['school','E','southWest',[[502,825],[550,817],[584,805]]],
  ['southWest','N','midSW',[[645,765],[662,715],[676,666],[687,615],[701,579],[701,550]]],
  ['midSW','N','midNW',[[663,501],[645,470],[648,434],[665,394],[689,356]]],
  ['midNW','W','santa',[[686,293],[625,277],[580,238],[550,210],[520,163],[486,120],[437,94],[381,81],[323,82],[261,94],[212,117],[172,148]]],
  ['midNW','E','snow',[[751,313],[782,309]]],
  ['snow','E','midNE',[[861,308],[893,314]]],
  ['midNE','E','easter',[[975,297],[1018,260],[1045,213],[1081,162],[1122,120],[1174,92],[1219,77]]],
  ['easter','E','gold',[[1322,75],[1384,95],[1441,122],[1491,168],[1534,224],[1583,268],[1616,290],[1637,337],[1642,384]]],
  ['gold','S','southEast',[[1633,480],[1608,526],[1575,565],[1530,599],[1475,622],[1416,641],[1368,660],[1340,680]]],
  ['southEast','W','fairy',[[1285,670],[1245,645],[1197,629],[1151,621]]],
  ['fairy','W','midSE',[[1081,590],[1045,572],[1001,554]]],
  ['midSE','N','midNE',[[975,493],[977,455],[963,409],[941,368]]],
  ['midSW','E','midSE',[[740,530],[790,529],[839,530],[891,529],[931,527]]],
  ['southWest','E','harvest',[[659,826],[707,850],[766,863],[826,871],[882,868],[940,862]]],
  ['harvest','N','southEast',[[1049,865],[1105,866],[1160,859],[1211,843],[1255,811],[1288,765],[1305,727]]]
 ],
 stops:[
  ['santa',55,52],['pumpkin',69,34],['fairy',45,-24],['gold',-75,41],
  ['harvest',-13,-54],['easter',18,105],['snow',66,-43]
 ],
 spawn:'midSW',spawnDir:'E',school:'school',door:[454,716],
 decor:{
  snow:[[188,120,320,197],[615,12,389,262]],
  leaves:[[87,336,325,172],[733,562,520,248]],
  magic:[[1118,391,30],[1250,421,29],[1306,555,36],[1547,394,30],[1168,214,21],[364,111,15]],
  lanterns:[[84,465,30],[219,522,32],[335,515,34],[995,115,24],[641,127,25],[363,142,20]],
  lights:[[300,267,20],[450,267,20],[265,263,17],[349,174,17],[386,205,19],[647,127,19],[717,141,21],[788,150,20],[990,116,18],[1290,245,20],[1171,245,17],[1390,425,22],[1488,452,17],[1194,536,20],[1109,515,17],[1280,522,17],[240,463,21],[318,461,20],[419,483,14],[454,691,20],[334,625,17],[575,626,18],[883,700,15],[1018,675,20]],
  actors:[
   ['bell',0,365,291,38,43,'Jingle, jingle!'],
   ['ice',7,956,217,37,39,'A sparkling snowflake!'],
   ['balloon',8,1129,290,38,51,'The Easter balloons sway in the breeze!'],
   ['pinwheel',9,1485,518,37,53,'Round and round!'],
   ['star',2,1300,477,34,45,'A fairy wish!'],
   ['pumpkin',4,453,507,39,44,'A friendly glowing pumpkin!'],
   ['harvest',11,1188,777,45,42,'A bountiful autumn harvest!'],
   ['bell',0,594,735,34,39,'Ring the school bell!']
  ]
 },
 treasures:[
  {name:'Christmas present',icon:'🎁',clue:'Look near the Christmas cottage.',at:[512,320],sprite:5},
  {name:'Easter egg',icon:'🥚',clue:'Look in the spring garden.',at:[1388,307],sprite:1},
  {name:'Lucky pot of gold',icon:'🍀',clue:'Look near the rainbow garden.',at:[1537,516],sprite:3},
  {name:'Gingerbread house',icon:'🍪',clue:'Look by the school flower garden.',at:[267,735],sprite:10}
 ]
};
const FEST_SPRITE_RECTS=Array.from({length:12},(_,i)=>[i%4*362+3,Math.floor(i/4)*362+3,356,356]);
