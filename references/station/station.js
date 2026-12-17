exports.sets={};
// Original 540 x 960 portrait scene. Fixed scenery, one local clock for the lamp and train.
exports.sets.station=({c,box,sky,oval,glow,path,at,end,local:t})=>{
  const dark='#121629',rim='#66759a'
  const stroke=(d,col,w=2)=>path(d,null,col,w)
  const on=t<2&&(t<1||Math.sin(16*t)>0)
  box(0,0,540,960,sky(0,470,'#0e1533','#354875','#aa8895'))
  for(let i=0;i<123;i++)oval((i*167.97)%540,(i*83.15)%330,1,1,'#fff3c67a')
  glow(379,193,157,'#fffbe640');oval(379,193,38,38,'#ffe9c1')
  for(let j=0;j<3;j++){
    for(let i=0;i<50;i++){
      let x=i*13-20,y=359+40*j+19*Math.sin(i*.22+j)
      oval(x,y,59,43+10*Math.cos(i*5.3),['#474869','#2b3856','#192941'][j])
    }
  }
  for(let i=0;i<7;i++){
    let x=391+125*Math.pow(.72,i), y=465-107*Math.pow(.72,i)
    box(x,y,4,492-y,dark);box(x-13,y,29,4,dark)
    stroke('M'+x+' '+y+'q-29 30 -49 26',dark,1)
  }
  box(0,468,540,492,sky(468,490,'#334059','#151d32','#0c1426'))
  for(let i=0;i<1700;i++){
    let x=(i*273.67)%540,y=472+(i*99.09)%494
    oval(x,y,(y-450)*.01,1.4,i%2?'#716a7740':'#080f235a')
  }
  for(let i=0;i<21;i++){
    let r=7+i*i*1.23
    box(338-r*.54,470+r,r*1.08,1+r*.044,'#0c0e1d')
    box(338-r*.54,470+r,r*1.08,1+r*.008,'#9b81964a')
  }
  for(let sign of [-1,1]){
    let a=sign*177
    path('M338 468l'+a+' 496h14Z','#a9a4ac',dark,2)
    stroke('M338 468l'+a+' 496','#e2c598',1.2)
  }
  path('M0 453H300L44 960H0Z','#192139')
  path('M0 453H294L0 931Z',sky(455,449,'#65576a','#2b364d','#37304a'))
  path('M283 455H292L0 930V863Z','#e5b355')
  for(let i=1;i<12;i++)box(0,453+i*i*3,283-i*i*1.8,2,'#171e345c')
  // Platform building, gridded windows and canopy
  box(0,320,190,141,'#4e3944')
  for(let i=0;i<19;i++)box(i*10,320,2,141,'#21192b')
  for(let x of [31,102]){
    box(x,359,47,61,'#f1a95a')
    for(let j=1;j<4;j++)box(x,359+j*14,47,2,dark)
    box(x+22,359,3,61,dark);glow(x+20,383,66,'#ff9e4044')
  }
  path('M0 245L234 322V336L0 318Z','#232032',dark,4)
  stroke('M0 245L234 322','#c39778')
  for(let x of [17,178])box(x,315,9,154,dark)
  box(82,170,12,401,dark);box(83,170,2,400,rim)
  stroke('M88 210V150Q88 120 114 120H187Q212 120 212 150',dark,10)
  stroke('M90 204V154Q90 122 115 122H185',rim,2)
  oval(212,178,21,29,on?'#fff4ce':'#444457',dark)
  path('M164 170L197 144H226L259 170Z','#335664',dark,3)
  if(on){glow(212,184,176,'#ffd073b0');glow(213,188,44,'#fff9d5dc');oval(103,560,106,31,'#ffb65121')}
  box(18,235,221,74,dark);box(22,239,213,66,on?'#fce6b9':'#b2b0b5')
  c.textAlign='center';c.font='27px Dialog';c.fillStyle=dark;c.fillText('สถานีบ้านนา',128,272)
  c.font='13px Dialog';c.fillText('BAN NA    •    04',128,294)
  for(let i=0;i<66;i++){
    let x=(i*119.4)%540
    stroke('M'+x+' 963q-5 -55 '+(i%2?24:-25)+' '+(-49-i%9*9),dark,5)
  }
  if(t<2.15)return
  let z=.014+1.43*((t-2.15)/3.85)**2
  at(338,470+z*142,z)
  oval(0,4,109,16,'#080d1e88')
  for(let x of [-55,55])box(x-14,-27,28,29,dark)
  path('M-93 -30V-189Q-92 -226 -55 -226H55Q92 -226 93 -189V-30Z',sky(-228,194,'#8da2ad','#e4c79a','#b54c36'),dark,5)
  path('M-86 -117V-181Q-85 -202 -65 -202H65Q85 -202 86 -181V-117Z','#122439',dark,3)
  for(let x of [-74,6]){
    box(x,-176,68,50,sky(-176,52,'#516d82','#1f324b'))
    stroke('M'+(x+5)+' -129l40 -20',dark,3)
    box(x,-110,68,4,'#fbd18c')
  }
  box(-93,-81,186,47,'#9f3e34');box(-91,-81,182,7,'#f5cc82')
  box(-88,-38,176,17,dark);box(-23,-43,46,22,'#353647')
  for(let x of [-60,60]){
    oval(x,-59,13,13,'#fff7dc',dark,3)
    glow(x,-59,92,'#ffae4ba8')
    path('M'+(x-10)+' -56l-82 230h194l-91 -230Z',sky(-56,230,'#ffd27760','#fff1d500'),null)
  }
  oval(0,-194,9,9,'#fffada');glow(0,-194,140,'#ffcd7777')
  end()
}

