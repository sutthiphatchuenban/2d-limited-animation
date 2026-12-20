const ink='#191d2c', goldHi='#ffe08e', gold='#e8a848', goldDark='#a86622', trim='#2b4257', trimHi='#436382', screen='#131d2d';

exports.body=(k,s)=>{
 const {oval:o,path:p,glow,at,end,sky,contactShadow,rim}=k;
 const bob=Math.sin(k.t*3.2)*7;
 contactShadow(0,2,42,7.5,0.44);
 at(0,-bob);
 glow(0,-66,86,'rgba(255,212,118,0.34)');

 // Articulated riveted robot arms with glowing brass clamps
 const wave=s.gesture==='wave'||s.walk?-0.7:0.15;
 for(const d of [-1,1]){
  at(40*d,-64,1,wave*d);
  p(`M0 0L${22*d} 18`,null,ink,15.5);
  p(`M0 0L${22*d} 18`,null,trim,10.5);
  p(`M0 -2L${22*d} 16`,null,trimHi,3);
  o(0,0,7,7,gold,ink,2);
  o(26*d,22,9.5,9.5,sky(12,32,goldHi,gold,goldDark),ink,2.2);
  o(24*d,19,2.8,2,'rgba(255,252,226,0.72)');
  end();
 }

 // Beveled brass lantern-bot body shell with glowing warm core & brass rivets
 o(0,-58,39,35,sky(-93,-23,goldHi,gold,goldDark),ink,3);
 p('M-38 -58Q0 -48 38 -58',null,ink,2.2);
 for(const rx of [-24,24])o(rx,-58,3,3,'#ffe9a8',ink,1.3);
 // Warm glowing inner lantern core
 glow(0,-58,28,'rgba(255,232,146,0.52)');
 o(0,-58,15,15,sky(-73,-43,'#ffffff','#ffe79e','#f0a442'),ink,2.2);
 o(-4,-63,4,3,'rgba(255,255,255,0.85)');
 rim('M-35 -74Q-42 -58 -35 -42','rgba(255,244,205,0.55)',2.4);
 end();
};

exports.head=(k,s)=>{
 const {oval:o,path:p,glow,at,end,sky,rim}=k;
 const bob=Math.sin(k.t*3.2)*7;
 at(0,-102-bob);
 // Brass antenna mast + glowing beacon bulb
 p('M0 -34V-58',null,ink,5.2);
 p('M0 -34V-58',null,trimHi,2.4);
 glow(0,-62,24,'rgba(255,226,128,0.48)');
 o(0,-62,8.5,8.5,sky(-70,-54,'#fffbe0','#ffd96e','#d98e2b'),ink,2.2);
 o(-2.5,-65,2.5,2,'#ffffff');

 // Rounded brass helmet shell + recessed dark glass visor
 o(0,0,47,37,sky(-37,37,goldHi,gold,goldDark),ink,3);
 o(0,2,37,25,sky(-23,27,'#21334c',screen),ink,2.4);
 // Subtle diagonal glass reflection on visor
 p('M-24 -12L-10 16M-14 -14L-4 8',null,'rgba(164,238,246,0.14)',6);
 rim('M-38 -24Q0 -39 38 -24','rgba(255,246,210,0.62)',2.6);
 end();
};

exports.face=(k,s)=>{
 const {oval:o,path:p,glow,at,end}=k;
 const bob=Math.sin(k.t*3.2)*7;
 at(0,-100-bob);
 for(const d of [-1,1]){
  const ex=13*d;
  glow(ex,-2,15,'rgba(124,242,226,0.34)');
  if(s.blink){
   p(`M${ex-6} -2H${ex+6}`,null,'#8cf8ea',3);
  }else if(s.mood==='happy'){
   p(`M${ex-6} 1Q${ex} -8 ${ex+6} 1`,null,'#8cf8ea',3.2);
  }else{
   o(ex,-2,5.6,7.4,'#7cf2e2');
   o(ex-1.8,-4.5,2,2,'#eafffc');
  }
 }
 if(s.mood==='happy'||s.mood==='curious')p('M-10 8Q0 16 10 8',null,'#7cf2e2',2.8);
 else if(s.mood==='shock')o(0,11,4.5,5.5,'#7cf2e2');
 else p('M-8 10H8',null,'#7cf2e2',2.6);
 end();
};

exports.details=(k,s)=>{
 const {path:p,oval:o,at,end}=k;
 const bob=Math.sin(k.t*3.2)*7;
 at(0,-102-bob);
 // Specular crown highlight & side ear-bolt caps
 p('M-34 -24Q0 -36 34 -24',null,'rgba(255,248,220,0.52)',4.2);
 for(const d of [-1,1]){
  o(46*d,0,6,11,trim,ink,2);
  o(46*d,-3,2.2,3,goldHi);
 }
 end();
};
