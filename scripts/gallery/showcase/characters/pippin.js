const ink='#1b1f2c', featherHi='#f5f9fe', feather='#dbe6f3', shade='#94acc7', deep='#657d99', scarfHi='#e6564f', scarf='#c93b37', scarfSh='#8d2226', gold='#f3c464';

exports.body=(k,s)=>{
 const {oval:o,path:p,at,end,sky,contactShadow,rim}=k;
 const hop=s.walk?Math.abs(Math.sin(k.local*8))*12:0;
 contactShadow(0,2,42,8,0.48);
 at(0,-hop);

 // Sculpted golden-amber talons
 for(const d of [-1,1]){
  p(`M${14*d} -12L${8*d} 0M${14*d} -12L${16*d} 1M${14*d} -12L${24*d} -1`,null,ink,7.2);
  p(`M${14*d} -12L${8*d} 0M${14*d} -12L${16*d} 1M${14*d} -12L${24*d} -1`,null,'#eab04d',4.2);
 }

 // Plump shaded owl body with scalloped chest feather arcs
 o(0,-48,41,43,sky(-90,-6,featherHi,feather,shade),ink,2.9);
 o(0,-40,28,31,sky(-70,-10,'#ffffff','#e7eff8'));
 // Layered storybook U-shaped chest feathers
 for(const [fy,xs] of [[-52,[-12,0,12]],[-39,[-16,-5,5,16]],[-26,[-11,0,11]]]){
  for(const fx of xs)p(`M${fx-5} ${fy}Q${fx} ${fy+6} ${fx+5} ${fy}`,null,'rgba(116,142,172,0.52)',2.1);
 }

 // Articulated feathered wings with primary feather tips
 const flap=s.walk?-0.38:0.08;
 for(const d of [-1,1]){
  at(34*d,-56,1,flap*d);
  p(`M0 -15Q${25*d} -2 ${17*d} 34Q${8*d} 38 ${2*d} 26Q${-5*d} 34 ${-9*d} 12Z`,sky(-15,36,shade,deep),ink,2.6);
  p(`M${4*d} -4Q${14*d} 10 ${9*d} 24M${-1*d} 4Q${6*d} 16 ${2*d} 24`,null,'rgba(240,248,255,0.42)',2.0);
  end();
 }
 rim('M-34 -74Q-42 -48 -34 -22','rgba(255,232,188,0.48)',2.4);
 end();
};

exports.head=(k,s)=>{
 const {oval:o,path:p,at,end,sky,rim}=k;
 const hop=s.walk?Math.abs(Math.sin(k.local*8))*12:0;
 at(0,-94-hop);
 // Layered feathered ear tufts
 p('M-32 -22L-46 -45L-14 -32Z',sky(-45,-22,deep,shade),ink,2.6);
 p('M32 -22L46 -45L14 -32Z',sky(-45,-22,deep,shade),ink,2.6);
 p('M-34 -27L-40 -38L-24 -31Z',feather);
 p('M34 -27L40 -38L24 -31Z',feather);

 // Plump head + heart-shaped white facial disc
 o(0,0,43,36,sky(-36,36,featherHi,feather,shade),ink,2.9);
 p('M-32 -4Q-32 -24 -12 -22Q0 -18 0 -10Q0 -18 12 -22Q32 -24 32 -4Q30 22 0 26Q-30 22 -32 -4Z','#ffffff','rgba(156,178,204,0.55)',1.8);
 rim('M-34 -24Q0 -39 34 -24','rgba(255,236,198,0.54)',2.5);
 end();
};

exports.face=(k,s)=>{
 const {oval:o,path:p,at,end,blush,sky}=k;
 const hop=s.walk?Math.abs(Math.sin(k.local*8))*12:0;
 at(0,-94-hop);
 blush(-25,11,9,5,'rgba(244,126,114,0.34)');
 blush(25,11,9,5,'rgba(244,126,114,0.34)');

 for(const d of [-1,1]){
  const ex=16*d;
  o(ex,-2,14.5,14.5,'#fff9e8',ink,2.4);
  if(s.blink){
   p(`M${ex-8} -2Q${ex} 4 ${ex+8} -2`,null,ink,2.8);
  }else if(s.mood==='happy'){
   p(`M${ex-8} 1Q${ex} -9 ${ex+8} 1`,null,ink,2.8);
  }else{
   o(ex,-2,9.2,9.2,'#e39d3b',ink,1.8);
   o(ex,-2,5.6,6.4,ink);
   o(ex-2.4,-4.5,2.6,2.6,'#ffffff');
   o(ex+2.5,1.2,1.3,1.3,'rgba(255,244,212,0.85)');
  }
 }
 // Sculpted shaded curved amber beak
 p('M-7.5 6Q0 3 7.5 6L0 19Z',sky(4,19,'#ffe084',gold,'#c97e2a'),ink,2.2);
 o(-1.8,9,2.2,1.2,'rgba(255,255,235,0.75)');
 end();
};

exports.details=(k,s)=>{
 const {path:p,at,end,sky}=k;
 const hop=s.walk?Math.abs(Math.sin(k.local*8))*12:0;
 at(0,-66-hop);
 // Soft drop shadow under scarf
 p('M-34 2Q0 16 34 2V13Q0 27 -34 13Z','rgba(28,38,58,0.28)');
 // Cozy knitted red winter scarf with gold stripes & dangling tassels
 p('M-35 -5Q0 10 35 -5L33 11Q0 24 -33 11Z',sky(-5,24,scarfHi,scarf,scarfSh),ink,2.5);
 p('M10 6L24 38L9 41L1 9Z',sky(6,41,scarfHi,scarf,scarfSh),ink,2.5);
 // Gold knit stripes & yarn fringe
 p('M-29 3Q0 15 29 3',null,gold,2.8);
 p('M9 28L20 26M11 34L22 32',null,gold,2.3);
 for(const fx of [11,15,19,22])p(`M${fx} 39L${fx+1.5} 46`,null,gold,2.1);
 end();
};
