const ink='#191d2c';

function festivalLantern(k,x,y,sway){
 const {at,end,oval,box,path,glow,sky}=k;
 at(x,y,1,sway);
 glow(0,22,56,'rgba(255,182,88,0.42)');
 glow(0,22,26,'rgba(255,228,146,0.48)');
 // Gold cap & ribbed glowing paper lantern body
 box(-9,-4,18,7,'#f3c264',ink,1.8);
 oval(0,22,19,25,sky(-3,47,'#ff9452','#d84638','#8c242b'),ink,2.4);
 oval(0,22,10,23,'rgba(255,222,136,0.36)');
 for(const dy of [-10,0,10])path(`M-18 ${22+dy}Q0 ${26+dy} 18 ${22+dy}`,null,'rgba(110,24,30,0.58)',1.5);
 box(-8,45,16,6,'#f3c264',ink,1.6);
 // Gold tassel swaying below
 path('M0 51V69M-3 57L-5 68M3 57L5 68',null,'#f4c266',2.1);
 end();
}

exports.sets={
 lantern_street:(k)=>{
  const {W,H,box,sky,oval,glow,floorGlow,path,t,wood,bevel,mist}=k;
  // Layer 1: Deep twilight indigo sky, twinkling stars, luminous crescent-warm moon
  box(0,0,W,H,sky(0,H,'#0a142d','#182c56','#2c436f','#415376'));
  for(let i=0;i<38;i++)oval((i*97+23)%W,(i*53+19)%320,i%5===0?2:1.2,i%5===0?2:1.2,'rgba(255,244,210,0.74)');
  glow(412,138,148,'rgba(255,232,172,0.30)');
  glow(412,138,68,'rgba(255,244,202,0.36)');
  oval(412,138,38,38,sky(100,176,'#fff8dc','#e6cb92'));
  oval(400,128,7,6,'rgba(196,170,126,0.26)');

  // Layer 2: Distant misty pagoda / wooden gable silhouettes
  path('M0 520L72 440L150 490L232 415L318 485L415 430L540 500V720H0Z','#162442');
  mist(0,410,W,160,'rgba(154,186,232,0.22)');

  // Layer 3: Detailed wooden lantern-street townhouses with tiled eaves & glowing lattice windows
  // Left townhouse
  wood(0,210,124,500,'#32263c');
  bevel(0,210,124,500,'rgba(0,0,0,0)',ink,3,false);
  path('M0 218L142 232L126 200L0 184Z',sky(184,232,'#243250','#141d34'),ink,2.6);
  path('M0 356L136 368L124 344L0 332Z','#1d2842',ink,2.2);
  // Right townhouse
  wood(416,188,124,522,'#2c2236');
  bevel(416,188,124,522,'rgba(0,0,0,0)',ink,3,false);
  path('M540 196L398 210L414 178L540 164Z',sky(164,210,'#243250','#141d34'),ink,2.6);
  path('M540 342L404 354L416 330L540 318Z','#1d2842',ink,2.2);

  // Glowing lattice windows spilling warm light
  for(const wy of [258,392,518]){
   glow(56,wy+32,68,'rgba(255,196,98,0.26)');
   bevel(24,wy,64,68,sky(wy,wy+68,'#ffe396','#f0a448'),ink,2.4,false);
   path(`M56 ${wy}V${wy+68}M24 ${wy+22}H88M24 ${wy+46}H88`,null,'#5a3122',2.2);
   glow(482,wy+22,68,'rgba(255,196,98,0.26)');
   bevel(450,wy-10,64,68,sky(wy-10,wy+58,'#ffe396','#f0a448'),ink,2.4,false);
   path(`M482 ${wy-10}V${wy+58}M450 ${wy+12}H514M450 ${wy+36}H514`,null,'#5a3122',2.2);
  }

  // Draped festival lantern cords (two depths!)
  path('M0 242Q270 308 540 242',null,ink,3.2);
  path('M0 374Q270 424 540 374',null,'#23293e',2.2);
  for(let i=1;i<5;i++){
   const lx=i*108, ly=260+Math.sin(i*0.8)*20;
   festivalLantern(k,lx,ly,Math.sin(t*2.1+i)*0.06);
  }
  for(const lx of [172,368])festivalLantern(k,lx,394,Math.sin(t*1.8+lx)*0.05);

  // Layer 4: Wet cobblestone street reflecting warm golden & crimson lantern light!
  box(0,686,W,274,sky(686,H,'#353d58','#21253a','#131625'),ink,3);
  floorGlow(270,740,220,44,'rgba(255,184,96,0.26)');
  floorGlow(270,835,165,36,'rgba(232,102,72,0.18)');
  for(let r=0;r<5;r++){
   for(let col=0;col<7;col++){
    const cx=28+col*84+(r%2)*38, cy=714+r*48;
    oval(cx,cy,32,12,r%2?'rgba(84,96,128,0.34)':'rgba(66,76,106,0.38)','rgba(22,26,42,0.45)',1.5);
    if(Math.abs(cx-270)<160)oval(cx-6,cy-4,14,3.5,'rgba(255,214,140,0.22)');
   }
  }
  // Layer 5: Floating warm fireflies / lantern embers
  for(let i=0;i<14;i++){
   const fx=(i*79+Math.sin(t+i)*22)%W, fy=300+(i*67+Math.cos(t*1.2+i)*18)%400;
   glow(fx,fy,12,'rgba(255,222,126,0.34)');
   oval(fx,fy,2.2,2.2,'#fff4be');
  }
 }
};
exports.views={};
exports.props={};
exports.background=()=>{};
exports.foreground=()=>{};
