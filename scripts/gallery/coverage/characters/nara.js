const outline='#1a1e2e', tunic='#2b6d7a', deep='#1b4856', ribbon='#f2c468', peach='#e9a980', locks='#2d2137', shoe='#30243a';
function standRig(state){
 if(state.pose)return state.pose;
 const act=state.gesture||'rest';
 const leftHand=act==='wave'?[-54,-140]:[-42,-70];
 const rightHand=act==='point'?[62,-108]:[42,-70];
 return {hip:[0,-66],chest:[0,-122],head:[0,-182],feet:[[-16,0],[16,0]],knees:[[-16,-33],[16,-33]],shoulders:[[-27,-116],[27,-116]],elbows:[[-44,-90],[44,-90]],hands:[leftHand,rightHand],lean:0};
}
function drawSegment(kit,from,to,fill,thick){
 const seg=`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`;
 kit.path(seg,null,outline,thick+5);
 kit.path(seg,null,fill,thick);
}
exports.body=(kit,state)=>{
 const rig=standRig(state);
 kit.oval(0,2,58,8,'#15142666');
 // Stockings and Mary-Jane boots
 for(const idx of [0,1]){
  const foot=rig.feet[idx], knee=rig.knees[idx], hipPt=[rig.hip[0]+(idx?13:-13),rig.hip[1]];
  drawSegment(kit,hipPt,knee,'#e7e1d6',15);
  drawSegment(kit,knee,[foot[0],foot[1]-8],shoe,14);
  kit.at(foot[0],foot[1]);
  kit.path('M-11 -13H9Q17 -10 16 -2Q16 1 8 1H-11Z',shoe,outline,2.4);
  kit.oval(-2,-9,4,3,ribbon,outline,1.5);
  kit.end();
 }
 // Flared pleated school tunic with neck, sailor collar & bow
 kit.at(rig.chest[0],rig.chest[1],1,rig.lean);
 kit.box(-12,-28,24,24,'#cf8966',outline,2.4);
 kit.path('M-28 -8L-44 58Q0 70 44 58L28 -8Z',kit.sky(-8,68,tunic,deep),outline,2.8);
 for(const px of [-24,-8,8,24])kit.path(`M${px} 26L${px*1.3} 60`,null,'#173a48',2);
 kit.path('M-29 -8L0 18L29 -8L18 -14H-18Z','#f6efe1',outline,2.2);
 kit.path('M-10 14L0 20L10 14L6 26L0 21L-6 26Z','#d65249',outline,1.8);
 kit.end();
 // Puffed sleeves + gold cuffs + round hands
 for(const idx of [0,1]){
  const sh=rig.shoulders[idx], el=rig.elbows[idx], hd=rig.hands[idx];
  kit.oval(sh[0],sh[1]+2,13,12,tunic,outline,2.4);
  drawSegment(kit,sh,el,tunic,14);
  drawSegment(kit,el,hd,tunic,12);
  drawSegment(kit,[el[0]*.36+hd[0]*.64,el[1]*.36+hd[1]*.64],hd,ribbon,15);
  kit.oval(hd[0],hd[1],9,8.5,peach,outline,2.2);
 }
};
exports.head=(kit,state)=>{
 const rig=standRig(state);
 kit.at(rig.head[0],rig.head[1],1,rig.lean*.35);
 // Twin low braids
 for(const side of [-1,1]){
  kit.oval(52*side,14,13,18,locks,outline,2.5);
  kit.oval(54*side,34,11,14,locks,outline,2.5);
  kit.oval(54*side,48,7,6,ribbon,outline,1.8);
 }
 kit.oval(0,-10,62,60,locks,outline,3);
 if(!state.rear){
  kit.path('M-52 -6Q-53 -52 0 -52Q53 -52 52 -6Q53 45 0 51Q-53 45 -52 -6Z',kit.sky(-44,48,'#d18964',peach),outline,2.8);
  if(state.view==='front'||state.view==='threeQuarter')kit.oval(-51,6,9,11,peach,outline,2.2);
  kit.path('M-55 -14Q-50 -64 0 -62Q52 -62 55 -14Q26 -24 10 -40Q-14 -16 -55 -14Z',locks,outline,2.6);
 }
 kit.end();
};
exports.face=(kit,state)=>{
 const rig=standRig(state);
 kit.at(rig.head[0],rig.head[1],1,rig.lean*.35);
 const shiftX=state.view==='front'?0:state.view==='side'?15:9;
 const shiftY=(state.pitch||0)*7;
 for(const side of [-1,1]){
  kit.at(shiftX+19*side,3+shiftY);
  kit.oval(0,0,4.8,state.blink?1.2:6.2,outline);
  if(!state.blink)kit.oval(1.6,-2,1.6,1.6,'#ffffff');
  kit.path('M-8 -13Q0 -17 8 -12',null,locks,2.8);
  kit.oval(0,13,8,4,'#e470654a');
  kit.end();
 }
 kit.at(shiftX,24+shiftY);
 if(state.talking||state.mood==='shock')kit.oval(0,0,6,7,'#732630',outline,2);
 else if(state.mood==='happy')kit.path('M-10 -2Q0 11 10 -2Z','#fff2e2',outline,2);
 else kit.path('M-8 0Q0 6 8 0',null,outline,2.2);
 kit.end();
 kit.end();
};
exports.details=(kit,state)=>{
 const rig=standRig(state);
 kit.at(rig.head[0],rig.head[1],1,rig.lean*.35);
 // Golden hairband across crown
 kit.path('M-54 -26Q0 -54 54 -26',null,ribbon,5.5);
 kit.path('M-54 -26Q0 -54 54 -26',null,outline,1.5);
 kit.end();
};
exports.grip=(kit,state)=>{
 for(const [hx,hy] of state.pose.hands)kit.oval(hx,hy,9,8.5,peach,outline,2.2);
};
