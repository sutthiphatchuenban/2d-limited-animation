const ink='#24182b',tone='#ca825c',hair='#382135',trim='#f9c97d'
function pose(s){
 return s.pose??{chest:[0,-128],hip:[0,-71],feet:[[-24,0],[24,0]],knees:[[-24,-37],[24,-37]],shoulders:[[-29,-122],[29,-122]],elbows:[[-50,-96],[50,-96]],hands:[[-32,-70],[38,-70]],head:[0,-196],lean:0}
}
exports.body=(k,s)=>{
 const q=pose(s),{path,oval,at,end,sky,contactShadow}=k
 const link=(start,mid,tip,color,width)=>{
  const segment='M'+start.join(' ')+'L'+mid.join(' ')+'L'+tip.join(' ')
  path(segment,null,ink,width+4);path(segment,null,color,width)
 }
 contactShadow(0,2,79,8.5,0.46)
 q.feet.forEach(([x,y],j)=>{
  link([q.hip[0]+(j?15:-15),q.hip[1]],q.knees[j],[x,y-11],'#302742',20)
  at(x,y);oval(4,-7,17,8,'#401f34',ink,2)
  path('M-10 -2H19M-6 -10H6',null,trim,2);end()
 })
 const [x,y]=q.chest
 link([x,y+6],q.hip,[q.hip[0],q.hip[1]+4],'#932c43',55)
 at(x,y,1,q.lean)
 k.box(-13,-30,26,28,sky(-30,-2,'#9c593c',tone),ink,2.4)
 path('M-12 -25Q0 -17 12 -25V-17Q0 -12 -12 -17Z','rgba(74,26,34,0.34)')
 path('M-27 -4L-36 58Q0 68 36 58L29 -5Z',sky(-10,65,'#d45b49','#8b2940'),ink,2)
 path('M-31 42Q0 54 31 42V53Q0 65 -31 53Z','#39213c',ink,2)
 path('M-26 -4Q-9 31 27 37M22 0L-6 19',null,trim,4)
 oval(16,24,5,5,trim,ink,1);end()
 for(let j=0;j<2;j++){
  const shoulder=q.shoulders[j],wrist=q.hands[j]
  link(shoulder,q.elbows[j],wrist,tone,13)
  oval(...shoulder,13,14,'#bc3f4b',ink,2)
  at(...wrist)
  path('M-12 3Q-18 -13 -6 -15L8 -14Q18 -10 15 5L6 11H-8Z','#912338',ink,2)
  path('M-10 7H11',null,trim,3);end()
 }
}
function head(k,s){const q=pose(s);k.at(...q.head,1,.33*q.lean)}
exports.head=(k,s)=>{
 head(k,s)
 const {oval,path,sky,rim}=k
 oval(-28,-61,34,27,hair,ink,2)
 path('M-55 -58Q-34 -87 -6 -65',null,'#aa686d',3)
 oval(0,-11,72,70,sky(-75,40,'#64374d','#2c1b34'),ink,3)
 if(!s.rear){
  path('M-56 1Q-59 -61 4 -56Q69 -55 64 11Q59 51 9 59Q-58 51 -56 1',sky(-52,60,'#884135','#db9067'),ink,2)
  path('M-57 9Q-62 -77 4 -70Q66 -66 67 -1Q43 -7 24 -45Q0 -8 -57 9Z',hair,ink,2)
  path('M-50 9C-76 -7 -70 31 -48 22',tone,ink,2)
  path('M-61 11Q-57 7 -55 16',null,'#883d36',2)
 }
 rim('M-62 -16Q-60 -62 -10 -70','rgba(255,216,158,0.44)',2.4)
 k.end()
}
exports.face=(k,s)=>{
 head(k,s)
 const {path,blush,eye,mouth}=k, x=s.view==='front'?6:16
 blush(x-25,18,13,6.5,'rgba(222,86,74,0.44)')
 blush(x+25,18,13,6.5,'rgba(222,86,74,0.44)')
 for(let j of [-20,20]){
  eye(x+j,7,{mood:s.mood,blink:s.blink,gaze:s.gaze||0,lookY:s.lookY||0,ink,size:1.0})
  path(`M${x+j-9} -6Q${x+j+1} -10 ${x+j+11} -6`,null,ink,3.2)
 }
 mouth(x,28,{mood:s.pose?.type==='fight'?'sad':s.mood,talking:s.talking,level:k.level||0,ink,size:0.98})
 k.end()
}
exports.details=(k,s)=>{
 head(k,s)
 k.hairSheen('M-54 -48Q-36 -70 -1 -68','rgba(224,162,138,0.38)',4.4)
 k.path('M-50 -55L-16 -64',null,trim,5)
 if(!s.rear)k.oval(-56,21,3,3,trim,ink,1)
 k.end()
}
exports.grip=(k,s)=>{
 for(const hand of s.pose.hands){
  k.at(...hand);k.oval(0,0,11,9,'#a93146',ink,2)
  k.path('M-6 2Q0 -5 6 -2',null,trim,2);k.end()
 }
}
