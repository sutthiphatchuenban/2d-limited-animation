const outline='#1a1a28', plumHi='#7750b8', plum='#593892', plumDeep='#341e5e', turquoise='#4ec5bd', turquoiseDark='#2c7d7c';
const tanHi='#e7ad85', tan='#d49068', tanDeep='#ab6a48', slateHi='#58506b', slate='#3d364d', slateDeep='#241f32', leather='#2a2437', brass='#f3c460';

function resolveJoints(st){
 if(st.pose)return st.pose;
 const stride=st.step||0, act=st.gesture||'rest';
 const leftHand=act==='wave'?[-58,-138]:act==='offer'?[-54,-96]:[-44,-66];
 const rightHand=act==='point'?[64,-104]:act==='offer'?[56,-90]:[44,-66];
 return {
  hip:[0,-68],chest:[0,-124],head:[0,-182],
  feet:[[-18,stride*6],[18,-stride*6]],
  knees:[[-18,-34],[18,-34]],
  shoulders:[[-30,-118],[30,-118]],
  elbows:[[-48,-92],[48,-92]],
  hands:[leftHand,rightHand],
  lean:0
 };
}

function drawTube(k,p1,p2,thick,baseCol,edgeCol){
 const seg=`M${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}`;
 k.path(seg,null,outline,thick+5.2);
 k.path(seg,null,baseCol,thick);
 k.path(seg,null,edgeCol,Math.max(2,thick*0.25));
}

function drawBoot(k,foot){
 const {at,end,path,oval,sky}=k;
 at(foot[0],foot[1]);
 path('M-14 -18H11L20 -8Q22 1 10 1H-14Q-18 1 -14 -18Z',sky(-18,1,'#423b56',leather),outline,2.6);
 path('M-13 -14H12',null,turquoise,3.2);
 path('M-13 -2H17',null,'#14121f',2.4);
 oval(8,-9,5,2.4,'rgba(164,232,235,0.22)');
 end();
}

exports.body=(k,st)=>{
 const {oval,path,box,at,end,sky,contactShadow,rim}=k, j=resolveJoints(st);
 contactShadow(0,2,64,11,0.52);

 // Boots & tapered dark trousers
 for(let idx=0;idx<2;idx++){
  const hipPt=[j.hip[0]+(idx?15:-15),j.hip[1]];
  drawTube(k,hipPt,j.knees[idx],19,'#312b4a','#4b4270');
  drawTube(k,j.knees[idx],[j.feet[idx][0],j.feet[idx][1]-10],16,leather,'#463d5c');
  drawBoot(k,j.feet[idx]);
 }

 // Flared tailored violet coat with high turquoise collar, double-breasted gold trim & star buckle
 at(j.chest[0],j.chest[1],1,j.lean);
 // Shaded neck & chin shadow
 box(-14,-29,28,24,sky(-29,-5,tanDeep,tan),outline,2.4);
 path('M-13 -25Q0 -17 13 -25V-17Q0 -11 -13 -17Z','rgba(54,24,28,0.38)');

 // Flared coat silhouette
 path('M-34 -10L-44 60Q0 70 44 60L34 -10Q0 -4 -34 -10Z',sky(-10,68,plumHi,plum,plumDeep),outline,2.9);
 // Coat drapery fold shadows
 path('M-22 14Q-26 36 -29 58M22 14Q26 36 29 58',null,'rgba(24,12,44,0.44)',2.3);
 // Diagonal gold piping & brass coat buttons
 path('M-10 12L-4 62M4 12L10 62',null,brass,2.4);
 for(const by of [20,44]){
  oval(-9,by,3.1,3.1,brass,outline,1.4);
  oval(9,by,3.1,3.1,brass,outline,1.4);
 }
 // Wide turquoise folded lapel collar with shadow underneath
 path('M-35 -6L0 18L35 -6L26 -14H-26Z','rgba(22,12,40,0.42)');
 path('M-35 -10L0 14L35 -10L25 -17H-25Z',sky(-17,14,'#6adbd3',turquoise,turquoiseDark),outline,2.4);
 path('M-28 -10L0 8L28 -10',null,brass,1.8);

 // Ornate dark belt & circular brass gear-buckle
 path('M-41 27Q0 35 41 27V38Q0 46 -41 38Z',sky(27,46,'#3a3250','#1d182b'),outline,2.4);
 oval(0,33,10.5,10.5,sky(23,43,'#ffe292',brass,'#b67b2e'),outline,2.2);
 oval(0,33,4.5,4.5,'#2c243d',outline,1.5);
 oval(-3,29,1.8,1.3,'rgba(255,252,232,0.75)');
 rim('M33 -6L41 48','rgba(156,222,255,0.34)',2.3);
 end();

 // Articulated sleeves with embroidered teal cuffs & shaded hands
 for(let idx=0;idx<2;idx++){
  const sh=j.shoulders[idx], el=j.elbows[idx], ha=j.hands[idx];
  drawTube(k,sh,el,16,plum,plumHi);
  drawTube(k,el,ha,14,plumDeep,plum);
  const cuff=[el[0]*0.30+ha[0]*0.70, el[1]*0.30+ha[1]*0.70];
  drawTube(k,cuff,ha,17.5,turquoise,'#7ce3dc');
  oval(ha[0],ha[1],10,9,sky(ha[1]-8,ha[1]+8,tanHi,tan),outline,2.4);
 }
};

exports.head=(k,st)=>{
 const {oval,path,at,end,sky,ear}=k, j=resolveJoints(st);
 at(j.head[0],j.head[1],1,j.lean*0.35);
 const sideShift=st.view==='side'||st.view==='threeQuarter'?1:0;

 // Layered dark back hair & spiky sideburns
 path('M-63 -4Q-66 -54 0 -60Q66 -54 63 -4L67 16L54 24Q0 44 -54 24L-67 16Z',sky(-58,42,slateHi,slate,slateDeep),outline,2.9);

 if(!st.rear){
  // Blended open C-curve ears
  if(st.view==='front'||st.view==='threeQuarter')ear(-51,5,-1,tan,outline,'#94563c');
  if(st.view==='front')ear(51,5,1,tan,outline,'#94563c');

  // Sculpted warm tan face
  path('M-53 -8Q-54 -55 0 -55Q54 -55 53 -8Q54 44 0 50Q-54 44 -53 -8Z',sky(-52,50,tanHi,tan,tanDeep),outline,2.9);

  // Soft cast shadow under teal hat band + windswept hair locks on forehead
  path('M-52 -23Q0 -34 52 -23L50 -9Q0 -20 -50 -9Z','rgba(44,20,38,0.28)');
  path('M-44 -18Q-30 -6 -18 -14Q-4 -2 10 -15Q28 -5 44 -17L48 -26H-48Z',sky(-26,-2,slateHi,slate),outline,2.2);

  // Jagged sculpted dark beard with lock shading
  const bx=sideShift*7;
  path(`M${-51+bx} 9Q${-54+bx} 36 ${-38+bx} 52L${-20+bx} 56L${bx} 69L${20+bx} 56L${38+bx} 52Q${54+bx} 36 ${51+bx} 9Q${26+bx} 24 ${bx} 21Q${-26+bx} 24 ${-51+bx} 9Z`,sky(9,69,slateHi,slate,slateDeep),outline,2.8);
  path(`M${-30+bx} 34L${-16+bx} 50M${30+bx} 34L${16+bx} 50M${-8+bx} 45L${bx} 60L${8+bx} 45`,null,'rgba(128,118,156,0.44)',2.1);
 }

 // Slouchy violet hat curving to the right + fabric fold crease
 path('M-61 -27Q-36 -94 34 -88Q72 -80 65 -38Q62 -26 54 -25Z',sky(-90,-25,plumHi,plum,plumDeep),outline,3);
 path('M-28 -72Q8 -68 42 -50',null,'rgba(30,14,56,0.46)',2.6);
 // Embroidered turquoise hat band
 path('M-63 -28Q0 -41 63 -28V-11Q0 -24 -63 -11Z',sky(-40,-11,'#6de0d8',turquoise,turquoiseDark),outline,2.7);
 // Golden jingle bell pom-pom at hat tip
 oval(62,-75,12.5,12.5,sky(-87,-63,'#ffea9e',brass,'#b3762c'),outline,2.5);
 path('M53 -75Q62 -71 71 -75',null,'#7c4e18',1.8);
 oval(58,-79,3.5,2.5,'rgba(255,255,240,0.72)');
 end();
};

exports.face=(k,st)=>{
 const {oval,path,at,end,blush,eye,mouth}=k, j=resolveJoints(st);
 at(j.head[0],j.head[1],1,j.lean*0.35);
 const ox=st.view==='front'?0:st.view==='side'?15:9;
 const oy=(st.pitch||0)*7;

 // Subtle warm cheek blush
 blush(ox-27,10+oy,14,7.5,'rgba(218,96,76,0.36)');
 blush(ox+27,10+oy,14,7.5,'rgba(218,96,76,0.36)');

 // Expressive eyes & mischievous sculpted slate eyebrows
 for(const d of [-1,1]){
  const ex=ox+20*d, ey=-1+oy;
  eye(ex,ey,{mood:st.mood,blink:st.blink,gaze:st.gaze||0,lookY:st.lookY||0,ink:outline,size:1.0});
  const tilt=st.mood==='happy'?-3:st.mood==='shock'?-5:4.5;
  path(`M${ex-11} ${ey-15-tilt*d*0.55}Q${ex} ${ey-21} ${ex+11} ${ey-15+tilt*d*0.55}`,null,slate,5.0);
  path(`M${ex-11} ${ey-15-tilt*d*0.55}Q${ex} ${ey-21} ${ex+11} ${ey-15+tilt*d*0.55}`,null,outline,1.7);
 }

 // Sculpted tan nose with highlight
 oval(ox,10+oy,7.6,5.6,'#c47855',outline,2.0);
 oval(ox-2,8.4+oy,2.3,1.4,'rgba(255,222,196,0.62)');

 // Curled dark moustache with top highlight
 path(`M${ox-27} ${21+oy}Q${ox-13} ${10+oy} ${ox} ${17+oy}Q${ox+13} ${10+oy} ${ox+27} ${21+oy}Q${ox+15} ${31+oy} ${ox} ${23+oy}Q${ox-15} ${31+oy} ${ox-27} ${21+oy}Z`,slateHi,outline,2.3);
 path(`M${ox-18} ${17+oy}Q${ox-9} ${15+oy} ${ox-3} ${18+oy}M${ox+3} ${18+oy}Q${ox+9} ${15+oy} ${ox+18} ${17+oy}`,null,'rgba(146,138,176,0.52)',1.8);

 // Expressive mouth
 mouth(ox,31+oy,{mood:st.mood,talking:st.talking,level:k.level||0,ink:outline,size:1.0});
 end();
};

exports.details=(k,st)=>{
 const {path,oval,at,end,hairSheen,rim}=k, j=resolveJoints(st);
 at(j.head[0],j.head[1],1,j.lean*0.35);
 // Chevron embroidery pattern across turquoise hat band
 path('M-50 -20L-44 -27L-38 -20L-32 -27L-26 -20L-20 -27L-14 -20L-8 -27L-2 -20',null,'#1f5c63',2.2);
 if(!st.rear){
  // Faceted golden diamond gem emblem with teal core (front/side only)
  path('M22 -30L34 -20L22 -10L10 -20Z',brass,outline,2.2);
  path('M22 -25L28 -20L22 -15L16 -20Z','#7ceae0',outline,1.5);
  oval(20,-22,2.2,1.5,'rgba(255,255,255,0.82)');
 }
 // Painterly sheen & cool moonlight rim light on hat dome
 hairSheen('M-34 -68Q4 -86 44 -70','rgba(220,196,255,0.34)',4.8);
 rim('M-56 -28Q-36 -82 14 -88','rgba(176,226,255,0.46)',2.6);
 end();
};

exports.grip=(k,st)=>{
 for(const [x,y] of st.pose.hands){
  k.oval(x,y,10,9,tan,outline,2.4);
 }
};
