const ink='#1b1f2c', coat='#2e5e7a', coatDark='#1c3e55', trim='#f4c266', skin='#e8a87e', hair='#272034', boot='#252736';
function getPose(s){
 if(s.pose)return s.pose;
 const g=s.gesture||'rest';
 return {hip:[0,-68],chest:[0,-124],head:[0,-182],feet:[[-17,0],[17,0]],knees:[[-17,-34],[17,-34]],shoulders:[[-29,-118],[29,-118]],elbows:[[-45,-92],[45,-92]],hands:[g==='wave'?[-56,-142]:[-42,-68],g==='point'?[58,-108]:[42,-68]],lean:0};
}
function limb(k,a,b,col,w){const d='M'+a.join(' ')+'L'+b.join(' ');k.path(d,null,ink,w+5);k.path(d,null,col,w);}
exports.body=(k,s)=>{
 const {oval:o,path:p,at,end,sky}=k, q=getPose(s);
 o(0,2,60,8,'#14152666');
 for(let i=0;i<2;i++){
  const f=q.feet[i], kn=q.knees[i], hp=[q.hip[0]+(i?14:-14),q.hip[1]];
  limb(k,hp,kn,'#2e3952',19);limb(k,kn,[f[0],f[1]-9],boot,16);
  at(f[0],f[1]);p('M-12 -14H10L18 -6Q20 1 10 1H-12Z',boot,ink,2.4);p('M-10 -3H15',null,trim,2.4);end();
 }
 at(q.chest[0],q.chest[1],1,q.lean);
 k.box(-14,-28,28,26,'#c98764',ink,2.4);
 p('M-32 -8L-38 58Q0 66 38 58L32 -8Z',sky(-8,64,coat,coatDark),ink,2.8);
 p('M-34 2Q0 16 34 2L30 14Q0 26 -30 14Z','#d45349',ink,2.2);
 p('M0 18V58',null,trim,3);
 end();
 for(let i=0;i<2;i++){
  const sh=q.shoulders[i], el=q.elbows[i], ha=q.hands[i];
  limb(k,sh,el,coat,15);limb(k,el,ha,coat,13);
  limb(k,[el[0]*.34+ha[0]*.66,el[1]*.34+ha[1]*.66],ha,trim,16);
  o(ha[0],ha[1],9.5,8.5,skin,ink,2.2);
 }
};
exports.head=(k,s)=>{
 const {oval:o,path:p,at,end,sky}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 o(0,-10,64,62,hair,ink,3);
 if(!s.rear){
  p('M-54 -6Q-55 -54 0 -54Q55 -54 54 -6Q55 46 0 52Q-54 46 -53 -6Z',sky(-46,48,'#cf8864',skin),ink,2.8);
  if(s.view==='front'||s.view==='threeQuarter')o(-53,6,10,12,skin,ink,2.2);
  p('M-56 -12Q-58 -68 2 -68Q58 -66 56 -12L42 -28L18 -14L-4 -36L-28 -14Z',hair,ink,2.6);
 }
 end();
};
exports.face=(k,s)=>{
 const {oval:o,path:p,at,end}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 const ox=s.view==='front'?0:s.view==='side'?15:9, oy=(s.pitch||0)*7;
 for(const d of [-1,1]){
  at(ox+19*d,4+oy);o(0,0,4.5,s.blink?1.2:6,ink);if(!s.blink)o(1.5,-2,1.5,1.5,'#fff');
  p('M-9 -14Q0 -18 9 -14',null,hair,3);o(0,12,8,4,'#dc6b6048');end();
 }
 at(ox,24+oy);
 if(s.talking||s.mood==='shock')o(0,0,6,7,'#6a232b',ink,2);
 else if(s.mood==='happy')p('M-10 -2Q0 11 10 -2Z','#fff0e0',ink,2);
 else p('M-8 0Q0 6 8 0',null,ink,2.2);
 end();end();
};
exports.details=(k,s)=>{
 const {path:p,at,end}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 p('M-40 -42Q-6 -64 26 -54',null,'#ffe0a344',4);
 end();
};
exports.grip=(k,s)=>{for(const [x,y] of s.pose.hands)k.oval(x,y,9.5,8.5,skin,ink,2.2);};
