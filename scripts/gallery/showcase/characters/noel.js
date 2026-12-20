const ink='#1b1f2c', coat='#b9333a', coatDark='#87212a', trim='#f4eee1', skin='#f0b48a', beard='#ebe6dd', boot='#272b3a', gold='#e8b658';
function getPose(s){
 if(s.pose)return s.pose;
 const step=s.step||0, g=s.gesture||'rest';
 const lh=g==='offer'?[52,-98]:g==='wave'?[-56,-142]:[-44,-68];
 const rh=g==='point'?[64,-104]:g==='offer'?[58,-90]:[46,-68];
 return {hip:[0,-68],chest:[0,-124],head:[0,-184],feet:[[-18,step*6],[18,-step*6]],knees:[[-18,-34],[18,-34]],shoulders:[[-30,-118],[30,-118]],elbows:[[-46,-92],[46,-92]],hands:[lh,rh],lean:0};
}
function limb(k,a,b,col,w){
 const d='M'+a.join(' ')+'L'+b.join(' ');
 k.path(d,null,ink,w+5);k.path(d,null,col,w);
}
exports.body=(k,s)=>{
 const {oval:o,path:p,box,at,end,sky}=k, q=getPose(s);
 o(0,2,66,9,'#14152666');
 // Sturdy boots & legs
 for(let i=0;i<2;i++){
  const f=q.feet[i], kn=q.knees[i], hp=[q.hip[0]+(i?15:-15),q.hip[1]];
  limb(k,hp,kn,'#54252f',20);
  limb(k,kn,[f[0],f[1]-10],boot,17);
  at(f[0],f[1]);
  p('M-13 -16H11L19 -7Q21 1 10 1H-13Q-17 1 -13 -16Z',boot,ink,2.6);
  p('M-13 -3H17',null,'#596074',2.5);
  end();
 }
 // Rounded coat torso with neck, fluffy white trim & belt
 at(q.chest[0],q.chest[1],1,q.lean);
 box(-14,-28,28,24,'#d9956f',ink,2.4);
 p('M-34 -8Q-45 24 -40 58Q0 68 40 58Q45 24 34 -8Z',sky(-10,64,coat,coatDark),ink,3);
 p('M-41 48Q0 58 41 48V61Q0 71 -41 61Z',trim,ink,2.4);
 p('M-38 24Q0 32 38 24V35Q0 43 -38 35Z','#252938',ink,2.4);
 box(-9,22,18,16,gold,ink,2);box(-4,26,8,8,'#252938');
 end();
 // Articulated sleeves + fluffy cuffs + round warm mittens
 for(let i=0;i<2;i++){
  const sh=q.shoulders[i], el=q.elbows[i], ha=q.hands[i];
  limb(k,sh,el,coat,16);
  limb(k,el,ha,coat,14);
  const cuff=[el[0]*.32+ha[0]*.68, el[1]*.32+ha[1]*.68];
  limb(k,cuff,ha,trim,17);
  o(ha[0],ha[1],10,9,skin,ink,2.4);
 }
};
exports.head=(k,s)=>{
 const {oval:o,path:p,at,end,sky}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 const side=s.view==='side'||s.view==='threeQuarter'?1:0;
 // Back hair / cap base
 o(0,-10,66,64,beard,ink,3);
 if(!s.rear){
  p('M-56 -6Q-57 -58 0 -58Q57 -58 56 -6Q57 48 0 54Q-57 48 -56 -6Z',sky(-48,50,'#d9936d',skin),ink,3);
  // Ears blended cleanly into cheeks
  if(s.view==='front'||s.view==='threeQuarter')o(-55,6,11,13,skin,ink,2.4);
  if(s.view==='front')o(55,6,11,13,skin,ink,2.4);
  // Fluffy white beard
  const bx=side*8;
  p(`M${-52+bx} 12Q${-56+bx} 56 ${bx} 66Q${56+bx} 56 ${52+bx} 12Q${24+bx} 26 ${bx} 24Q${-24+bx} 26 ${-52+bx} 12Z`,sky(12,66,'#f6f2ea','#cfc9bf'),ink,2.8);
 }
 // Pointed winter hat + white brim + pom-pom
 p('M-60 -28Q-38 -92 14 -88Q58 -84 64 -28Z',sky(-88,-28,coat,coatDark),ink,3);
 p('M-64 -26Q0 -42 64 -26Q68 -10 56 -8Q0 -22 -56 -8Q-68 -10 -64 -26Z',trim,ink,2.8);
 o(58,-68,14,14,trim,ink,2.6);
 end();
};
exports.face=(k,s)=>{
 const {oval:o,path:p,at,end}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 const ox=s.view==='front'?0:s.view==='side'?16:10;
 const oy=(s.pitch||0)*8;
 // Round spectacles & expressive eyes
 for(const d of [-1,1]){
  at(ox+20*d,-2+oy);
  o(0,0,14,12,'#ffffff30','#d9a653',2.4);
  o(0,1,4.5,s.blink?1.2:6,ink);
  if(!s.blink)o(1.5,-1,1.6,1.6,'#ffffff');
  p('M-11 -16Q0 -22 11 -15',null,beard,4.5);
  p('M-11 -16Q0 -22 11 -15',null,ink,1.6);
  end();
 }
 p(`M${ox-6} ${-2+oy}H${ox+6}`,null,'#d9a653',2.4);
 // Rosy nose & moustache
 o(ox,12+oy,8,6,'#e48e76',ink,2);
 p(`M${ox-26} ${20+oy}Q${ox-12} ${10+oy} ${ox} ${17+oy}Q${ox+12} ${10+oy} ${ox+26} ${20+oy}Q${ox+14} ${30+oy} ${ox} ${24+oy}Q${ox-14} ${30+oy} ${ox-26} ${20+oy}Z`,'#f8f5ee',ink,2.2);
 // Mouth
 at(ox,31+oy);
 if(s.talking||s.mood==='shock')o(0,0,7,8,'#6a232b',ink,2.2);
 else if(s.mood==='happy')p('M-11 -2Q0 12 11 -2Z','#8c2f36',ink,2.2);
 else if(s.mood==='sad')p('M-8 4Q0 -3 8 4',null,ink,2.4);
 else p('M-7 0Q0 6 7 0',null,ink,2.4);
 end();
 end();
};
exports.details=(k,s)=>{
 const {oval:o,path:p,at,end}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 p('M-46 -44Q-12 -74 34 -64',null,'#ffcf9a44',4);
 if(!s.rear){o(-26,12,8,4,'#e36c6255');o(26,12,8,4,'#e36c6255');}
 end();
};
exports.grip=(k,s)=>{
 for(const [x,y] of s.pose.hands){
  k.oval(x,y,10,9,skin,ink,2.4);
 }
};
