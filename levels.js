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
 ],palette:['#dfcfac','#d8d4b2','#969c94']}
];
const KID_COLORS=['#db816f','#548bbd','#b485c4','#6da577','#dfb155','#b26f51','#6c9aa9','#c478aa','#83ad68','#da9361'];
