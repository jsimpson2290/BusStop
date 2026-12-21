"use strict";
// Floating isles are arranged in an asymmetric crown, rather than a city grid.
// Coordinates are actual game units, including the matching painted bridge deck.
const CLOUD_LAYOUT={
 width:2940,height:1950,roadWidth:108,
 points:{
   wind:[480,605],northWest:[970,580],stars:[1480,470],northEast:[2005,555],balloon:[2480,765],
   east:[2440,1190],falls:[1940,1615],south:[1320,1710],fairy:[620,1612],
   west:[440,1080],academy:[1470,1100],start:[870,1160]
 },
 roads:[
  ['wind','E','northWest',[[640,634],[790,645]]],['northWest','E','stars',[[1100,555],[1310,480]]],
  ['stars','E','northEast',[[1630,458],[1810,497]]],['northEast','E','balloon',[[2160,602],[2280,725]]],
  ['balloon','S','east',[[2540,882],[2530,1050]]],
  ['east','S','falls',[[2390,1357],[2210,1513],[2080,1591]]],
  ['falls','W','south',[[1780,1660],[1550,1737]]],
  ['south','W','fairy',[[1100,1675],[900,1640]]],
  ['fairy','N','west',[[402,1640],[255,1495],[255,1325],[338,1150]]],
  ['west','N','wind',[[390,923],[399,766]]],
  ['west','E','start',[[585,1043],[735,1059],[810,1108]]],
  ['start','E','academy',[[1010,1176],[1200,1140]]],
  ['academy','E','east',[[1670,1122],[1930,1152],[2180,1160]]],
  ['academy','S','south',[[1480,1290],[1368,1480],[1320,1588]]]
 ],
 // x,y,w,h position the island's original art; docking pads sit just below
 // its landscaped front edge. The bridge layer is always visually connected.
 islands:[
  {name:'Breezy Mill',sprite:1,node:'wind',x:480,y:442,w:560,h:510},
  {name:'Starlight Observatory',sprite:2,node:'stars',x:1480,y:318,w:550,h:475},
  {name:'Balloon Harbor',sprite:5,node:'balloon',x:2480,y:606,w:575,h:520},
  {name:'Rainbow Falls',sprite:4,node:'falls',x:1940,y:1459,w:595,h:510},
  {name:'Fairy Grove',sprite:3,node:'fairy',x:620,y:1455,w:590,h:515},
  {name:'Cloudtop Academy',sprite:0,node:'academy',x:1470,y:905,w:660,h:610}
 ],
 pickup:[
  {node:'wind',name:'Willow',sprite:1,dx:-95,dy:-48,color:'#b39bda'},
  {node:'fairy',name:'Rowan',sprite:2,dx:-80,dy:-42,color:'#76bea7'},
  {node:'stars',name:'Jasper',sprite:3,dx:-80,dy:-48,color:'#83b86c'},
  {node:'northWest',name:'Poppy',sprite:4,dx:-10,dy:-25,color:'#ef9db6'},
  {node:'falls',name:'Skye',sprite:5,dx:94,dy:-48,color:'#efc15d'},
  {node:'balloon',name:'Finn',sprite:6,dx:-85,dy:-48,color:'#80b8df'}
 ],
 treasures:[
  {name:'Breeze feather',clue:'Near the windmill landing.',at:[665,505]},
  {name:'Starlight feather',clue:'Near the observatory garden.',at:[1645,380]},
  {name:'Meadow feather',clue:'At the edge of Fairy Grove.',at:[813,1530]},
  {name:'Rainbow feather',clue:'Near the waterfall island.',at:[2120,1537]},
  {name:'Balloon feather',clue:'At the balloon harbor.',at:[2675,687]}
 ],
 school:'academy',spawn:'start',spawnDir:'W'
};
