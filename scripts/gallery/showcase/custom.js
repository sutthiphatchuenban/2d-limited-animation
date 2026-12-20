const ink='#1b1f2c', gold='#f3c86b';
function giftBox(k,x,y,z,rot,body,ribbon){
 const {at,end,box,path,oval,glow}=k;
 at(x,y,z,rot);
 glow(0,0,46,'rgba(248,214,126,0.28)');
 box(-20,-18,40,36,body,ink,2.4);
 box(-23,-23,46,10,body,ink,2.4);
 box(-4,-23,8,41,ribbon);
 box(-20,-4,40,7,ribbon);
 oval(0,-24,8,4,ribbon,ink,1.8);
 path('M0 -24Q-12 -36 -4 -24M0 -24Q12 -36 4 -24',null,ribbon,3);
 end();
}
function pine(k,x,y,s,col){
 const {at,end,path}=k;
 at(x,y,s);
 path('M0 -120L-34 -55H-14L-44 -10H-18L-52 38H52L18 -10H44L14 -55H34Z',col,ink,2.2);
 path('M0 -120L-16 -88Q0 -80 16 -88Z','#dde9f6');
 end();
}
function toyTrain(k,x,y,z){
 const {at,end,box,oval,path,glow}=k;
 at(x,y,z);
 glow(55,-20,75,'rgba(255,220,120,0.4)');
 // Engine body
 box(-72,-66,58,52,'#268b86',ink,3);
 box(-78,-76,70,12,'#c74848',ink,2.8);
 box(-58,-54,28,22,'#ffe49b',ink,2.4);
 box(-14,-44,74,30,'#df7644',ink,3);
 box(28,-66,18,22,'#268b86',ink,2.6);
 box(60,-46,12,32,'#f2c45a',ink,2.6);
 // Wheels
 for(const [wx,col] of [[-46,'#7a4ca6'],[4,'#268b86'],[44,'#268b86']]){
  oval(wx,-8,18,18,col,ink,3);
  oval(wx,-8,8,8,gold,ink,2);
 }
 end();
}

exports.sets={
 rooftop:(k)=>{
  const {W,H,box,sky,oval,glow,path,t,shot}=k;
  box(0,0,W,H,sky(0,H,'#0e1b38','#1f3660','#3b567e'));
  // Stars & moon
  for(let i=0;i<42;i++)oval((i*173)%W,(i*71)%240,1.5,1.5,'#fff5d6aa');
  glow(170,115,120,'rgba(255,235,176,0.35)');
  oval(170,115,44,44,'#f8e6b4');
  // Distant snowy mountains
  path('M0 320L150 180L310 300L470 160L640 290L810 175L960 310V540H0Z','#1b2f52');
  path('M150 180L116 212L150 204L184 212Z M470 160L430 198L470 188L510 198Z M810 175L776 208L810 200L844 208Z','#cfe0f2');
  // Village roofs & pines
  for(let i=0;i<9;i++){
   const bx=i*112-10;
   path(`M${bx} 375L${bx+45} 315L${bx+90} 375V420H${bx}Z`,'#162440',ink,2);
   box(bx+34,368,22,22,'#ffcf77');
  }
  for(const [px,py,ps] of [[75,365,.95],[220,370,.85],[735,365,.9],[885,360,1.05]])pine(k,px,py,ps,'#183548');
  // Festive fairy lights across top
  path('M0 36Q240 82 480 44Q720 82 960 36',null,'#23293f',2.5);
  for(let i=1;i<16;i++){
   const lx=i*60, ly=42+Math.sin(i*0.65)*16;
   glow(lx,ly,16,'rgba(255,214,112,0.4)');
   oval(lx,ly,4.5,4.5,i%2?'#ffe28a':'#ff9d76');
  }
  // Snow rooftop deck
  path('M0 408Q240 392 480 404Q720 392 960 408V540H0Z',sky(395,540,'#e2edf7','#9eb5cf'),ink,3);
  // Central brick chimney (unless scenic sky shot)
  if(shot.prop!=='sky_gifts'){
   box(418,286,124,132,'#8d3d35',ink,3);
   for(let r=0;r<5;r++)for(let c=0;c<3;c++)box(424+c*38+(r%2)*10,294+r*24,32,16,'#a34a40','#5c2320',1.4);
   path('M406 278Q480 264 554 278Q562 296 544 300Q480 288 416 300Q398 296 406 278Z','#eef5fb',ink,2.8);
   oval(480,282,58,10,'#1a1e2e',ink,2);
  }
  // Floating gifts
  if(shot.prop==='sky_gifts'){
   const gifts=[[190,190,.8,-.15,'#268b86','#f3c86b'],[330,150,.95,.12,'#b9333a','#f3c86b'],[475,180,1.05,-.08,'#58388f','#4bc0b8'],[620,145,.9,.18,'#268b86','#f3c86b'],[760,195,.82,-.14,'#b9333a','#f3c86b'],[410,260,.75,.1,'#c75b39','#f8e6b4'],[560,255,.78,-.12,'#58388f','#f3c86b']];
   for(const [gx,gy,gz,gr,gb,grb] of gifts)giftBox(k,gx,gy+Math.sin(t*2.4+gx)*10,gz,gr,gb,grb);
  }else if(shot.prop!=='no_gift'){
   giftBox(k,480,175+Math.sin(t*2.8)*9,1.05,Math.sin(t*1.6)*0.08,'#268b86',gold);
  }
  // Gentle falling snow
  for(let i=0;i<36;i++){
   const sx=(i*137+t*22)%W, sy=(i*89+t*48)%H;
   oval(sx,sy,2.5,2.5,'#ffffffaa');
  }
 },
 clockwork:(k)=>{
  const {W,H,box,sky,oval,path,glow,at,end,t,shot}=k;
  box(0,0,W,H,sky(0,H,'#3f261e','#6b412e','#311d17'));
  for(let x=0;x<W;x+=68)box(x,0,3,H,'#281611');
  // Giant brass gears in background
  for(const [gx,gy,gr,dir] of [[150,150,74,1],[820,170,84,-1],[770,410,92,1]]){
   at(gx,gy,1,t*0.35*dir);
   oval(0,0,gr,gr,'#a6753b',ink,3);
   oval(0,0,gr*0.58,gr*0.58,'#4f2f21',ink,2.5);
   for(let j=0;j<10;j++){at(0,0,1,j*Math.PI/5);box(-10,-gr-12,20,16,'#c28c47',ink,2);end();}
   end();
  }
  // Warm arched window & pressure gauge
  if(shot.prop==='train_closeup'){
   box(95,86,770,340,'#4f2f22',ink,4);
   box(120,112,720,288,'#321d16',ink,3);
   box(140,340,680,14,'#8f6239',ink,2);
   toyTrain(k,480,336,2.25);
  }else{
   // Copper pipes & central pressure gauge
   path('M90 420V310Q90 270 130 270H830Q870 270 870 310V420',null,'#c58a43',28);
   path('M90 420V310Q90 270 130 270H830Q870 270 870 310V420',null,ink,3);
   glow(480,210,130,'rgba(255,214,126,0.35)');
   oval(480,210,96,96,'#c78d43',ink,3.5);
   oval(480,210,80,80,'#f5e3be',ink,2.6);
   for(let j=0;j<12;j++){
    const ang=j*Math.PI/6;
    path(`M${480+Math.cos(ang)*62} ${210+Math.sin(ang)*62}L${480+Math.cos(ang)*73} ${210+Math.sin(ang)*73}`,null,ink,2.5);
   }
   const needle=-0.6+Math.sin(t*2.4)*0.35;
   path(`M480 210L${480+Math.cos(needle)*62} ${210+Math.sin(needle)*62}`,null,'#c63b36',4);
   oval(480,210,9,9,'#3a251c',ink,2);
   box(0,425,W,115,sky(425,540,'#5d3826','#2c1a14'),ink,3);
  }
 },
 hearth:(k)=>{
  const {W,H,box,sky,oval,path,glow,t}=k;
  box(0,0,W,H,sky(0,H,'#2b1d27','#4a2d2f','#24161e'));
  // Brick fireplace center
  box(260,80,440,340,'#6e3b35',ink,3);
  box(240,68,480,28,'#4f2c23',ink,3);
  path('M330 410V240Q330 165 480 165Q630 165 630 240V410Z','#1f1219',ink,3);
  // Warm roaring fire
  glow(480,315,210,'rgba(255,154,60,0.45)');
  const f=Math.sin(t*6)*8;
  path(`M385 405Q410 ${280+f} 445 335Q480 ${235-f} 515 330Q550 ${285+f} 575 405Z`,'#f27c32',ink,2.5);
  path(`M415 405Q445 ${315-f} 480 ${285+f}Q515 ${320+f} 545 405Z`,'#ffd369');
  // Festive wreath above hearth
  oval(480,62,48,48,'#26694a',ink,3);
  oval(480,62,22,22,'#4f2c23',ink,2.4);
  for(const [rx,ry] of [[456,42],[504,42],[480,90],[448,74],[512,74]])oval(rx,ry,6,6,'#d1403b',ink,1.6);
  // Bakery shelf on right
  for(const sy of [165,250]){
   box(735,sy,195,12,'#4f2c23',ink,2);
   for(const lx of [780,855])oval(lx,sy-16,32,18,'#d69449',ink,2.4);
  }
  // Wooden dining table & steaming soup bowls
  box(0,412,W,128,sky(412,540,'#6d432c','#3a2218'),ink,3);
  for(const bx of [310,650]){
   path(`M${bx-64} 420Q${bx} 448 ${bx+64} 420L${bx+52} 458Q${bx} 472 ${bx-52} 458Z`,'#476b69',ink,2.8);
   oval(bx,420,62,15,'#d96f32',ink,2.4);
   path(`M${bx-14} 398Q${bx-22} 376 ${bx-10} 360M${bx+12} 398Q${bx+20} 376 ${bx+8} 360`,null,'#fff3d888',3);
  }
  oval(480,432,58,28,'#e0a050',ink,2.8);
 }
};
exports.views={};
exports.props={};
exports.background=()=>{};
exports.foreground=()=>{};
