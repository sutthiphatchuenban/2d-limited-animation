const ink='#1c1f2e', coat='#b85d3b', coatDark='#873d25', trim='#f6e5c5', skin='#d7936c', hair='#362733', boot='#2b2f3f';
function getPose(s){
 if(s.pose)return s.pose;
 const g=s.gesture||'rest';
 return {hip:[0,-68],chest:[0,-124],head:[0,-182],feet:[[-18,0],[18,0]],knees:[[-18,-34],[18,-34]],shoulders:[[-29,-118],[29,-118]],elbows:[[-45,-92],[45,-92]],hands:[g==='wave'?[-54,-138]:[-42,-68],g==='offer'?[54,-96]:[42,-68]],lean:0};
}
function limb(k,a,b,col,w){const d='M'+a.join(' ')+'L'+b.join(' ');k.path(d,null,ink,w+5);k.path(d,null,col,w);}
exports.body=(k,s)=>{
 const {oval:o,path:p,at,end,sky}=k, q=getPose(s);
 o(0,2,62,8,'#16152666');
 for(let i=0;i<2;i++){
  const f=q.feet[i], kn=q.knees[i], hp=[q.hip[0]+(i?15:-15),q.hip[1]];
  limb(k,hp,kn,'#35425c',19);limb(k,kn,[f[0],f[1]-9],boot,16);
  at(f[0],f[1]);p('M-12 -14H10L18 -6Q20 1 10 1H-12Z',boot,ink,2.4);p('M-11 -3H16',null,trim,2.5);end();
 }
 at(q.chest[0],q.chest[1],1,q.lean);
 k.box(-14,-28,28,26,'#b87654',ink,2.4);
 p('M-32 -8L-36 56Q0 64 36 56L32 -8Z',sky(-8,62,coat,coatDark),ink,2.8);
 p('M-12 -8V58M12 -8V58',null,trim,3);
 p('M-34 38H34',null,'#272233',5);
 end();
 for(let i=0;i<2;i++){
  const sh=q.shoulders[i], el=q.elbows[i], ha=q.hands[i];
  limb(k,sh,el,coat,15);limb(k,el,ha,coat,13);
  limb(k,[el[0]*.35+ha[0]*.65,el[1]*.35+ha[1]*.65],ha,trim,16);
  o(ha[0],ha[1],9.5,8.5,skin,ink,2.2);
 }
};
exports.head=(k,s)=>{
 const {oval:o,path:p,at,end,sky}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 o(0,-10,65,63,hair,ink,3);
 if(!s.rear){
  p('M-54 -6Q-55 -54 0 -54Q55 -54 54 -6Q55 46 0 52Q-55 46 -54 -6Z',sky(-46,48,'#b57350',skin),ink,2.8);
  if(s.view==='front'||s.view==='threeQuarter')o(-53,6,10,12,skin,ink,2.2);
  p('M-58 -14Q-64 -62 -20 -68Q4 -78 28 -66Q64 -58 58 -14Q32 -32 10 -38Q-18 -20 -58 -14Z',hair,ink,2.6);
 }
 end();
};
exports.face=(k,s)=>{
 const {oval:o,path:p,at,end}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 const ox=s.view==='front'?0:s.view==='side'?15:9, oy=(s.pitch||0)*7;
 for(const d of [-1,1]){
  at(ox+19*d,4+oy);o(0,0,4.5,s.blink?1.2:6,ink);if(!s.blink)o(1.5,-2,1.5,1.5,'#fff');
  p('M-10 -14Q0 -19 10 -13',null,hair,3.5);o(0,12,8,4,'#c95e5244');end();
 }
 at(ox,24+oy);
 if(s.talking||s.mood==='shock')o(0,0,6,7,'#6a232b',ink,2);
 else if(s.mood==='happy')p('M-10 -2Q0 11 10 -2Z','#fff0e0',ink,2);
 else p('M-8 1Q0 6 8 0',null,ink,2.2);
 end();end();
};
exports.details=(k,s)=>{
 const {path:p,at,end}=k, q=getPose(s);
 at(q.head[0],q.head[1],1,q.lean*.35);
 p('M-42 -42Q-8 -66 26 -54',null,'#d6987a44',4);
 end();
};
exports.grip=(k,s)=>{for(const [x,y] of s.pose.hands)k.oval(x,y,9.5,8.5,skin,ink,2.2);};
