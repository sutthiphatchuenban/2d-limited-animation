const ink='#1b1e2d', vestHi='#d46e47', vest='#b85738', vestDeep='#823522', cream='#f8ead0', skinHi='#e9a982', skin='#d7936c', skinSh='#b06d4c', hairHi='#4f3b4d', hair='#322332', boot='#2b2f40';

function getPose(s){
 if(s.pose)return s.pose;
 const g=s.gesture||'rest';
 return {hip:[0,-68],chest:[0,-124],head:[0,-182],feet:[[-18,0],[18,0]],knees:[[-18,-34],[18,-34]],shoulders:[[-29,-118],[29,-118]],elbows:[[-45,-92],[45,-92]],hands:[g==='wave'?[-54,-138]:[-42,-68],g==='offer'?[54,-96]:[42,-68]],lean:0};
}

function armLink(k,a,b,col,hi,w){
 const d='M'+a.join(' ')+'L'+b.join(' ');
 k.path(d,null,ink,w+5);
 k.path(d,null,col,w);
 k.path(d,null,hi,Math.max(2,w*0.24));
}

exports.body=(k,s)=>{
 const {oval:o,path:p,box,at,end,sky,contactShadow,rim}=k, q=getPose(s);
 contactShadow(0,2,62,9,0.48);

 // Articulated trousers & detailed laced campus boots
 for(let i=0;i<2;i++){
  const f=q.feet[i], kn=q.knees[i], hp=[q.hip[0]+(i?15:-15),q.hip[1]];
  armLink(k,hp,kn,'#35425c','#4c5d80',19);
  armLink(k,kn,[f[0],f[1]-9],boot,'#424861',16);
  at(f[0],f[1]);
  p('M-13 -16H10L19 -7Q21 1 10 1H-13Q-16 1 -13 -16Z',sky(-16,1,'#3e445c',boot),ink,2.5);
  p('M-12 -3H17',null,cream,2.4);
  o(6,-8,4.5,2.2,'rgba(255,235,205,0.22)');
  end();
 }

 // Warm terracotta knitted cardigan over cream shirt + solid shaded neck
 at(q.chest[0],q.chest[1],1,q.lean);
 box(-14,-29,28,25,sky(-29,-4,skinSh,skin),ink,2.4);
 p('M-13 -24Q0 -17 13 -24V-17Q0 -12 -13 -17Z','rgba(68,28,32,0.34)');
 // Cardigan torso with subtle folds & cream undershirt strip
 p('M-33 -8L-38 56Q0 65 38 56L33 -8Z',sky(-8,64,vestHi,vest,vestDeep),ink,2.8);
 p('M-11 -8H11V58H-11Z',sky(-8,58,'#fff5e2',cream),ink,2);
 p('M-11 -8V58M11 -8V58',null,'#e6c38c',2.2);
 // Buttons & fold creases
 for(const by of [8,24,40])o(0,by,2.8,2.8,'#5b3228',ink,1.2);
 p('M-24 12Q-27 32 -25 50M24 12Q27 32 25 50',null,'rgba(56,18,16,0.36)',2);
 // Belt with brass buckle
 p('M-36 37Q0 42 36 37V45Q0 50 -36 45Z','#272233',ink,2.2);
 box(-6,36,12,10,'#f2c468',ink,1.6);
 rim('M-33 -4L-37 46','rgba(255,228,176,0.42)',2.2);
 end();

 // Articulated sleeves + knitted cuffs + warm hands
 for(let i=0;i<2;i++){
  const sh=q.shoulders[i], el=q.elbows[i], ha=q.hands[i];
  armLink(k,sh,el,vest,vestHi,15.5);
  armLink(k,el,ha,vestDeep,vest,13.5);
  armLink(k,[el[0]*0.34+ha[0]*0.66,el[1]*0.34+ha[1]*0.66],ha,cream,'#fff8e8',16.5);
  o(ha[0],ha[1],9.5,8.5,sky(ha[1]-8,ha[1]+8,skinHi,skin),ink,2.2);
 }
};

exports.head=(k,s)=>{
 const {oval:o,path:p,at,end,sky,ear}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*0.35);
 // Back tousled hair mass
 o(0,-10,65,63,sky(-72,52,hairHi,hair),ink,2.9);
 if(!s.rear){
  if(s.view==='front'||s.view==='threeQuarter')ear(-52,6,-1,skin,ink,'#9e5a40');
  if(s.view==='front')ear(52,6,1,skin,ink,'#9e5a40');
  // Shaded warm face
  p('M-54 -6Q-55 -54 0 -54Q55 -54 54 -6Q55 45 0 51Q-55 45 -54 -6Z',sky(-48,50,skinHi,skin,skinSh),ink,2.8);
  // Cast shadow under tousled bangs
  p('M-53 -14Q-18 -16 10 -32Q32 -24 53 -12L50 -3Q26 -16 8 -23Q-18 -8 -50 -6Z','rgba(68,28,36,0.24)');
  // Layered spiky storybook bangs
  p('M-59 -12Q-65 -64 -20 -69Q4 -80 29 -67Q65 -58 59 -12Q38 -28 24 -22Q14 -38 4 -34Q-8 -16 -22 -28Q-38 -14 -59 -12Z',sky(-78,-10,hairHi,hair,'#211724'),ink,2.6);
 }
 end();
};

exports.face=(k,s)=>{
 const {oval:o,path:p,at,end,blush,eye,mouth}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*0.35);
 const ox=s.view==='front'?0:s.view==='side'?15:9, oy=(s.pitch||0)*7;
 blush(ox-26,14+oy,13,6.5,'rgba(222,94,76,0.38)');
 blush(ox+26,14+oy,13,6.5,'rgba(222,94,76,0.38)');
 for(const d of [-1,1]){
  const ex=ox+19*d, ey=3+oy;
  eye(ex,ey,{mood:s.mood,blink:s.blink,gaze:s.gaze||0,lookY:s.lookY||0,ink,size:0.96});
  const tilt=s.mood==='shock'?-4:s.mood==='sad'?3*d:0;
  p(`M${ex-10} ${ey-13+tilt}Q${ex} ${ey-19+tilt} ${ex+10} ${ey-13-tilt}`,null,hair,3.6);
 }
 o(ox,12+oy,4.2,3,'#bd7656');
 mouth(ox,25+oy,{mood:s.mood,talking:s.talking,level:k.level||0,ink,size:0.96});
 end();
};

exports.details=(k,s)=>{
 const {path:p,at,end,hairSheen,rim}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*0.35);
 hairSheen('M-44 -42Q-8 -68 28 -56','rgba(255,214,174,0.38)',4.8);
 rim('M-56 -22Q-52 -60 -12 -72','rgba(255,232,184,0.48)',2.5);
 end();
};

exports.grip=(k,s)=>{for(const [x,y] of s.pose.hands)k.oval(x,y,9.5,8.5,skin,ink,2.2);};
