const line='#231b32',gold='#ffdc96',skin='#edaa79'
function bodyPose(s){
 return s.pose||{hip:[0,-71],chest:[0,-128],head:[0,-196],feet:[[-19,0],[19,0]],knees:[[-12,-37],[24,-36]],shoulders:[[-29,-122],[29,-122]],elbows:[[-46,-95],[46,-95]],hands:[[-44,-65],[44,-65]],lean:0}
}
function bone(k,a,b,c,w){
 const path='M'+a.join(' ')+'L'+b.join(' ')
 k.path(path,null,line,w+4);k.path(path,null,c,w)
}
exports.body=(k,s)=>{
 const {oval:o,path:p,at,end,sky}=k,q=bodyPose(s)
 o(0,1,78,9,'#27162c66')
 for(let i=0;i<2;i++){
  const f=q.feet[i],n=q.knees[i],h=[q.hip[0]+(i?16:-16),q.hip[1]]
  bone(k,h,n,'#25304a',22);bone(k,n,[f[0],f[1]-8],'#202035',14)
  at(...f);p('M-10 -16H8L19 -8Q25 0 11 0H-11Z','#e9e3b9',line,2);p('M-10 -4H16',null,'#a84637',3);end()
 }
 bone(k,q.hip,q.chest,'#196065',60)
 at(...q.chest,1,q.lean)
 p('M-27 -7L-40 36Q-34 55 0 57Q31 55 37 46L27 -9Z',sky(-12,57,'#419b8c','#134055'),line,2)
 p('M-25 0Q0 38 25 0M-32 47H33',null,gold,5)
 p('M-19 22L16 36M-23 30L2 40',null,'#70c8ad87',2)
 end()
 for(let i=0;i<2;i++){
  bone(k,q.shoulders[i],q.elbows[i],skin,13)
  bone(k,q.elbows[i],q.hands[i],skin,12)
  const hand=q.hands[i]
  bone(k,q.elbows[i].map((x,j)=>x*.37+hand[j]*.63),hand,'#ffefcf',15)
  o(...hand,10,10,skin,line,2)
 }
}
exports.head=({at,end,path:p,oval:o,sky},s)=>{
 const q=bodyPose(s)
 at(...q.head,1,q.lean*.36)
 o(-3,-9,72,73,'#251d36',line,3)
 if(!s.rear){
  p('M-61 -8Q-60 -63 5 -60Q65 -64 69 0Q76 59 5 60Q-61 60 -61 -8',sky(-50,54,'#a35342',skin),line,3)
  p('M-50 7C-73 -14 -78 27 -53 23',skin,line,2)
  p('M-63 10Q-61 4 -56 14',null,'#aa5243',2)
 }
 p('M-67 0Q-84 -41 -51 -64L-57 -77Q-46 -75 -26 -72L-17 -91L3 -78Q66 -91 71 -18L58 -4L44 -36L18 -17L19 -35L-24 -11L-23 -28L-50 3Z',sky(-87,-5,'#654050','#241931'),line,3)
 p('M-50 -49Q-17 -81 18 -66M-22 -50Q0 -66 32 -59',null,'#ffbe8244',4)
 end()
}
exports.face=({at,end,oval:o,path:p},s)=>{
 const q=bodyPose(s)
 at(...q.head,1,q.lean*.36)
 const offset=s.view==='front'?5:19
 for(const d of [-1,1]){
  at(offset+21*d,3);o(3,2,4,s.blink?1:6,line);o(4,0,1,1,'white')
  p('M-10 -14l19 '+(-6*d),null,line,3);o(0,16,10,4,'#c159483f');end()
 }
 at(offset,26)
 if(s.talking||s.pose?.type==='fight'||s.mood==='shock')o(0,0,6,6,line)
 else if(s.mood==='happy')p('M-12 -3Q0 15 12 -3Z','#ffe8ce',line,2)
 else if(s.mood==='sad'||s.pose?.type==='lift')p('M-9 1Q0 -6 9 1',null,line,2)
 else p('M-8 0Q0 6 9 0',null,line,2)
 end();end()
}
exports.details=({at,end,path:p,oval:o},s)=>{
 const q=bodyPose(s)
 at(...q.head,1,q.lean*.36);p('M-65 -26Q0 -50 65 -36',null,'#b53545',8)
 p('M-59 -28Q0 -50 59 -36',null,'#ffb75d',2)
 p('M-59 -30L-98 -16L-80 -13L-102 1L-57 -22Z','#ab3844',line,2);end()
}
exports.grip=({oval:o},s)=>{for(const [x,y] of s.pose.hands)for(let j=-1;j<=1;j++)o(x,y+4*j,8,3,skin,line,1)}
