const ink='#1b1f2c', coat='#58388f', coatDark='#36205f', teal='#4bc0b8', skin='#d8956e', beard='#3d364a', boot='#2c2635', gold='#f0be5b';
function getPose(s){
 if(s.pose)return s.pose;
 const step=s.step||0, g=s.gesture||'rest';
 const lh=g==='wave'?[-58,-136]:g==='offer'?[-54,-96]:[-44,-66];
 const rh=g==='point'?[62,-104]:g==='offer'?[56,-92]:[44,-66];
 return {hip:[0,-68],chest:[0,-124],head:[0,-184],feet:[[-18,step*6],[18,-step*6]],knees:[[-18,-34],[18,-34]],shoulders:[[-30,-118],[30,-118]],elbows:[[-48,-92],[48,-92]],hands:[lh,rh],lean:0};
}
function limb(k,a,b,col,w){
 const d='M'+a.join(' ')+'L'+b.join(' ');
 k.path(d,null,ink,w+5);k.path(d,null,col,w);
}
exports.body=(k,s)=>{
 const {oval:o,path:p,at,end,sky}=k, q=getPose(s);
 o(0,2,66,9,'#14152666');
 // Sturdy boots & legs
 for(let i=0;i<2;i++){
  const f=q.feet[i], kn=q.knees[i], hp=[q.hip[0]+(i?15:-15),q.hip[1]];
  limb(k,hp,kn,'#2e2947',20);
  limb(k,kn,[f[0],f[1]-10],boot,17);
  at(f[0],f[1]);
  p('M-13 -16H11L19 -7Q21 1 10 1H-13Q-17 1 -13 -16Z',boot,ink,2.6);
  p('M-11 -4H15',null,teal,2.4);
  end();
 }
 // Tall collared violet coat with neck & brass buckle
 at(q.chest[0],q.chest[1],1,q.lean);
 k.box(-14,-28,28,24,'#b87856',ink,2.4);
 p('M-33 -10L-42 60Q0 68 42 60L33 -10Z',sky(-10,66,coat,coatDark),ink,3);
 p('M-34 -8L0 14L34 -8L24 -16H-24Z',teal,ink,2.4);
 p('M0 14V62',null,gold,3);
 p('M-39 28Q0 35 39 28V38Q0 45 -39 38Z','#231d33',ink,2.4);
 o(0,33,9,9,gold,ink,2);o(0,33,4,4,'#231d33');
 end();
 // Articulated sleeves + teal cuffs + gloved hands
 for(let i=0;i<2;i++){
  const sh=q.shoulders[i], el=q.elbows[i], ha=q.hands[i];
  limb(k,sh,el,coat,16);
  limb(k,el,ha,coat,14);
  const cuff=[el[0]*.32+ha[0]*.68, el[1]*.32+ha[1]*.68];
  limb(k,cuff,ha,teal,17);
  o(ha[0],ha[1],10,9,skin,ink,2.4);
 }
};
exports.head=(k,s)=>{
 const {oval:o,path:p,at,end,sky}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 const side=s.view==='side'||s.view==='threeQuarter'?1:0;
 o(0,-10,64,62,beard,ink,3);
 if(!s.rear){
  p('M-54 -6Q-55 -56 0 -56Q55 -56 54 -6Q55 46 0 52Q-55 46 -54 -6Z',sky(-48,48,'#b57452',skin),ink,3);
  if(s.view==='front'||s.view==='threeQuarter')o(-53,6,10,12,skin,ink,2.4);
  if(s.view==='front')o(53,6,10,12,skin,ink,2.4);
  // Pointed dark beard
  const bx=side*8;
  p(`M${-50+bx} 10Q${-52+bx} 52 ${bx} 64Q${52+bx} 52 ${50+bx} 10Q${22+bx} 24 ${bx} 22Q${-22+bx} 24 ${-50+bx} 10Z`,sky(10,64,'#4f465e','#282235'),ink,2.8);
 }
 // Slouchy violet hat with teal band & gold diamond badge
 p('M-60 -28Q-30 -88 32 -84Q66 -76 62 -28Z',sky(-88,-28,coat,coatDark),ink,3);
 p('M-62 -28Q0 -40 62 -28V-12Q0 -24 -62 -12Z',teal,ink,2.6);
 o(56,-76,12,12,gold,ink,2.4);
 end();
};
exports.face=(k,s)=>{
 const {oval:o,path:p,at,end}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 const ox=s.view==='front'?0:s.view==='side'?15:10;
 const oy=(s.pitch||0)*8;
 for(const d of [-1,1]){
  at(ox+20*d,-1+oy);
  o(0,0,5,s.blink?1.2:6.5,ink);
  if(!s.blink)o(1.5,-2,1.8,1.8,'#ffffff');
  const browTilt=s.mood==='happy'?-3:4;
  p(`M-11 ${-15-browTilt*d*.5}Q0 -20 11 ${-15+browTilt*d*.5}`,null,beard,4.5);
  end();
 }
 o(ox,11+oy,7,5,'#c67a58',ink,2);
 p(`M${ox-24} ${20+oy}Q${ox-10} ${11+oy} ${ox} ${17+oy}Q${ox+10} ${11+oy} ${ox+24} ${20+oy}Q${ox+12} ${28+oy} ${ox} ${23+oy}Q${ox-12} ${28+oy} ${ox-24} ${20+oy}Z`,'#4f475f',ink,2.2);
 at(ox,31+oy);
 if(s.talking||s.mood==='shock')o(0,0,7,8,'#6a232b',ink,2.2);
 else if(s.mood==='happy')p('M-11 -2Q0 12 11 -2Z','#f7e4cf',ink,2.2);
 else if(s.mood==='sad')p('M-9 4Q0 -3 9 4',null,ink,2.4);
 else p('M-8 1Q0 6 8 0',null,ink,2.4);
 end();
 end();
};
exports.details=(k,s)=>{
 const {path:p,at,end}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 // Gold diamond emblem on hat band
 p('M18 -27L28 -20L18 -13L8 -20Z',gold,ink,2);
 p('M-48 -20L-42 -26L-36 -20L-30 -26L-24 -20L-18 -26L-12 -20',null,'#245f64',2);
 end();
};
exports.grip=(k,s)=>{
 for(const [x,y] of s.pose.hands){
  k.oval(x,y,10,9,skin,ink,2.4);
 }
};
