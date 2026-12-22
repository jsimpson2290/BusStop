"use strict";
// Connected garden districts retain the asymmetric, looped steering graph.
// The three connected loops remain intact; the academy landing is slightly south
// to create a protected sky opening in the middle of the garden.
const CLOUD_LAYOUT={
 width:2940,height:1950,roadWidth:150,
 points:{
   wind:[480,605],northWest:[970,580],stars:[1480,470],northEast:[2005,555],balloon:[2480,765],
   east:[2440,1190],falls:[1940,1615],south:[1320,1710],fairy:[620,1612],
   west:[440,1080],academy:[1470,1210],start:[870,1160]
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
  ['start','E','academy',[[1010,1189],[1200,1222]]],
  ['academy','E','east',[[1670,1217],[1930,1220],[2180,1200]]],
  ['academy','S','south',[[1480,1340],[1368,1480],[1320,1588]]]
 ],
 // The school floats alone in a sky-filled garden opening.
 islands:[
  {name:'Breezy Mill',sprite:1,node:'wind',x:480,y:350,w:430,h:350},
  {name:'Starlight Observatory',sprite:2,node:'stars',x:1480,y:250,w:410,h:340},
  {name:'Balloon Harbor',sprite:5,node:'balloon',x:2470,y:486,w:420,h:370},
  {name:'Rainbow Fountain',sprite:4,node:'falls',x:1940,y:1422,w:350,h:230},
  {name:'Fairy Grove',sprite:3,node:'fairy',x:620,y:1380,w:430,h:315},
  {name:'Cloudtop Academy',sprite:0,node:'academy',x:1470,y:765,w:480,h:355}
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
  {name:'Breeze feather',clue:'Near the windmill garden.',at:[665,505]},
  {name:'Starlight feather',clue:'Near the observatory garden.',at:[1645,380]},
  {name:'Meadow feather',clue:'Among the flowers of Fairy Grove.',at:[813,1530]},
  {name:'Rainbow feather',clue:'Near the rainbow fountain.',at:[2120,1537]},
  {name:'Balloon feather',clue:'At the balloon harbor.',at:[2675,687]}
 ],
 // Only the bus landing is a road node; the path across the rainbow
 // is a separate, pedestrian-only route for the end-of-trip sequence.
 academyWalk:{sky:{x:1490,y:850,rx:520,ry:190},startY:1132,bridgeTopY:885,doorY:818,bridgeWidth:130},
 school:'academy',spawn:'start',spawnDir:'W'
};
