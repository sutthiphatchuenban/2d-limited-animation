const ink='#1a1c2b', gold='#f4c868';

function sparkle(k,x,y,r,col='#fff3c4'){
 const {path}=k;
 path(`M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z`,col);
}

function giftBox(k,x,y,z,rot,body,bodyDark,ribbon){
 const {at,end,box,path,oval,glow,sky}=k;
 at(x,y,z,rot);
 glow(0,0,54,'rgba(255,220,126,0.34)');
 // Shaded box body & lid with lip shadow
 box(-21,-18,42,38,sky(-18,20,body,bodyDark),ink,2.4);
 box(-21,-14,42,5,'rgba(12,10,24,0.34)');
 box(-24,-24,48,11,sky(-24,-13,body,bodyDark),ink,2.4);
 box(-23,-23,46,2.2,'rgba(255,245,216,0.35)');
 // Golden ribbon wrap + star medallion seal
 box(-4.5,-24,9,44,sky(-24,20,'#ffe79c',ribbon,'#c48832'),ink,1.6);
 box(-21,-4,42,7,ribbon);
 oval(0,3,9,9,'#b83539',ink,1.8);
 sparkle(k,0,3,6,'#ffea9e');
 // Sculpted ribbon bow loops
 path('M0 -24C-16 -40 -22 -24 -4 -24ZM0 -24C16 -40 22 -24 4 -24Z',ribbon,ink,2.0);
 oval(0,-24,4.5,3.5,'#ffea9e',ink,1.6);
 end();
}

function snowPine(k,x,y,s,col,shade){
 const {at,end,path}=k;
 at(x,y,s);
 // Deep silhouette trunk & 3 tiered scalloped evergreen boughs
 path('M-8 26H8V44H-8Z','#181a28',ink,1.8);
 path('M0 -128L-36 -66H-15L-48 -14H-20L-58 36Q0 46 58 36L20 -14H48L15 -66H36Z',col,ink,2.2);
 // Right-side cool forest shading
 path('M0 -128L15 -66H36L20 -14H48L58 36Q28 42 0 41Z',shade);
 // Sculpted snow caps draping over each pine tier
 path('M0 -128L-22 -90Q-10 -82 0 -88Q10 -82 22 -90Z','#e2edf9');
 path('M-33 -60L-46 -36Q-30 -28 -16 -36Q-6 -28 8 -36Q22 -28 36 -36L28 -58Q10 -48 -10 -50Z','rgba(220,235,248,0.88)');
 path('M-46 -8L-56 14Q-36 22 -18 12Q0 22 18 12Q36 22 56 14L44 -8Q20 4 -20 4Z','rgba(205,224,244,0.82)');
 end();
}

function gear(k,x,y,r,teeth,rot,col,hi,holeCol){
 const {at,end,oval,box,path}=k;
 at(x,y,1,rot);
 // Gear teeth
 for(let j=0;j<teeth;j++){
  at(0,0,1,j*Math.PI*2/teeth);
  box(-9,-r-13,18,16,col,ink,2.2);
  box(-7,-r-11,14,3,'rgba(255,234,186,0.34)');
  end();
 }
 // Outer beveled rim & recessed hub
 oval(0,0,r,r,col,ink,3);
 oval(0,0,r*0.82,r*0.82,hi,'rgba(36,18,12,0.45)',2.2);
 oval(0,0,r*0.58,r*0.58,holeCol,ink,2.4);
 // 4 spokes
 for(let j=0;j<4;j++){
  at(0,0,1,j*Math.PI/2);
  box(-6,-r*0.58,12,r*1.16,col,ink,2);
  end();
 }
 oval(0,0,r*0.24,r*0.24,'#e3ae5c',ink,2.2);
 oval(-r*0.06,-r*0.06,r*0.08,r*0.08,'rgba(255,248,220,0.65)');
 end();
}

function toyTrain(k,x,y,z){
 const {at,end,box,oval,path,glow,sky,bevel,sunbeam}=k;
 at(x,y,z);
 // Glowing headlamp sunbeam cone shining forward
 sunbeam(74,-29,145,-29,16,66,'rgba(255,228,136,0.32)');
 glow(70,-29,68,'rgba(255,220,120,0.45)');

 // Teal cab with beveled roof & warm glowing twin-pane cab window
 bevel(-74,-68,60,54,sky(-68,-14,'#34a49c','#1e6e6b'),ink,2.8,false);
 bevel(-80,-79,72,13,sky(-79,-66,'#e05552','#9c2d31'),ink,2.8,false);
 // Twin-pane glowing cab window with mullions & glare
 box(-61,-55,34,24,'#ffdf8e',ink,2.4);
 box(-45,-55,3,24,ink);
 path('M-58 -52L-51 -35M-40 -52L-33 -35',null,'rgba(255,255,242,0.55)',2.4);

 // Riveted terracotta-orange boiler with warm copper highlight
 bevel(-14,-46,76,32,sky(-46,-14,'#f08b4f','#c95432'),ink,2.8,true);
 path('M-10 -39H58',null,'rgba(255,232,188,0.48)',3.2);
 // Brass boiler bands
 box(10,-46,5,32,'#e5b353',ink,1.6);
 box(38,-46,5,32,'#e5b353',ink,1.6);

 // Teal smokestack with flared lip
 box(28,-69,18,23,sky(-69,-46,'#34a49c','#1e6e6b'),ink,2.6);
 bevel(24,-75,26,8,'#e5b353',ink,2.2,false);

 // Golden headlamp housing & glowing bulb
 bevel(62,-48,12,34,'#e5b353',ink,2.6,false);
 oval(74,-29,8,10,'#fff3bd',ink,2.2);

 // Chassis bar
 box(-78,-16,150,8,'#3a2520',ink,2.2);

 // 3 detailed wheels: iconic purple 4-hole button wheel on left + twin teal brass wheels!
 // Purple button wheel with 4 stitched holes & magical sparkles
 oval(-46,-6,20,20,sky(-26,14,'#9d6cc9','#5d3685'),ink,3);
 oval(-46,-6,13.5,13.5,'#7f50ab','#3e225c',1.8);
 for(const [hx,hy] of [[-4,-4],[4,-4],[-4,4],[4,4]])oval(-46+hx,-6+hy,2.6,2.6,'#d8b9f5',ink,1.3);
 path('M-50 -10L-42 -2M-42 -10L-50 -2',null,'#ffe8aa',1.6);
 sparkle(k,-62,-22,6,'#fff4c2');
 sparkle(k,-28,-20,4.5,'#fff4c2');

 // Twin teal & gold spoked wheels
 for(const wx of [4,44]){
  oval(wx,-6,19,19,sky(-25,13,'#35a39c','#1b6160'),ink,3);
  oval(wx,-6,11.5,11.5,gold,ink,2.2);
  oval(wx,-6,5,5,'#35a39c',ink,1.6);
  oval(wx-5,-11,2.5,1.8,'rgba(255,255,235,0.65)');
 }
 end();
}

exports.sets={
 rooftop:(k)=>{
  const {W,H,box,sky,oval,glow,path,t,shot,mist,brickWall}=k;
  // Layer 1: Deep midnight sky, starry sparkle field, glowing moon & double halo
  box(-60,-60,W+120,H+120,sky(-60,H+60,'#091228','#14264c','#253e6c','#375580'));
  for(let i=0;i<54;i++){
   const sx=(i*173+31)%W, sy=(i*71+17)%250;
   const sr=i%7===0?2.1:1.2;
   oval(sx,sy,sr,sr,i%3?'rgba(255,246,216,0.72)':'rgba(186,218,255,0.62)');
  }
  sparkle(k,315,72,5,'rgba(255,244,205,0.75)');
  sparkle(k,690,88,6,'rgba(255,244,205,0.8)');
  glow(165,112,148,'rgba(255,232,170,0.28)');
  glow(165,112,74,'rgba(255,242,196,0.34)');
  oval(165,112,45,45,sky(67,157,'#fff6d4','#e7ce96'));
  oval(152,102,9,7,'rgba(198,172,126,0.28)');
  oval(178,124,6,5,'rgba(198,172,126,0.24)');

  // Layer 2: Distant snowy mountains (valley at center so floating gift silhouettes cleanly) + misty haze
  path('M0 326L145 174L285 288L375 186L480 282L615 164L775 276L885 176L960 278V540H0Z','#172a4c');
  path('M145 174L104 214L134 205L148 219L165 204L184 212Z M375 186L342 220L366 212L378 223L394 212L410 218Z M615 164L572 206L602 196L618 210L638 196L660 205Z M885 176L852 208L876 200L888 211L904 200L920 208Z','#cde0f4');
  mist(0,220,W,125,'rgba(148,184,228,0.20)');

  // Layer 3: Cozy glowing village roofs & layered snowy pine forest
  for(let i=0;i<9;i++){
   const bx=i*110-8, bh=355+(i%3)*12;
   path(`M${bx} ${bh}L${bx+46} ${bh-54}L${bx+92} ${bh}V430H${bx}Z`,'#14223d',ink,2);
   path(`M${bx-4} ${bh+2}L${bx+46} ${bh-56}L${bx+96} ${bh+2}L${bx+86} ${bh+6}L${bx+46} ${bh-44}L${bx+6} ${bh+6}Z`,'#d4e3f2',ink,1.6);
   glow(bx+46,bh+18,36,'rgba(255,204,110,0.34)');
   box(bx+34,bh+6,24,24,'#ffcf77',ink,1.8);
   path(`M${bx+46} ${bh+6}V${bh+30}M${bx+34} ${bh+18}H${bx+58}`,null,'#6e4326',1.6);
  }
  for(const [px,py,ps] of [[68,366,1.0],[195,376,0.82],[292,382,0.72],[674,380,0.74],[768,370,0.92],[892,362,1.08]]){
   snowPine(k,px,py,ps,'#183a4d','#0e2433');
  }
  mist(0,330,W,80,'rgba(164,198,238,0.16)');

  // Draped festive fairy-light garlands with warm bokeh
  path('M0 32Q240 84 480 40Q720 84 960 32',null,'#1f263c',2.6);
  path('M0 24Q160 56 320 26Q480 62 640 28Q800 58 960 22',null,'#27304a',1.8);
  for(let i=1;i<16;i++){
   const lx=i*60, ly=40+Math.sin(i*0.66)*17;
   glow(lx,ly,22,i%3===0?'rgba(255,176,120,0.42)':'rgba(255,222,126,0.46)');
   oval(lx,ly,4.6,4.6,i%3===0?'#ff9d76':i%2?'#ffe694':'#7ce2d8');
  }

  // Layer 4: Sculpted snow rooftop deck with cool blue contour shadows
  path('M0 406Q240 388 480 402Q720 388 960 406V540H0Z',sky(390,540,'#eaf3fb','#c6d8ec','#8ea7c4'),ink,3);
  path('M0 436Q220 422 480 438Q740 422 960 440V464Q720 448 480 462Q240 448 0 460Z','rgba(128,156,192,0.28)');

  // Central textured brick chimney with sculpted icicle snow rim
  if(shot.prop!=='sky_gifts'){
   brickWall(416,286,128,136,'#9b443b','#391a1c',5,3);
   // Left/right chimney shadow & moonlight rim
   box(416,286,14,136,'rgba(255,228,184,0.12)');
   box(526,286,18,136,'rgba(18,10,28,0.28)');
   // Dark smoky flue opening
   oval(480,283,62,12,'#191c2b',ink,2.4);
   // Thick sculpted snow blanket with icicle drips overhanging chimney rim
   path('M404 280Q412 268 480 268Q548 268 556 280Q564 298 548 302L544 316Q538 304 530 299Q512 308 498 296L492 312Q484 300 474 297Q452 308 438 298L430 314Q422 302 412 300Q396 298 404 280Z',sky(268,316,'#f6faff','#c4d6ea'),ink,2.6);
   oval(480,281,54,8,'#151828',ink,2);
  }

  // Floating glowing gifts
  if(shot.prop==='sky_gifts'){
   const gifts=[
    [168,205,0.78,-0.16,'#623d9e','#3a2066','#f3c86b'],
    [292,155,0.92,0.14,'#2b948e','#195d5c','#f3c86b'],
    [418,142,0.88,-0.12,'#c73a3f','#821f26','#ffdf8c'],
    [546,162,1.04,0.09,'#2b948e','#195d5c','#f3c86b'],
    [668,148,0.9,-0.15,'#c73a3f','#821f26','#f3c86b'],
    [782,196,0.82,0.16,'#623d9e','#3a2066','#4ec5bd'],
    [352,256,0.76,0.12,'#d4693a','#8f3b1e','#ffe39b'],
    [504,242,0.8,-0.1,'#623d9e','#3a2066','#f3c86b'],
    [640,258,0.74,0.14,'#2b948e','#195d5c','#ffe39b']
   ];
   for(const [gx,gy,gz,gr,gb,gbd,grb] of gifts){
    const fy=gy+Math.sin(t*2.4+gx)*10;
    giftBox(k,gx,fy,gz,gr,gb,gbd,grb);
    sparkle(k,gx+26*gz,fy-22*gz,4.5,'#fff4c2');
   }
  }else if(shot.prop!=='no_gift'){
   const fy=172+Math.sin(t*2.8)*9;
   giftBox(k,480,fy,1.08,Math.sin(t*1.6)*0.08,'#2b948e','#1a5f5d',gold);
   sparkle(k,442,fy-24,5,'#fff4c2');
   sparkle(k,522,fy+16,4,'#fff4c2');
  }

  // Layer 5: Multi-depth falling snow & bokeh
  for(let i=0;i<48;i++){
   const speed=i%4===0?64:38;
   const sx=(i*137+t*(18+(i%3)*8))%W, sy=(i*89+t*speed)%H;
   const sr=i%6===0?3.4:i%3===0?2.2:1.4;
   oval(sx,sy,sr,sr,i%6===0?'rgba(255,255,255,0.52)':'rgba(255,255,255,0.82)');
  }
 },

 clockwork:(k)=>{
  const {W,H,box,sky,oval,path,glow,at,end,t,shot,wood,bevel,mist}=k;
  // Layer 1: Warm grained timber workshop paneling (oversized to cover pan/zoom edges)
  box(-60,-60,W+120,H+120,'#3b2218');
  for(let y=-68;y<H+68;y+=68){
   wood(-60,y,W+120,68,((y+68)%136)?'#563425':'#633b29');
  }
  for(let x=0;x<W;x+=120)box(x,0,3,H,'rgba(24,12,10,0.42)');
  box(0,0,W,H,sky(0,H,'rgba(18,10,12,0.34)','rgba(18,10,12,0.04)','rgba(14,8,10,0.42)'));

  // Layer 2: Multi-layered spinning beveled brass gears
  gear(k,128,128,78,12,t*0.35,'#b57e3c','#915e2a','#3c2219');
  gear(k,834,142,84,12,-t*0.32,'#b57e3c','#915e2a','#3c2219');
  gear(k,804,424,98,14,t*0.26,'#c28942','#9c672e','#3c2219');
  gear(k,148,430,68,10,-t*0.4,'#9e6b34','#7a4e24','#3c2219');

  if(shot.prop==='train_closeup'){
   // Horizontal brass drive shafts on left & right
   bevel(0,224,96,36,sky(224,260,'#e2b05a','#9e6a2e'),ink,2.8,false);
   bevel(864,224,96,36,sky(224,260,'#e2b05a','#9e6a2e'),ink,2.8,false);
   // Heavy riveted wood & brass showcase frame
   bevel(88,76,784,352,sky(76,428,'#7c4e32','#4d2d1d'),ink,4,true);
   box(116,104,728,296,sky(104,400,'#2c1914','#3d241b','#21120f'),ink,3.2);
   // Recessed wooden track bed & sleeper ties
   wood(120,342,720,26,'#7c5231');
   for(let rx=136;rx<826;rx+=32)box(rx,346,12,18,'#422719',ink,1.4);
   box(120,339,720,4,'#d9ad68');
   // Detailed Storybook Toy Train
   toyTrain(k,468,342,2.35);
  }else{
   // Arched snowy winter window behind the pressure gauge
   path('M225 430V220Q225 76 480 76Q735 76 735 220V430Z',sky(76,430,'#102042','#233e6b','#3b5a87'),ink,4);
   path('M236 330L335 220L430 305L545 190L660 295L724 235V430H236Z','#1b3157');
   path('M335 220L302 256L335 246L368 256Z M545 190L508 230L545 218L582 230Z','#d4e5f7');
   mist(232,275,496,80,'rgba(176,208,244,0.22)');
   // Curved wooden arch frame around window
   path('M225 430V220Q225 76 480 76Q735 76 735 220V430',null,'#7b4c2f',16);
   path('M225 430V220Q225 76 480 76Q735 76 735 220V430',null,ink,3.5);

   // Curved copper steam pipes with specular shine & bolted flange rings
   path('M84 430V314Q84 268 130 268H830Q876 268 876 314V430',null,ink,36);
   path('M84 430V314Q84 268 130 268H830Q876 268 876 314V430',null,'#c58a43',28);
   path('M92 426V314Q92 276 130 276H830Q868 276 868 314V426',null,'rgba(255,235,182,0.45)',6);
   for(const fx of [220,740])bevel(fx-10,248,20,40,'#e2b058',ink,2.4,false);

   // Central pressure gauge with brass bezel, star emblem, red zone & glass glare
   glow(480,206,148,'rgba(255,214,126,0.38)');
   oval(480,206,102,102,sky(104,308,'#f2c569','#b87c35','#7d4f20'),ink,3.5);
   oval(480,206,84,84,sky(122,290,'#fff5db','#ebd2a2'),ink,2.6);
   // Red high-pressure arc
   path('M536 164A68 68 0 0 1 548 214',null,'#d6453d',8);
   for(let j=0;j<12;j++){
    const ang=j*Math.PI/6;
    path(`M${480+Math.cos(ang)*64} ${206+Math.sin(ang)*64}L${480+Math.cos(ang)*76} ${206+Math.sin(ang)*76}`,null,ink,j%3===0?3.2:2);
   }
   // Embossed golden star emblem inside dial
   sparkle(k,480,244,14,'#e3a244');
   // Pivoting red pressure needle
   const needle=-0.45+Math.sin(t*2.4)*0.32;
   path(`M480 206L${480+Math.cos(needle)*64} ${206+Math.sin(needle)*64}`,null,'#c63b36',4.6);
   oval(480,206,10,10,'#3a251c',ink,2.2);
   oval(477,203,3,3,'rgba(255,232,188,0.65)');
   // Curved glass reflection sheen
   path('M422 162Q448 130 502 134',null,'rgba(255,255,255,0.52)',6);

   // Grained wooden workshop floor deck
   wood(0,425,W,115,'#643c28');
   box(0,425,W,6,'rgba(255,216,158,0.22)');
  }
 },

 hearth:(k)=>{
  const {W,H,box,sky,oval,path,glow,floorGlow,t,wood,brickWall,bevel}=k;
  // Layer 1: Warm deep timber cottage wall (oversized for pan/zoom safety)
  box(-60,-60,W+120,H+120,'#2b1a22');
  for(let y=-56;y<420;y+=56)wood(-60,y,W+120,56,((y+56)%112)?'#362129':'#41272e');
  box(0,0,W,420,sky(0,420,'rgba(18,10,22,0.42)','rgba(32,16,20,0.10)','rgba(20,10,16,0.34)'));

  // Cool snowy night window on left for warm-vs-cool contrast
  bevel(26,112,158,218,'#4f2e24',ink,3,false);
  box(42,128,126,186,sky(128,314,'#122346','#284472'),ink,2.4);
  for(let i=0;i<16;i++)oval(52+(i*31)%106,138+(i*29+t*26)%166,2,2,'rgba(255,255,255,0.75)');
  box(102,128,6,186,'#4f2e24',ink,1.6);
  box(42,218,126,6,'#4f2e24',ink,1.6);
  path('M48 144L84 180M116 144L154 182',null,'rgba(202,228,255,0.20)',5);

  // Layer 2: Textured brick hearth fireplace with beveled mantel & deep cast shadow
  brickWall(248,78,464,344,'#7a3f38','#2c151b',9,6);
  box(248,96,464,20,'rgba(16,8,18,0.46)');
  bevel(228,62,504,32,sky(62,94,'#6d3f2c','#3e2119'),ink,3.2,false);

  // Arched soot-darkened firebox + glowing ember logs
  path('M324 416V242Q324 162 480 162Q636 162 636 242V416Z','#1b1018',ink,3.4);
  path('M324 416V242Q324 162 480 162Q636 162 636 242V416Z',null,'rgba(255,156,70,0.22)',6);
  // 3-layer organic roaring flames + big warm radiant firelight spill
  glow(480,318,260,'rgba(255,146,54,0.46)');
  glow(480,336,145,'rgba(255,204,98,0.34)');
  const fl=Math.sin(t*6.2)*8, fl2=Math.cos(t*4.8)*6;
  path(`M364 412C368 352 386 306 404 282C402 314 416 324 426 312C440 274 456 234 476 218C486 254 504 278 514 294C526 274 542 256 552 262C554 292 568 312 580 304C592 332 598 372 596 412Z`,sky(220,412,'#ff9336','#d94826'),ink,2.4);
  path(`M398 412C404 358 424 316 444 300C450 324 462 318 474 268C494 294 506 322 522 308C542 328 558 366 562 412Z`,sky(260,412,'#ffe682','#ff9936'));
  path(`M430 412C438 372 456 338 476 322C496 340 518 370 530 412Z`,'#fff5c4');
  // Charred ember logs
  bevel(408,392,144,18,'#3b2019',ink,2.2,false);
  path('M422 396H534',null,'rgba(255,126,44,0.68)',3);

  // Lush scalloped holly wreath above mantel
  glow(480,62,64,'rgba(255,214,126,0.18)');
  for(let j=0;j<12;j++){
   const ang=j*Math.PI/6;
   oval(480+Math.cos(ang)*36,62+Math.sin(ang)*36,15,15,j%2?'#29744f':'#1f5c3f',ink,2.2);
  }
  oval(480,62,21,21,'#4d2a22',ink,2.4);
  for(const [rx,ry] of [[452,40],[508,40],[480,96],[444,74],[516,74]]){
   oval(rx,ry,6,6,'#df3d39',ink,1.6);
   oval(rx-1.8,ry-1.8,1.8,1.5,'#ffccc4');
  }
  // Crimson wreath ribbon bow
  path('M480 94L464 114L474 112L480 99L486 112L496 114Z','#c9363b',ink,2);

  // Bakery timber shelves on right with golden scored sourdough bread loaves
  for(const sy of [174,264]){
   wood(736,sy,204,15,'#5a3323');
   box(736,sy+15,204,8,'rgba(16,8,18,0.4)');
   for(const lx of [784,874]){
    oval(lx,sy-16,36,20,sky(sy-36,sy+4,'#f0b562','#b86d2e'),ink,2.5);
    path(`M${lx-16} ${sy-22}Q${lx-6} ${sy-14} ${lx-2} ${sy-24}M${lx+2} ${sy-22}Q${lx+12} ${sy-14} ${lx+16} ${sy-24}`,null,'#fff0cc',2.2);
   }
  }
  // Dark cottage floor behind dining table
  wood(0,410,W,130,'#42271d');
 }
};
exports.views={};
exports.props={};
exports.background=()=>{};
exports.foreground=(k)=>{
 if(k.shot.set!=='hearth'||k.shot.title)return;
 const {W,sky,oval,path,floorGlow,t,wood}=k;
 // Layer 4 Foreground: Grained wooden dining table, bread platter & steaming soup bowls cleanly in front of seated characters!
 wood(0,410,W,130,'#6e432b');
 path('M0 410H960',null,ink,3);
 floorGlow(480,445,320,54,'rgba(255,176,84,0.34)');

 // Centerpiece wooden platter & 3 crusty scored bread rolls
 oval(480,454,88,24,'#47271a',ink,2.4);
 for(const [bx,by,rx,ry] of [[448,440,34,20],[512,440,34,20],[480,432,42,24]]){
  oval(bx,by,rx,ry,sky(by-ry,by+ry,'#f4bf6c','#be722f'),ink,2.5);
  path(`M${bx-14} ${by-6}Q${bx-4} ${by+2} ${bx+2} ${by-9}M${bx+4} ${by-5}Q${bx+12} ${by+1} ${bx+18} ${by-7}`,null,'#fff0c8',2.2);
 }

 // Two glazed ceramic soup bowls with sheen, herbs & curling steam wisps
 for(const bx of [282,678]){
  oval(bx,468,62,14,'rgba(18,8,14,0.44)');
  path(`M${bx-68} 422Q${bx} 452 ${bx+68} 422L${bx+54} 462Q${bx} 478 ${bx-54} 462Z`,sky(422,478,'#5b8783','#335252'),ink,2.8);
  path(`M${bx-54} 442Q${bx-24} 452 ${bx-4} 448`,null,'rgba(218,245,240,0.38)',3.2);
  oval(bx,422,64,16,'#d96c2e',ink,2.4);
  oval(bx-12,420,26,6,'rgba(255,216,138,0.38)');
  oval(bx+10,424,5,2.5,'#4f9458');
  oval(bx-6,425,4,2,'#4f9458');
  const st=Math.sin(t*2.8+bx)*5;
  path(`M${bx-16} 404Q${bx-26+st} 380 ${bx-12} 358Q${bx-2-st} 342 ${bx-14} 326`,null,'rgba(255,244,220,0.42)',3.2);
  path(`M${bx+14} 404Q${bx+24-st} 378 ${bx+10} 356Q${bx+st} 340 ${bx+14} 324`,null,'rgba(255,244,220,0.36)',2.8);
 }
};
