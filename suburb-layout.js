"use strict";
// The three shared-edge loops are plotted on the actual papercraft painting.
// All intersections and pickups are on the paved lanes, never scenery.
const SUBURB_LAYOUT={
 width:1672,height:941,roadWidth:48,stamp:[125,313,236,135],
 points:{
  leftJ:[429,324],leftTop:[244,242],west:[46,530],school:[286,787],leftLow:[515,713],
  southHomes:[723,814],centerLow:[1138,713],rightHomes:[1388,805],east:[1620,488],
  northHomes:[1381,123],rightJ:[1093,310],centerTop:[807,114],iceCream:[614,151]
 },
 roads:[
  ['leftJ','W','leftTop',[[400,298],[372,273],[340,255],[310,245],[277,240]]],
  ['leftTop','W','west',[[192,250],[148,268],[111,297],[82,333],[61,381],[49,427],[46,479]]],
  ['west','S','school',[[51,585],[61,647],[78,696],[106,736],[144,764],[191,783],[238,787]]],
  ['school','E','leftLow',[[334,786],[385,782],[433,768],[468,745],[494,721]]],
  ['leftJ','S','leftLow',[[428,363],[416,408],[401,448],[384,472],[400,496],[435,533],[460,575],[484,629],[501,675]]],
  ['leftJ','N','iceCream',[[449,289],[469,253],[493,219],[525,193],[563,171],[588,160]]],
  ['iceCream','E','centerTop',[[659,135],[702,124],[746,117],[776,114]]],
  ['centerTop','E','rightJ',[[866,117],[923,126],[973,146],[1016,175],[1046,213],[1071,263]]],
  ['rightJ','S','centerLow',[[1095,354],[1095,400],[1104,443],[1124,487],[1145,533],[1151,578],[1151,624],[1147,668]]],
  ['leftLow','E','southHomes',[[548,744],[580,769],[616,786],[656,800],[692,810]]],
  ['southHomes','E','centerLow',[[775,817],[825,816],[878,811],[930,805],[982,795],[1035,777],[1078,752],[1116,726]]],
  ['rightJ','N','northHomes',[[1121,266],[1152,221],[1189,184],[1233,152],[1282,131],[1332,122]]],
  ['northHomes','E','east',[[1427,121],[1474,132],[1514,161],[1547,201],[1571,254],[1591,314],[1607,374],[1617,426]]],
  ['east','S','rightHomes',[[1616,551],[1604,612],[1586,673],[1561,725],[1529,759],[1485,787],[1438,800]]],
  ['centerLow','E','rightHomes',[[1161,743],[1196,772],[1241,791],[1289,801],[1340,805]]]
 ],
 stops:[
  ['southHomes',-22,-40],['leftTop',2,-38],['northHomes',-10,-36],['rightHomes',-44,-36],['iceCream',-8,-39]
 ],
 spawn:'leftLow',spawnDir:'E',school:'school',door:[289,709],
 decor:{
  pond:[[777,465,69,30],[803,470,45,23],[754,477,32,19]],
  butterflies:[[545,449,30,33],[584,510,23,16],[1489,553,32,15],[306,444,22,17]],
  actors:[['puppy',2,1450,385,24,6,46,40,'Woof! A happy neighborhood puppy.'],['bird',3,975,573,15,7,30,31,'A little bluebird says hello!'],['bird',3,191,485,17,7,30,29,'Good morning, bluebird!'],['puppy',2,1016,700,15,5,40,38,'A playful puppy in the garden!']],
  pinwheels:[[611,398,37],[1567,532,38]],
  flowers:[[509,389,27],[615,539,31],[936,383,29],[1221,543,28],[1506,562,27],[400,704,28]],
  swings:[[1431,470,4,8],[1463,470,-5,8]],
  fountains:[],
  lights:[[228,414,20],[292,690,27],[639,349,18],[702,699,20],[921,695,20],[1275,304,22],[1460,321,20],[1390,708,19],[132,653,15]]
 },
 treasures:[
  {name:'Red kite',icon:'🪁',clue:'Look around the basketball park.',at:[983,353],sprite:8},
  {name:'Ice cream cone',icon:'🍦',clue:'Look beside the ice cream shop.',at:[690,373],sprite:9},
  {name:'Little ladybug',icon:'🐞',clue:'Look in the school flower garden.',at:[377,716],sprite:10},
  {name:'Watering can',icon:'🌱',clue:'Look near the playground garden.',at:[1517,559],sprite:11}
 ]
};
// Sprites are cut into measured regions after atlas generation.
const SUBURB_SPRITE_RECTS=[[25,27,329,327],[367,33,355,300],[723,29,339,319],[1077,39,348,305],[59,368,266,340],[362,371,365,342],[761,366,300,347],[1119,371,285,335],[17,718,330,365],[416,718,245,365],[715,762,351,290],[1076,744,366,320]];
