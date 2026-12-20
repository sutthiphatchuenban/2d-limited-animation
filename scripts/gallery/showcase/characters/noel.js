const ink='#1b1c29', coat='#c7363c', coatMid='#a82831', coatDark='#741923', fur='#f6f1e7', furShade='#c8d1e0';
const skinHi='#f7c69e', skin='#eba980', skinSh='#c9805d', beardHi='#fbf8f2', beardMid='#e6e3de', beardSh='#bec6d6', boot='#272b3b', gold='#f3c460';

function getPose(s){
 if(s.pose)return s.pose;
 const step=s.step||0, g=s.gesture||'rest';
 const lh=g==='offer'?[50,-96]:g==='wave'?[-58,-144]:[-44,-68];
 const rh=g==='point'?[64,-104]:g==='offer'?[56,-88]:[46,-68];
 return {hip:[0,-68],chest:[0,-124],head:[0,-182],feet:[[-18,step*6],[18,-step*6]],knees:[[-18,-34],[18,-34]],shoulders:[[-30,-118],[30,-118]],elbows:[[-46,-92],[46,-92]],hands:[lh,rh],lean:0};
}

function sleeveSegment(k,a,b,w,col,hiCol){
 const {path:p}=k;
 const d=`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
 p(d,null,ink,w+5.4);
 p(d,null,col,w);
 const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy)||1;
 const nx=-dy/len*2.4, ny=dx/len*2.4;
 p(`M${(a[0]+nx).toFixed(1)} ${(a[1]+ny).toFixed(1)}L${(b[0]+nx).toFixed(1)} ${(b[1]+ny).toFixed(1)}`,null,hiCol,Math.max(2,w*0.26));
}

function drawFluffyCuff(k,x,y){
 const {oval:o}=k;
 for(const [dx,dy,rx,ry] of [[-7,-2,6.5,5.5],[0,-4,7,5.8],[7,-2,6.5,5.5],[-4,3,6.5,5],[4,3,6.5,5]]){
  o(x+dx,y+dy,rx,ry,fur,ink,2.1);
 }
 o(x,y,8.5,5,fur);
}

exports.body=(k,s)=>{
 const {oval:o,path:p,box,at,end,sky,contactShadow,rim}=k, q=getPose(s);
 contactShadow(0,2,66,11,0.52);

 // Sturdy boots & winter trousers
 for(let i=0;i<2;i++){
  const f=q.feet[i], kn=q.knees[i], hp=[q.hip[0]+(i?15:-15),q.hip[1]];
  sleeveSegment(k,hp,kn,20,'#5d232d','#863643');
  sleeveSegment(k,kn,[f[0],f[1]-10],17,boot,'#424962');
  at(f[0],f[1]);
  p('M-14 -17H11L20 -8Q22 1 11 1H-14Q-18 1 -14 -17Z',sky(-17,1,'#3a4056',boot),ink,2.6);
  p('M-14 -3H18',null,'#636c86',2.6);
  p('M-14 -1H18',null,'#141724',2);
  o(7,-9,5.5,2.6,'rgba(255,234,205,0.22)');
  end();
 }

 // Rounded Santa coat torso, shaded neck, folds, belt & scalloped fur hem
 at(q.chest[0],q.chest[1],1,q.lean);
 // Solid connected shaded neck + chin cast shadow
 p('M-15 -30H15V-4H-15Z',sky(-30,-4,skinSh,skin),ink,2.4);
 p('M-14 -26Q0 -18 14 -26V-18Q0 -12 -14 -18Z','rgba(78,34,36,0.34)');
 // Coat main silhouette with warm top to wine bottom gradient
 p('M-34 -8Q-47 22 -42 56Q0 68 42 56Q47 22 34 -8Q0 -2 -34 -8Z',sky(-10,64,coat,coatMid,coatDark),ink,2.9);
 // Vertical plush fur placket + soft coat fold creases
 p('M-7 -4H7V56H-7Z',sky(-4,56,fur,furShade),ink,2.0);
 p('M-24 6Q-28 24 -22 44',null,'rgba(56,12,20,0.36)',2.2);
 p('M24 6Q28 24 22 44',null,'rgba(56,12,20,0.36)',2.2);
 // Fluffy scalloped white coat hem (multi-tuft, shaded underside)
 p('M-43 49Q-33 43 -23 50Q-12 44 0 51Q12 44 23 50Q33 43 43 49Q46 61 36 63Q24 68 12 64Q0 70 -12 64Q-24 68 -36 63Q-46 61 -43 49Z',sky(44,70,fur,furShade),ink,2.5);
 // Leather belt + drop shadow + beveled brass buckle
 p('M-40 28Q0 36 40 28V39Q0 47 -40 39Z','rgba(22,10,18,0.4)');
 p('M-40 23Q0 31 40 23V35Q0 43 -40 35Z',sky(23,43,'#383d52','#1e2130'),ink,2.4);
 p('M-11 21H11V39H-11Z',sky(21,39,'#ffe08e',gold,'#b67b2e'),ink,2.2);
 box(-5,26,10,8,'#252938',ink,1.6);
 p('M-9 23H9',null,'rgba(255,248,220,0.65)',1.8);
 rim('M-34 -5Q-42 18 -40 44','rgba(255,214,158,0.38)',2.4);
 end();

 // Articulated sleeves + multi-tuft fluffy cuffs + warm hands
 for(let i=0;i<2;i++){
  const sh=q.shoulders[i], el=q.elbows[i], ha=q.hands[i];
  sleeveSegment(k,sh,el,17,coat,'#e65b5b');
  sleeveSegment(k,el,ha,15,coatMid,'#d94e50');
  const cuff=[el[0]*0.32+ha[0]*0.68, el[1]*0.32+ha[1]*0.68];
  drawFluffyCuff(k,cuff[0],cuff[1]);
  o(ha[0],ha[1],10.5,9.2,sky(ha[1]-9,ha[1]+9,skinHi,skin),ink,2.4);
  o(ha[0]+(i?-6:6),ha[1]-3,4,3.5,skin,ink,1.8);
 }
};

exports.head=(k,s)=>{
 const {oval:o,path:p,at,end,sky,ear}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*0.35);
 const side=s.view==='side'||s.view==='threeQuarter'?1:0;

 // Back hair / silver temple curls
 p('M-63 -6Q-68 -56 0 -62Q68 -56 63 -6Q62 36 0 46Q-62 36 -63 -6Z',sky(-60,46,beardMid,beardSh),ink,2.9);

 if(!s.rear){
  // Blended open C-curve ears (never detached circles!)
  if(s.view==='front'||s.view==='threeQuarter')ear(-52,5,-1,skin,ink,'#b3684e');
  if(s.view==='front')ear(52,5,1,skin,ink,'#b3684e');

  // Warm shaded face oval
  p('M-54 -8Q-55 -56 0 -56Q55 -56 54 -8Q54 44 0 50Q-54 44 -54 -8Z',sky(-52,50,skinHi,skin,skinSh),ink,2.9);

  // Soft cast shadow under hat brim across forehead
  p('M-53 -24Q0 -36 53 -24L51 -11Q0 -23 -51 -11Z','rgba(78,32,38,0.24)');

  // Sculpted multi-tuft fluffy white beard with cool shadow underside & hair lock lines
  const bx=side*7;
  p(`M${-53+bx} 11Q${-60+bx} 34 ${-45+bx} 50Q${-34+bx} 66 ${-16+bx} 62Q${bx} 74 ${16+bx} 62Q${34+bx} 66 ${45+bx} 50Q${60+bx} 34 ${53+bx} 11Q${34+bx} 24 ${bx} 22Q${-34+bx} 24 ${-53+bx} 11Z`,sky(10,74,beardHi,beardMid,beardSh),ink,2.8);
  // Subtle inner beard lock curves
  p(`M${-34+bx} 34Q${-28+bx} 50 ${-16+bx} 54M${34+bx} 34Q${28+bx} 50 ${16+bx} 54M${-10+bx} 46Q${bx} 60 ${10+bx} 46`,null,'rgba(146,158,180,0.52)',2.1);
 }

 // Slouchy Santa hat with fabric fold shading
 p('M-60 -26Q-42 -96 14 -92Q56 -88 66 -46Q68 -30 56 -24Z',sky(-94,-24,'#e04a4f',coat,coatDark),ink,3);
 p('M-24 -76Q6 -72 34 -50',null,'rgba(92,18,28,0.42)',2.6);

 // Multi-tuft fluffy scalloped hat brim
 p('M-65 -26Q-52 -42 -32 -36Q-16 -46 0 -38Q16 -46 32 -36Q52 -42 65 -26Q69 -10 54 -9Q36 -20 18 -13Q0 -22 -18 -13Q-36 -20 -54 -9Q-69 -10 -65 -26Z',sky(-44,-8,fur,furShade),ink,2.7);

 // Fluffy pom-pom with soft shading
 o(61,-64,14.5,14.5,sky(-78,-50,fur,furShade),ink,2.6);
 o(56,-69,4.5,3.5,'rgba(255,255,255,0.65)');

 // Festive holly sprig & twin berries tucked on left hat brim
 if(!s.rear){
  p('M-46 -26Q-62 -36 -58 -18Q-48 -14 -42 -22Z','#2b7a52',ink,2);
  p('M-38 -29Q-48 -45 -30 -38Q-28 -28 -36 -25Z','#359162',ink,2);
  o(-43,-24,4.2,4.2,'#d93b3b',ink,1.6);
  o(-36,-22,3.8,3.8,'#e84b44',ink,1.6);
  o(-44.3,-25.4,1.2,1.2,'#ffd2c6');
 }
 end();
};

exports.face=(k,s)=>{
 const {oval:o,path:p,at,end,blush,eye,mouth}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*0.35);
 const ox=s.view==='front'?0:s.view==='side'?15:9;
 const oy=(s.pitch||0)*7;

 // Soft radial warm cheek blush (never hard ovals)
 blush(ox-28,11+oy,15,8,'rgba(236,102,78,0.44)');
 blush(ox+28,11+oy,15,8,'rgba(236,102,78,0.44)');

 // Golden round wire spectacles + expressive eyes behind lenses
 for(const d of [-1,1]){
  const ex=ox+20*d, ey=-3+oy;
  o(ex,ey,14.5,12.5,'rgba(255,248,232,0.22)','#e0ab52',2.5);
  eye(ex,ey,{mood:s.mood,blink:s.blink,gaze:s.gaze||0,lookY:s.lookY||0,ink,size:0.96});
  // Subtle diagonal lens glint
  p(`M${ex-9} ${ey-5}L${ex-4} ${ey-9}`,null,'rgba(255,255,255,0.58)',2.1);
  // Bushy white arched eyebrows
  const bTilt=s.mood==='shock'?-4:s.mood==='sad'?3*d:0;
  p(`M${ex-11} ${ey-15+bTilt}Q${ex} ${ey-22+bTilt} ${ex+11} ${ey-14-bTilt}`,null,beardHi,5.2);
  p(`M${ex-11} ${ey-15+bTilt}Q${ex} ${ey-22+bTilt} ${ex+11} ${ey-14-bTilt}`,null,ink,1.7);
 }
 // Spectacles gold bridge
 p(`M${ox-5.5} ${-3+oy}Q${ox} ${-6+oy} ${ox+5.5} ${-3+oy}`,null,'#e0ab52',2.4);

 // Rosy sculpted nose with warm specular highlight
 o(ox,10+oy,8.5,6.4,'#e48d72',ink,2.1);
 o(ox-2.5,8.2+oy,2.6,1.6,'rgba(255,235,214,0.72)');

 // Expressive swirling white moustache with underside shadow
 p(`M${ox-28} ${22+oy}Q${ox-16} ${11+oy} ${ox} ${17+oy}Q${ox+16} ${11+oy} ${ox+28} ${22+oy}Q${ox+18} ${33+oy} ${ox} ${24+oy}Q${ox-18} ${33+oy} ${ox-28} ${22+oy}Z`,beardHi,ink,2.3);
 p(`M${ox-20} ${23+oy}Q${ox-10} ${27+oy} ${ox-3} ${22+oy}M${ox+3} ${22+oy}Q${ox+10} ${27+oy} ${ox+20} ${23+oy}`,null,'rgba(176,184,200,0.65)',1.8);

 // Lip-synced mouth with cavity & coral tongue
 mouth(ox,32+oy,{mood:s.mood,talking:s.talking,level:k.level||0,ink,size:1.0});
 end();
};

exports.details=(k,s)=>{
 const {path:p,at,end,rim,hairSheen}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*0.35);
 // Warm painterly sheen on hat dome & rim light on left crown
 hairSheen('M-46 -46Q-14 -82 32 -70','rgba(255,222,174,0.34)',5.2);
 rim('M-58 -24Q-56 -64 -18 -86','rgba(255,228,172,0.52)',2.8);
 if(!s.rear){
  // Subtle warm rim along beard edge & nose bridge glint
  p('M-46 28Q-38 54 -14 58',null,'rgba(255,244,218,0.44)',2.4);
  p('M-42 -26L-54 -22',null,'#5fc088',1.6);
 }
 end();
};

exports.grip=(k,s)=>{
 for(const [x,y] of s.pose.hands){
  k.oval(x,y,10.5,9.2,skin,ink,2.4);
 }
};
