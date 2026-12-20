const outline='#1a1e2e', tunicHi='#3a8896', tunic='#2b6d7a', deep='#194452', ribbon='#f5c86b', peachHi='#f7c29c', peach='#e9a980', peachSh='#c67f5c', locksHi='#493758', locks='#2b2036', shoe='#30243a';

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
 kit.contactShadow(0,2,58,8.5,0.46);

 // Knee-high warm cream stockings & buckled Mary-Jane boots
 for(const idx of [0,1]){
  const foot=rig.feet[idx], knee=rig.knees[idx], hipPt=[rig.hip[0]+(idx?13:-13),rig.hip[1]];
  drawSegment(kit,hipPt,knee,'#eee7db',15);
  drawSegment(kit,knee,[foot[0],foot[1]-8],shoe,14);
  kit.at(foot[0],foot[1]);
  kit.path('M-12 -14H9Q18 -11 17 -2Q17 1 8 1H-12Z',kit.sky(-14,1,'#473854',shoe),outline,2.4);
  kit.oval(-2,-9,4.2,3.2,ribbon,outline,1.5);
  kit.oval(7,-7,3.5,1.8,'rgba(255,236,216,0.28)');
  kit.end();
 }

 // Flared pleated school dress with solid shaded neck, crisp sailor collar & crimson bow
 kit.at(rig.chest[0],rig.chest[1],1,rig.lean);
 kit.box(-12,-29,24,25,kit.sky(-29,-4,peachSh,peach),outline,2.4);
 kit.path('M-11 -25Q0 -18 11 -25V-18Q0 -13 -11 -18Z','rgba(78,32,38,0.34)');
 kit.path('M-28 -8L-45 58Q0 71 45 58L28 -8Z',kit.sky(-8,68,tunicHi,tunic,deep),outline,2.8);
 // Pleat folds & subtle hem stripe
 for(const px of [-24,-8,8,24])kit.path(`M${px} 24L${px*1.32} 60`,null,'rgba(16,42,56,0.58)',2.1);
 kit.path('M-43 51Q0 62 43 51',null,ribbon,2.6);
 // Sailor collar with drop shadow & crimson ribbon bow
 kit.path('M-29 -4L0 22L29 -4L19 -11H-19Z','rgba(16,38,52,0.34)');
 kit.path('M-29 -8L0 18L29 -8L18 -14H-18Z',kit.sky(-14,18,'#fffaf0','#ebe1cf'),outline,2.3);
 kit.path('M-22 -8L0 11L22 -8',null,tunic,2);
 kit.path('M-12 13L0 20L12 13L8 27L0 21L-8 27Z',kit.sky(13,27,'#eb6256','#b33733'),outline,1.9);
 kit.oval(0,19,4,3.5,'#f37568',outline,1.5);
 kit.rim('M-28 -6L-42 52','rgba(255,232,188,0.38)',2.2);
 kit.end();

 // Puffed storybook sleeves + gold cuffs + warm hands
 for(const idx of [0,1]){
  const sh=rig.shoulders[idx], el=rig.elbows[idx], hd=rig.hands[idx];
  kit.oval(sh[0],sh[1]+2,13.5,12.5,kit.sky(sh[1]-10,sh[1]+14,tunicHi,tunic),outline,2.4);
  drawSegment(kit,sh,el,tunic,14);
  drawSegment(kit,el,hd,deep,12);
  drawSegment(kit,[el[0]*0.35+hd[0]*0.65,el[1]*0.35+hd[1]*0.65],hd,ribbon,15.5);
  kit.oval(hd[0],hd[1],9,8.5,kit.sky(hd[1]-8,hd[1]+8,peachHi,peach),outline,2.2);
 }
};

exports.head=(kit,state)=>{
 const rig=standRig(state);
 kit.at(rig.head[0],rig.head[1],1,rig.lean*0.35);

 // Twin braided pigtails with golden hair ties
 for(const side of [-1,1]){
  kit.oval(52*side,14,13.5,18,kit.sky(-4,32,locksHi,locks),outline,2.4);
  kit.oval(54*side,34,11.5,14,kit.sky(20,48,locksHi,locks),outline,2.4);
  kit.path(`M${44*side} 12L${60*side} 20M${46*side} 30L${62*side} 38`,null,'rgba(122,94,148,0.42)',1.8);
  kit.oval(54*side,48,7.5,6.5,ribbon,outline,1.8);
 }

 // Back hair crown
 kit.oval(0,-10,62,60,kit.sky(-70,50,locksHi,locks),outline,2.9);

 if(!state.rear){
  if(state.view==='front'||state.view==='threeQuarter')kit.ear(-51,6,-1,peach,outline,'#b3684e');
  if(state.view==='front')kit.ear(51,6,1,peach,outline,'#b3684e');

  // Warm shaded peach face
  kit.path('M-52 -6Q-53 -52 0 -52Q53 -52 52 -6Q53 45 0 51Q-53 45 -52 -6Z',kit.sky(-48,50,peachHi,peach,peachSh),outline,2.8);
  // Soft cast shadow under swept parted bangs
  kit.path('M-51 -13Q-14 -12 10 -34Q26 -18 51 -12L49 -3Q24 -10 10 -24Q-14 -3 -49 -5Z','rgba(74,30,42,0.22)');
  // Layered front bangs framing cheeks
  kit.path('M-56 -12Q-52 -65 0 -64Q54 -64 56 -12Q32 -22 18 -18Q12 -38 4 -36Q-10 -14 -26 -24Q-42 -12 -56 -12Z',kit.sky(-64,-10,locksHi,locks,'#1d1526'),outline,2.6);
 }
 kit.end();
};

exports.face=(kit,state)=>{
 const rig=standRig(state);
 kit.at(rig.head[0],rig.head[1],1,rig.lean*0.35);
 const shiftX=state.view==='front'?0:state.view==='side'?15:9;
 const shiftY=(state.pitch||0)*7;
 kit.blush(shiftX-25,14+shiftY,13,6.5,'rgba(235,104,88,0.42)');
 kit.blush(shiftX+25,14+shiftY,13,6.5,'rgba(235,104,88,0.42)');
 for(const side of [-1,1]){
  const ex=shiftX+19*side, ey=3+shiftY;
  kit.eye(ex,ey,{mood:state.mood,blink:state.blink,gaze:state.gaze||0,lookY:state.lookY||0,ink:outline,size:0.98});
  const tilt=state.mood==='shock'?-4:state.mood==='sad'?3*side:0;
  kit.path(`M${ex-8} ${ey-13+tilt}Q${ex} ${ey-17+tilt} ${ex+8} ${ey-12-tilt}`,null,locks,2.9);
 }
 kit.oval(shiftX,12+shiftY,3.6,2.5,'#c97e5e');
 kit.mouth(shiftX,25+shiftY,{mood:state.mood,talking:state.talking,level:kit.level||0,ink:outline,size:0.95});
 kit.end();
};

exports.details=(kit,state)=>{
 const rig=standRig(state);
 kit.at(rig.head[0],rig.head[1],1,rig.lean*0.35);
 // Golden storybook hairband + twin hair specular arcs + warm rim light
 kit.path('M-54 -26Q0 -54 54 -26',null,ribbon,5.8);
 kit.path('M-54 -26Q0 -54 54 -26',null,outline,1.5);
 kit.hairSheen('M-40 -42Q-6 -64 32 -48','rgba(255,224,186,0.36)',4.4);
 kit.rim('M-54 -22Q-48 -56 -10 -62','rgba(255,232,184,0.46)',2.4);
 kit.end();
};

exports.grip=(kit,state)=>{
 for(const [hx,hy] of state.pose.hands)kit.oval(hx,hy,9,8.5,peach,outline,2.2);
};
