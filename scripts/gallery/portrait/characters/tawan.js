const ink='#1a1e2d', coatHi='#3d799a', coat='#2c5d78', coatDark='#1a3b52', trim='#f4c468', scarfHi='#e65f52', scarf='#c7413c', skinHi='#f7c199', skin='#e8a87e', skinSh='#c47f5a', hairHi='#453a5a', hair='#261f34', boot='#252736';

function getPose(s){
 if(s.pose)return s.pose;
 const g=s.gesture||'rest';
 return {hip:[0,-68],chest:[0,-124],head:[0,-182],feet:[[-17,0],[17,0]],knees:[[-17,-34],[17,-34]],shoulders:[[-29,-118],[29,-118]],elbows:[[-45,-92],[45,-92]],hands:[g==='wave'?[-56,-142]:[-42,-68],g==='point'?[58,-108]:[42,-68]],lean:0};
}

function limbTube(k,a,b,col,hi,w){
 const d='M'+a.join(' ')+'L'+b.join(' ');
 k.path(d,null,ink,w+5);k.path(d,null,col,w);k.path(d,null,hi,Math.max(2,w*0.24));
}

exports.body=(k,s)=>{
 const {oval:o,path:p,box,at,end,sky,contactShadow,rim}=k, q=getPose(s);
 contactShadow(0,2,60,9,0.5);

 // Boots & trousers
 for(let i=0;i<2;i++){
  const f=q.feet[i], kn=q.knees[i], hp=[q.hip[0]+(i?14:-14),q.hip[1]];
  limbTube(k,hp,kn,'#2c3852','#43557a',19);
  limbTube(k,kn,[f[0],f[1]-9],boot,'#3e435c',16);
  at(f[0],f[1]);
  p('M-13 -15H10L19 -7Q21 1 10 1H-13Z',sky(-15,1,'#3d4259',boot),ink,2.5);
  p('M-11 -3H16',null,trim,2.4);
  o(6,-8,4.2,2,'rgba(255,232,195,0.22)');
  end();
 }

 // Explorer indigo jacket, solid shaded neck, knitted crimson scarf & brass zipper
 at(q.chest[0],q.chest[1],1,q.lean);
 box(-14,-29,28,25,sky(-29,-4,skinSh,skin),ink,2.4);
 p('M-13 -24Q0 -17 13 -24V-17Q0 -12 -13 -17Z','rgba(64,28,36,0.34)');
 p('M-33 -8L-39 58Q0 67 39 58L33 -8Z',sky(-8,66,coatHi,coat,coatDark),ink,2.8);
 p('M-22 18Q-26 36 -25 54M22 18Q26 36 25 54',null,'rgba(14,28,44,0.42)',2.2);
 p('M0 18V59',null,trim,3);
 for(const py of [28,44])o(0,py,2.8,2.8,'#ffe59b',ink,1.2);
 // Cozy red draped winter scarf with tail & drop shadow
 p('M-34 6Q0 21 34 6L30 18Q0 31 -30 18Z','rgba(14,24,40,0.36)');
 p('M-35 0Q0 15 35 0L31 14Q0 28 -31 14Z',sky(0,28,scarfHi,scarf,'#8d2529'),ink,2.4);
 p('M10 14L20 44L7 46L1 17Z',sky(14,46,scarfHi,scarf,'#8d2529'),ink,2.2);
 p('M-26 7Q0 18 26 7',null,'rgba(255,214,146,0.52)',2);
 rim('M-33 -4L-37 48','rgba(255,214,136,0.44)',2.4);
 end();

 // Articulated sleeves + gold cuffs + warm hands
 for(let i=0;i<2;i++){
  const sh=q.shoulders[i], el=q.elbows[i], ha=q.hands[i];
  limbTube(k,sh,el,coat,coatHi,15.5);
  limbTube(k,el,ha,coatDark,coat,13.5);
  limbTube(k,[el[0]*0.34+ha[0]*0.66,el[1]*0.34+ha[1]*0.66],ha,trim,'#ffe79c',16.5);
  o(ha[0],ha[1],9.5,8.5,sky(ha[1]-8,ha[1]+8,skinHi,skin),ink,2.2);
 }
};

exports.head=(k,s)=>{
 const {oval:o,path:p,at,end,sky,ear}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*0.35);
 // Back tousled indigo-plum hair
 o(0,-10,64,62,sky(-72,52,hairHi,hair),ink,2.9);
 if(!s.rear){
  if(s.view==='front'||s.view==='threeQuarter')ear(-52,6,-1,skin,ink,'#b3684e');
  if(s.view==='front')ear(52,6,1,skin,ink,'#b3684e');
  // Shaded face
  p('M-54 -6Q-55 -54 0 -54Q55 -54 54 -6Q55 45 0 51Q-54 45 -53 -6Z',sky(-48,50,skinHi,skin,skinSh),ink,2.8);
  // Soft cast shadow under swept spiky fringe
  p('M-52 -12L-28 -6L-4 -27L18 -6L42 -18L52 -6L50 -16L42 -26L18 -14L-4 -34L-28 -14Z','rgba(62,26,38,0.26)');
  // Sculpted dynamic bangs
  p('M-58 -12Q-60 -69 2 -69Q60 -67 58 -12L42 -28L18 -13L-4 -37L-28 -13L-44 -26Z',sky(-69,-10,hairHi,hair,'#191426'),ink,2.6);
 }
 end();
};

exports.face=(k,s)=>{
 const {oval:o,path:p,at,end,blush,eye,mouth}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*0.35);
 const ox=s.view==='front'?0:s.view==='side'?15:9, oy=(s.pitch||0)*7;
 blush(ox-26,14+oy,13,6.5,'rgba(232,102,86,0.40)');
 blush(ox+26,14+oy,13,6.5,'rgba(232,102,86,0.40)');
 for(const d of [-1,1]){
  const ex=ox+19*d, ey=3+oy;
  eye(ex,ey,{mood:s.mood,blink:s.blink,gaze:s.gaze||0,lookY:s.lookY||0,ink,size:0.98});
  const tilt=s.mood==='shock'?-4:s.mood==='sad'?3*d:0;
  p(`M${ex-9} ${ey-13+tilt}Q${ex} ${ey-18+tilt} ${ex+9} ${ey-13-tilt}`,null,hair,3.3);
 }
 o(ox,12+oy,3.8,2.6,'#c67e5d');
 mouth(ox,25+oy,{mood:s.mood,talking:s.talking,level:k.level||0,ink,size:0.96});
 end();
};

exports.details=(k,s)=>{
 const {path:p,at,end,hairSheen,rim}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*0.35);
 hairSheen('M-42 -42Q-4 -66 30 -52','rgba(255,222,168,0.40)',4.6);
 rim('M-54 -22Q-48 -62 4 -67','rgba(255,214,132,0.52)',2.6);
 end();
};

exports.grip=(k,s)=>{for(const [x,y] of s.pose.hands)k.oval(x,y,9.5,8.5,skin,ink,2.2);};
