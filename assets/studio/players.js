// All six rigs share a ground anchor. Actor state is per shot, costume is by ID.
const cast=JSON.parse(require('fs').readFileSync('cast.json','utf8').replace(/^\uFEFF/,''))
const ink='#282334', {sin,cos}=Math
exports.cast=cast
// Every shot and model board goes through this factory. Legacy artwork
// stays in art.js because it shares the stage's animation state.
exports.createRenderer=(brief,originals,custom)=>{
 const style=brief.visualStyle??'vent'
 if(!['vent','custom'].includes(style))throw Error('Unknown visualStyle')
 if(style==='custom'&&!(typeof brief.styleRequest==='string'&&brief.styleRequest.trim()))
  throw Error('Record the user request authorizing custom style')
 const used=new Map()
 function route(kind){
  if(Object.hasOwn(originals,kind)){
   if(!brief.study&&!brief.returningCast?.[kind]?.trim())throw Error('Original requires a returningCast request: '+kind)
   return 'original'
  }
  if(!Object.hasOwn(cast,kind))throw Error('Unregistered actor '+kind)
  if(style==='custom')return 'custom'
  if(!['braids','bob','curl','elder','cat','bot'].includes(cast[kind].rig))throw Error('Unknown rig '+kind)
  return 'vent'
 }
 function draw(kit,a,talking){
  const mode=route(a.kind)
  if(mode==='original')originals[a.kind](kit,a,talking)
  else if(mode==='custom')custom.character(kit,a,talking)
  else drawVent(kit,a,talking)
  used.set(a.kind,mode)
 }
 return {route,draw,report:()=>Object.fromEntries(used)}
}
// Compatibility helper for older custom styles delegating to the native rig.
exports.draw=drawVent
function drawVent(kit,a,speaking){
 const {c,glow,at,end,path:p,oval:o,sky,box,t,local,u,level}=kit
 const id=cast[a.kind],{rig,coat,trim,skin,hair}=id
 // Artist-authored control points, shared stroke grammar and facial rig.
 function contour(v,w,y,sign){
  const points=v.map((h,i)=>[(i-2)*w/2,y+sign*h])
  let path='M'+points[0].join(' ')
  for(let i=1;i<5;i++){
   const [x,a]=points[i-1],[X,b]=points[i],mid=(x+X)/2
   path+='C'+[mid,a,mid,b,X,b].join(' ')
  }
  return path
 }
 function panel(x,y,w){
  if(!id.panel)return
  at(x,y)
  const edge=contour(id.panel,w,0,.75)
  p(edge+'L'+w+' -6L-'+w+' -6Z',trim,ink,1.7)
  at(0,-4);p(edge,null,'#fff5c690',1.4);end()
  o(0,-1,3,3,coat,ink,1.2);end()
 }
 const mood=a.mood||'calm', surprise=mood==='shock', sad=mood==='sad', angry=mood==='angry', happy=mood==='joy'||mood==='happy'
 const view=a.view||'front', side=view==='side', quarter=side||view==='threeQuarter'
 const rear=view==='rear'||view==='rearThreeQuarter', pitch=a.pitch||0
 const phase=a.kind.charCodeAt(Math.min(1,a.kind.length-1))*.49, blink=(t+phase)%3.7<.115||a.sleep
 const gaze=a.look??1, breath=sin(t*2.8+phase), step=a.walk?sin(local*9):0
 const hand=a.gesture||'rest', reach=Math.min(1,u*4), bob=breath*1.4-4*Math.abs(step)
 function rod(x,y,X,Y,w,f){c.lineCap='round';let d='M'+x+' '+y+'L'+X+' '+Y;p(d,null,ink,w+4);p(d,null,f,w)}
 function face(width,cy){
  for(let d of [-1,1]){
   // Preserve both eyes and the rounded Vent cheek even in lateral blocking.
   at(d*width,cy);c.scale(d*(quarter&&d===1?.72:1),1)
   if(blink||happy)p('M-8 0q8 '+(happy?-11:8)+' 16 0',null,ink,3)
   else{
    if(surprise)o(0,0,14,18,'#fff7e7',ink)
    o(d*gaze*3,4*(a.lookY||0),3.4,5,ink);o(d*gaze*3+1,-2+4*(a.lookY||0),1,1,'#fff')
   }
   at(0,rig==='braids'?7:3);p('M-10 '+(sad?-26:angry?-12:-19)+' Q0 -24 11 '+(sad?-15:-22),null,ink,2.8);end()
   glow(4,17,18,'#ef654870')
   end()
  }
  at(0,cy+24)
  if(surprise&&!speaking)o(0,2,5,7,ink)
  else if(speaking){o(0,1,5+4*level,4+7*level,ink);o(0,3,3+3*level,2,'#f19a96')}
  else if(happy)p('M-9 -2Q0 11 9 -2Z','#fff8df',ink,2)
  else p('M-8 0q8 '+(sad||angry?-6:6)+' 16 0',null,ink,2)
  end()
 }
 if(!a.airborne && rig!=="bot")o(0,0,rig==='cat'?79:60,8,'#1d163b40')
 if(rig==='cat'){
  at(0,bob*.45)
  p('M-21 -29Q-94 -22 -75 -90T'+(-92+12*breath)+' -140',null,ink,18)
  p('M-21 -29Q-94 -22 -75 -90T'+(-92+12*breath)+' -140',null,coat,13)
  o(-9,-37,46,35,coat,ink,2.5);o(7,-31,24,26,trim)
  for(let d of [-1,1])o(d*21+6,-9+step*d*4,16,9,trim,ink,2)
  panel(-7,-46,25)
  at(5,-94,1,breath*.05)
  p('M-48 -5L-49 -62L-15 -35Q0 -39 18 -34L49 -62L48 -5Q64 42 0 44Q-67 44 -48 -5Z',coat,ink,3)
  for(let d of [-1,1]){at(0,0);c.scale(d,1);p('M29 -31L44 -49L42 -18Z','#bf6053',null);o(12,20,20,14,trim);for(let j=0;j<3;j++)p('M31 '+(13+j*4)+'l33 '+(j*7-6),null,ink,1.2);end()}
  for(let j=-1;j<=1;j++)p('M'+(j*12-4)+' -34l4 16 5 -16','#9a4730',null)
  if(id.profile)p(contour(id.profile,35,-32,-1)+'L23 -16Q0 -10 -23 -16Z',trim,ink,2)
  face(22,1);if(a.item && kit.grip){at(12,25,.91);kit.grip(kit,a);end()}p('M-6 14H6L0 20Z',ink,null);end();end();return
 }
 if(rig==='bot'){
  at(0,-96+8*breath)
  o(0,30,46,44,coat,ink,3);o(0,43,22,17,trim);o(0,43,12,10,ink)
  for(let d of [-1,1]){
   const wave=hand==='wave'&&d>0, x=wave?94+6*sin(t*9):65*d,y=wave?-18:49
   p('M'+(d*38)+' 24Q'+(d*89)+' 48 '+x+' '+y,null,ink,6)
   o(x,y,9,10,coat,ink,2)
  }
  rod(0,-86,11,-111,4,ink);o(11,-113,8,8,trim,ink)
  p('M-69 -38Q-69 -90 0 -90Q69 -90 69 -38V-7Q69 16 0 16Q-69 16 -69 -7Z',sky(-90,104,'#f6f5dc',coat),ink,3)
  panel(0,33,29)
  if(id.profile)p(contour(id.profile,50,-77,-1)+'L38 -66H-38Z',trim,ink,2)
  o(0,-34,57,38,ink)
  for(let d of [-1,1])o(22*d+gaze*4,-37+4*(a.lookY||0),surprise?11:6,blink?1:12,happy?trim:'#8afae1')
  for(let i=-3;i<=3;i++)o(i*4,-15,1.3,speaking?1+level*(5+4*cos(i)):1.3,trim)
  end();return
 }
 const child=rig==='braids',elder=rig==='elder',curl=rig==='curl'
 const ht=child?174:elder?201:curl?195:196,wide=side?39:quarter?41:child?46:elder?52:curl?49:45
 for(let d of [-1,1]){
  at(20*d,-34,1,step*d*.56)
  box(-7,0,14,31,child?'#eab285':'#292639',ink,1.8)
  if(child){
   box(-7,18,14,11,'#ffedcf',ink,1.5)
   box(-6,20,12,2,trim)
  }
  o(3,30,14,6,ink);p('M3 27q4 -2 8 1',null,'#eab99980',1.3);end()
 }
 at(0,bob)
 let shoulder=-ht+72
 if(curl&&!id.costume)o(-43,shoulder+31,23,39,'#975330',ink,3)
 if(child||elder){
  p('M-35 -66L-47 -24Q0 -19 47 -24L35 -66Z',child?'#5e3440':'#2b3145',ink,2)
  for(let y of [-34,-30])box(-41,y,82,1.6,trim)
 }else box(-42,-54,84,30,'#292539')
 p('M-'+wide+' -45 Q-'+wide+' '+(-ht+29)+' 0 '+(-ht+29)+' Q'+wide+' '+(-ht+29)+' '+wide+' -45 Q0 -36 -'+wide+' -45Z',sky(shoulder-23,-38,coat,coat,'#462638'),ink,3)
 p('M-'+(wide-4)+' -56q0 -27 7 -42',null,'#ffd99caa',2)
 p('M-39 -51Q-3 -44 39 -51',null,'#fbd79685',1.4)
 if(child){
  for(let d of [-1,1]){
   at(23*d,-77,.72);c.scale(d,1)
   p('M-10 9Q-11 1 0 -10Q11 1 10 9L0 5Z',trim,ink,1.6)
   o(0,3,3,4,coat);end()
  }
 }
 if(elder&&!id.costume)for(let y of [-94,-80,-66])for(let x=-30;x<=30;x+=15)o(x,y,2.3,3.6,'#e6cc9666')
 if(curl&&!id.costume){p('M-32 -132L32 -44',null,'#45273c',8);o(26,-59,21,15,'#75423c',ink,2)}
 else {p('M-23 '+(shoulder-10)+'l22 23 24 -23',trim,ink,2);for(let i=0;i<2;i++)o(0,shoulder+21+i*12,2,2,trim)}
 if(id.costume){
  // Keep the Vent head/body proportions while changing the character's profession.
  for(const d of [-1,1]){
   p('M'+(d*27)+' '+(shoulder-4)+'l'+(-d*13)+' 30L0 '+(shoulder+12),trim,ink,1.8)
   box(d>0?wide-26:-wide+2,shoulder+8,24,7,trim,ink,1.5)
  }
  for(let j=0;j<3;j++)box(-28,shoulder+34+j*4,15,2,trim)
  box(15,shoulder+34,15,12,coat,ink,1.2)
  if(id.costume==='pilot'){
   for(const d of [-1,1])p('M'+(d*24)+' '+(shoulder+9)+'L'+(d*32)+' -45',null,trim,7)
   box(-11,shoulder+43,22,19,'#263345',ink,1.8)
   box(-7,shoulder+47,14,4,'#f5c56a')
  }
 }
 if(id.panel&&!rear){
  at(0,shoulder-1)
  const w=wide-10
  const seam=contour(id.panel,w,10,.78)
  p(seam+'L'+(w-5)+' -7Q0 12 '+(-w+5)+' -7Z',trim,ink,1.7)
  at(0,-4);p(seam,null,'#ffffff88',1.4);end()
  p('M-28 -7L0 15L28 -7Q0 -15 -28 -7Z',coat,ink,1.6)
  o(0,18,3,3,trim,ink,1.4);end()
 }
 for(let d of [-1,1]){
  const active=d===1&&hand!=='rest'||hand==='shrug'
  let x=d*(wide-5)-step*d*13,y=-55
  if(active){
   const pose={wave:[wide+72,shoulder-26+7*sin(t*9)],point:[wide+55,a.down?-35:shoulder+5],shrug:[wide+41,shoulder-3],offer:[wide+46,shoulder+23],chest:[5,shoulder+24]}[hand]
   const r=a.held?1:kit.ease(reach)
   x+=(d*pose[0]-x)*r;y+=(pose[1]-y)*r
  }
  c.lineCap='round'
  p('M'+(d*(wide-10))+' '+shoulder+' Q'+(d*(wide+13+(active?13:0)))+' '+(shoulder+35)+' '+x+' '+y,null,ink,5)
  if(active&&hand==='offer'&&a.item==='letter'){
   at(x,y,1,-.14);letter(kit,0,-12,.73);o(-3,1,7,5,skin,ink,1.6);end()
  }else if(active&&hand==='point'){
   at(x,y,1,a.down?.95:0);p('M-6 2Q-7 -8 2 -6L15 -6Q20 -3 14 -1L7 0Q6 9 -6 2Z',skin,ink,1.8);end()
  }else o(x,y,6,6,skin,ink,2)
 }
 if(rear){
  p('M-'+wide+' -45Q-'+wide+' '+(-ht+29)+' 0 '+(-ht+29)+'Q'+wide+' '+(-ht+29)+' '+wide+' -45Q0 -36 -'+wide+' -45Z',sky(shoulder-23,-38,coat,coat,'#462638'),ink,3)
  p('M-29 '+shoulder+'q29 16 58 0',null,trim,3)
  p('M0 '+(shoulder+10)+'V-48',null,'#22192c48',1.5)
  if(curl&&!id.costume)p('M32 -132L-32 -44',null,'#45273c',8)
  if(elder&&!id.costume)for(let y of [-94,-80,-66])for(let x=-30;x<=30;x+=15)o(x,y,2.3,3.6,'#e6cc9666')
  if(id.costume)for(const d of [-1,1]){
   box(d>0?wide-26:-wide+2,shoulder+8,24,7,trim,ink,1.5)
   if(id.costume==='pilot')p('M'+d*24+' '+(shoulder+9)+'L'+d*32+' -45',null,trim,7)
  }
 }
 at(0,-ht,child?1.19:1.16,(sad?.09:angry?-.09:0)+.026*breath+(a.tilt||0))
 if(id.profile&&id.back==='bun'){
  o(-36,-56,31,27,sky(-84,-33,hair,'#251b31'),ink,2.5)
  p('M-61 -55Q-37 -86 -15 -55M-56 -48Q-32 -74 -13 -47',null,'#ffdaa34a',2)
  p('M-48 -37Q-32 -60 -12 -51',null,trim,5)
 }else if(id.profile&&id.back==='flow'){
  p('M-56 -3Q-48 -77 6 -68Q71 -65 65 5Q65 60 82 68Q60 80 34 65L27 75Q6 57 -29 73Q-48 73 -68 64Q-52 46 -56 -3Z',sky(-45,79,hair,'#23192c'),ink,3)
  for(const d of [-1,1])p('M'+d*55+' 11q0 41 '+d*4+' 48',null,'#ffcfac40',2)
 }else if(!id.profile&&rig==='bob')p('M-70 54Q-86 -79 0 -76Q80 -79 71 51Q33 67 -70 54',hair,ink,3)
 if((id.profile?id.back==='plaits':child))for(let d of [-1,1]){
  for(let j=0;j<4;j++){let x=d*(52+j*2+sin(t*3-j*.4)*j),y=8+j*13;o(x,y,12-j,12,hair,ink,1.6);p('M'+(x-7)+' '+(y-5)+'q5 6 13 5',null,'#d68d783d',1.5)}
  o(60*d,42,11,4,trim,ink)
 }
 // Open cheek seam. Anchor jewellery to the lobe before drawing the headset.
 function ear(x,y,d,stud=false){
  at(x,y);c.scale(d,1)
  p('M-5 -6C0 -13 10 -10 10 -2C10 6 5 12 0 11Q-4 10 -5 6',skin,ink,1.65)
  p('M-1 -2C2 -7 7 -4 6 0Q3 -2 2 4',null,'#a05b49',1.3)
  if(stud)o(1,9,2.8,2.8,trim,ink,1)
  end()
 }
 // Eyes, glasses, mouth and microphone share a head-local coordinate system.
 const fx=quarter?(elder?14:20):elder?0:12, fy=pitch*8
 const eyeGap=quarter?18:elder?23:20, eyeY=elder?6:5
 function headset(){
  if(!id.headset)return
  p('M-57 6Q-67 -77 0 -76Q64 -76 59 6',null,ink,5)
  p('M-50 -37Q-32 -75 5 -73',null,'#8394a8',1.8)
  for(const x of rear?[-56,56]:[-53]){
   o(x,7,11,17,'#344153',ink,2)
   o(x,7,6,11,'#202e41',ink,1)
   if(!rear){
    const mx=fx+Math.sign(x)*20,my=fy+eyeY+31
    p('M'+x+' 18Q'+(x*.8)+' 40 '+mx+' '+my,null,ink,3)
    o(mx,my,5,3,trim,ink,1)
   }
  }
 }
 if(rear){
  const turn=view==='rearThreeQuarter'
  if(turn)o(43,9,22,35,skin,ink,2)
  o(-3,turn?-9:-6,62,65,sky(-73,125,hair,hair,'#1c1929'),ink,2.6)
  for(let j=-2;j<=2;j++)p('M'+(j*8)+' -59Q'+(j*34)+' -31 '+(j*21)+' 31',null,'#ffe5ba31',2)
  p('M-47 -34Q-27 -69 12 -62',null,'#ffedbd66',3)
  if(id.profile){
   const ridge=contour(id.profile.slice().reverse().map((v,i)=>v-[17,3,0,3,17][i]),48,-62,-1)
   p(ridge+'Q62 -41 58 -15Q0 -40 -58 -15Q-62 -41 -48 '+(-45-id.profile[4]),hair,null)
   p(ridge,null,ink,2)
  }else if(curl){
   for(let j=0;j<=12;j++){
    let r=j*.23+.2
    o(55*cos(r),-47*sin(r)-13,15+2*sin(j),17,sky(-70,3,'#684348',hair))
    o(56*cos(r),-48*sin(r)-19,9,6,'#e0b48720')
   }
  }else if(elder){
   p('M-54 -20Q-47 -72 0 -71Q45 -71 55 -19Q10 -50 -54 -20',sky(-66,70,'#f8dfbd',hair),ink,1.4)
  }
  if(turn)ear(53,8,1,!child&&!elder&&!curl&&!id.profile&&!id.headset)
  headset()
  end();end();return
 }
 const chin={taper:'Q55 43 9 58Q-35 48 -52 22',broad:'Q70 58 9 54Q-53 58 -52 22'}[id.jaw]||'Q69 55 9 55Q-47 57 -52 22'
 p('M-52 4Q-53 -56 6 -56Q57 -56 60 7'+chin,sky(-46,51,'#944f47',skin),ink,2.5)
 p('M49 -23Q59 -7 58 12',null,'#ffe5b4',1.6)
 p('M-51 7Q-38 -13 -32 -11Q12 -6 24 -28L52 -5L31 -45L-53 -29Z','#50243e30',null)
 if(id.profile){
  const part={left:-28,center:0,right:28}[id.part]
  const top=contour(id.profile.map((v,i)=>v-[17,3,0,3,17][i]),48,-62,-1)
  p(top+'Q66 -45 58 0Q46 -22 '+part+' -40Q'+(part-8)+' -21 -43 -17L-57 1Q-64 -38 -48 '+(-45-id.profile[0])+'Z',sky(-83,0,'#80584e',hair),ink,2.6)
  for(const d of [-1,1])for(let j=0;j<3;j++){
   const x=part+d*3,y=-49-j*5
   p('M'+x+' '+y+'Q'+(x+d*13)+' '+(y+6)+' '+d*(43+j*4)+' '+(-30-j*6),null,j===1?'#ffebc449':'#22192e47',1.6)
  }
 }else if(curl){
  for(let j=0;j<=12;j++){let r=j*.23+.2;o(55*cos(r),-47*sin(r)-13,15+2*sin(j),17,sky(-70,3,"#684348",hair));o(56*cos(r),-48*sin(r)-19,9,6,'#e0b48720')}
 }else if(elder){
  p('M-58 4Q-74 -62 -3 -65Q68 -62 57 3L44 -8Q32 -51 0 -43Q-34 -49 -43 -9Z',sky(-66,70,'#f8dfbd',hair),ink,2)
 }else{
  p(child?'M-60 2Q-70 -68 0 -68Q69 -68 59 1L43 -20L20 -15L15 -33L7 -16L-32 -18L-42 -28Z':'M-61 11Q-76 -73 4 -70Q70 -74 59 8Q42 -4 27 -42Q6 -14 -37 -15Z',sky(-68,12,'#845647',hair),ink,2)
  for(let j=0;j<4;j++)p('M'+(27-2*j)+' '+(-54-j)+'Q-11 '+(-19-4*j)+' -49 '+(-12-4*j)+'Q-6 '+(-23-4*j)+' '+(27-2*j)+' '+(-54-j),'#ffcf9b39',null)
  if(!child&&!id.headset)rod(-49,-19,-31,-27,4,trim)
 }
 if(!id.profile)p("M-54 -29Q-40 -65 3 -66",null,"#ffe7ba78",2)
 ear(-51,7,-1,!child&&!elder&&!curl&&!id.profile&&!id.headset)
 if(!quarter)ear(59,7,1)
 at(fx,fy)
 face(eyeGap,eyeY)
 if(id.glasses??elder){
  for(const d of [-1,1]){
   const x=d*eyeGap,rx=eyeGap-2
   o(x,eyeY,rx,16,'#fdf2d820',ink,1.8)
   p('M'+(x-rx*.6)+' '+(eyeY-7)+'l6 -4',null,'#fffdf697',1.6)
   if(!quarter||d<0)p('M'+(x+d*rx)+' '+eyeY+'L'+((d<0?-48:56)-fx)+' '+(4-fy),null,ink,1.6)
  }
  box(-3,eyeY-1,6,2,ink)
 }
 if(id.moustache??elder){
  at(0,eyeY+15,quarter?.81:.92)
  p('M0 -3Q-18 -8 -29 9L-4 3L0 1L4 3L29 9Q18 -8 0 -3',hair,ink,1.3)
  end()
 }
 end()
 headset()
 if(child)for(let d of [-1,1])for(let j=0;j<3;j++)o(fx+d*(eyeGap-3+j*5),fy+18+j%2*3,1.4,1.4,'#974c3c')
 end();end()
}

function letter({at,end,path:p,oval:o},x,y,z){
 at(x,y,z)
 p('M-29 -18H29V18H-29Z','#ffe9bf',ink,1.8)
 p('M-28 17L0 -5L28 17',null,'#cc8d6c',1)
 p('M-29 -18L0 5L29 -18','#fff1d0','#a96b51',1.4)
 o(0,4,4,4,'#bb4644');end()
}
// Wrist, paper and thumb share one local transform throughout the shot.
exports.give=kit=>{
 const {W,H,at,end,sky,path:p,box,ease,u,shot}=kit
 const {coat,skin,trim}=cast[shot.giver]
 const r=ease((u-.1)/.56)
 at(W*(.28+.22*r),H*(.59-.062*r),W/435,-.16)
 p('M-320 -27H-39V27H-320Z',sky(-27,27,coat,'#893849'),ink,3)
 box(-56,-26,10,52,trim)
 p('M-39 -14Q-18 -29 3 -21Q31 -15 38 -21Q48 -5 30 6Q8 24 -39 15Z',skin,ink,2.4)
 letter(kit,19,-36,1.64)
 p('M-36 -13Q-24 -23 -4 -20Q10 -22 7 -13Q5 -7 -10 -7L-25 -6',skin,ink,2)
 p('M-25 -6Q-28 -6 -30 -5',null,'#a4554c',1.5)
 end()
}
