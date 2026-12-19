const ink='#231b32'
exports.sets={gymnasium:({box:b,path:p,oval:o,sky,glow,at,end})=>{
 b(0,0,960,540,sky(0,357,'#433658','#cc7461','#ffcb86'))
 o(235,207,56,56,'#ffe29b');glow(235,207,210,'#ffab5780')
 for(let i=0;i<35;i++){
  let x=i*29,h=30+Math.sin(172*i)*28
  b(x,290-h,31,h,'#755264')
  for(let j=0;j<3;j++)b(x+j*9,298-h,4,4,'#ffbf7b88')
 }
 b(0,287,960,63,sky(287,350,'#ae6c66','#4b455b'))
 for(let i=0;i<45;i++)b(i*23,290+i*17%38,32,2,'#ffda9d50')
 for(let x of [22,474,894]){
  b(x,0,34,344,'#3b2531');b(x+1,0,4,342,'#af6251')
  p('M'+(x-117)+' 34l137 110 153 -110',null,'#432839',18)
 }
 for(let i=0;i<6;i++){b(0,i*10,960,11,'#241c30');b(0,i*10+8,960,2,'#734248')}
 for(let x=0;x<960;x+=58)p('M'+x+' 60l28 26 28 -26Z',x%116?'#e7a84f':'#9d3845',ink,1)
 b(0,328,960,48,'#39233a')
 for(let x=0;x<960;x+=92){b(x,332,90,41,'#583141');b(x,333,90,3,'#955348')}
 b(0,372,960,168,sky(372,540,'#ce905b','#714554'))
 for(let x=-400;x<1400;x+=84)p('M'+x+' 372l'+(x-480)*.36+' 168',null,'#52293875',2)
 for(let y of [385,411,446,493]){b(0,y,960,2,'#542e4070');b(0,y+2,960,2,'#ffcd7a42')}
 for(let x of [50,865]){
  b(x-12,190,24,200,'#2f2035',ink,3);o(x,191,12,6,'#b55a54',ink,2)
 }
 for(let y of [218,269,319]){
  const r='M50 '+y+'Q450 '+(y+22)+' 865 '+y
  p(r,null,ink,9);p(r,null,y===269?'#ffcc88':'#a53d50',5)
  for(let x of [50,865])b(x-15,y-9,30,21,'#692943',ink,2)
 }
 at(788,103)
 p('M-28 33L0 -48L28 33',null,'#2c2036',4)
 p('M-37 36Q0 15 37 36V195Q34 218 0 218Q-37 218 -37 195Z',sky(30,218,'#a53f45','#702439','#3a2135'),ink,4)
 b(-37,48,74,16,'#412337');b(-37,188,74,15,'#442039')
 p('M-27 74V178',null,'#e9866866',5)
 p('M0 85L21 110L0 135L-21 110Z','#f6c57b',ink,2)
 p('M0 95L11 110L0 125L-11 110Z','#913448')
 end();glow(226,182,217,'#ffac5538')
}}
exports.props={crate:({box,oval,path,sky},obj)=>{
 box(-34,-30,68,60,sky(-30,30,'#ecac5c','#a75331'),ink,3)
 for(let i=-1;i<=1;i++)box(-32,i*14,64,2,'#713a2e')
 box(-36,-30,72,9,'#f9c274',ink,2)
 for(let x of [-26,19]){box(x,-25,7,54,'#663035',ink,1);oval(x+3,21,1.5,1.5,'#ffe090')}
 box(-14,-9,28,21,'#ffe7b6',ink,1);path('M-5 7V-4L-9 0M5 7V-4L9 0',null,'#71314b',2)
}}
exports.background=kit=>{
 const {at,end,frame,oval,contactShadow}=kit
 if(frame<120||frame>=720){
  const x=frame<120?387:624
  contactShadow(x,446,48,6);at(x,415);exports.props.crate(kit);end()
 }
 for(const ob of kit.motion.objects)contactShadow(ob.center[0],447,39,6,.25)
}
exports.foreground=()=>{}
