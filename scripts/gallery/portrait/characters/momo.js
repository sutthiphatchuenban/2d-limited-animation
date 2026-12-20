const ink='#1b1f2c', gold='#e8a848', goldDark='#b57327', trim='#2b4257', screen='#1a2436';
exports.body=(k,s)=>{
 const {oval:o,path:p,glow,at,end,sky}=k;
 const bob=Math.sin(k.t*3.2)*7;
 o(0,2,40,7,'#14152666');
 at(0,-bob);
 glow(0,-66,76,'rgba(255,212,118,0.32)');
 // Articulated robot arms with round clamps
 const wave=s.gesture==='wave'||s.walk?-0.7:0.15;
 for(const d of [-1,1]){
  at(40*d,-64,1,wave*d);
  p(`M0 0L${22*d} 18`,null,ink,15);p(`M0 0L${22*d} 18`,null,trim,10);
  o(26*d,22,9,9,gold,ink,2.2);
  end();
 }
 // Lantern body shell
 o(0,-58,38,34,sky(-92,-24,gold,goldDark),ink,3);
 o(0,-58,14,14,'#fff2c6',ink,2);
 end();
};
exports.head=(k,s)=>{
 const {oval:o,path:p,at,end,sky}=k;
 const bob=Math.sin(k.t*3.2)*7;
 at(0,-102-bob);
 p('M0 -34V-56',null,ink,4);
 o(0,-60,8,8,'#ffe38a',ink,2);
 o(0,0,46,36,sky(-36,36,gold,goldDark),ink,3);
 o(0,2,36,24,screen,ink,2.2);
 end();
};
exports.face=(k,s)=>{
 const {oval:o,path:p,at,end}=k;
 const bob=Math.sin(k.t*3.2)*7;
 at(0,-100-bob);
 for(const d of [-1,1]){
  o(13*d,-2,5,s.blink?1.5:7,'#7cf2e2');
 }
 if(s.mood==='happy'||s.mood==='curious')p('M-10 8Q0 16 10 8',null,'#7cf2e2',2.5);
 else p('M-8 10H8',null,'#7cf2e2',2.5);
 end();
};
exports.details=(k,s)=>{
 const {path:p,at,end}=k;
 const bob=Math.sin(k.t*3.2)*7;
 at(0,-102-bob);
 p('M-34 -24Q0 -36 34 -24',null,'#fff2cc66',4);
 end();
};
