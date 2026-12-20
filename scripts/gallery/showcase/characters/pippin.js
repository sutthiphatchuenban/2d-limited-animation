const ink='#1b1f2c', feather='#dce7f2', shade='#9fb5ca', scarf='#d44b45', gold='#f3c464';
exports.body=(k,s)=>{
 const {oval:o,path:p,at,end,sky}=k;
 const hop=s.walk?Math.abs(Math.sin(k.local*8))*12:0;
 o(0,2,42,7,'#14152666');
 at(0,-hop);
 // Sturdy little owl feet
 for(const d of [-1,1]){
  p(`M${14*d} -10L${10*d} 0M${14*d} -10L${18*d} 0M${14*d} -10L${24*d} -2`,null,'#e29b45',4.5);
 }
 // Round feathered body & articulated wings
 o(0,-48,40,42,sky(-88,-6,feather,shade),ink,3);
 o(0,-42,26,28,'#f3f7fb');
 const flap=s.walk?-0.35:0.08;
 for(const d of [-1,1]){
  at(34*d,-54,1,flap*d);
  p(`M0 -14Q${22*d} 0 ${14*d} 30Q${-4*d} 26 ${-8*d} 8Z`,shade,ink,2.6);
  end();
 }
 end();
};
exports.head=(k,s)=>{
 const {oval:o,path:p,at,end,sky}=k;
 const hop=s.walk?Math.abs(Math.sin(k.local*8))*12:0;
 at(0,-94-hop);
 o(0,0,42,36,sky(-36,36,feather,shade),ink,3);
 // Ear tufts
 p('M-34 -22L-44 -42L-16 -30Z',shade,ink,2.6);
 p('M34 -22L44 -42L16 -30Z',shade,ink,2.6);
 end();
};
exports.face=(k,s)=>{
 const {oval:o,path:p,at,end}=k;
 const hop=s.walk?Math.abs(Math.sin(k.local*8))*12:0;
 at(0,-94-hop);
 for(const d of [-1,1]){
  o(16*d,-2,14,14,'#ffffff',ink,2.4);
  o(16*d,-2,6,s.blink?1.5:7,ink);
  if(!s.blink)o(16*d+2,-4,2,2,'#ffffff');
 }
 p('M-7 6L0 18L7 6Z',gold,ink,2.2);
 end();
};
exports.details=(k,s)=>{
 const {path:p,at,end}=k;
 const hop=s.walk?Math.abs(Math.sin(k.local*8))*12:0;
 at(0,-66-hop);
 // Cozy red winter scarf
 p('M-34 -4Q0 10 34 -4L32 10Q0 22 -32 10Z',scarf,ink,2.4);
 p('M10 6L22 36L8 38L2 8Z',scarf,ink,2.4);
 p('M-26 4Q0 14 26 4',null,gold,2.5);
 end();
};
