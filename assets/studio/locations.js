// Scenery responds to the logical stage dimensions in either aspect.
const ink='#332c39'
function floor({W,H,box,sky,path},y){
 box(0,y,W,H-y,sky(y,H-y,'#9a654e','#e3a46f','#9f6c5e'))
 for(let i=-10;i<11;i++)path('M'+(W/2+i*62)+' '+y+'l'+i*48+' '+(H-y),null,'#42263e65',1)
 for(let r of [.15,.38,.68])box(0,y+r*(H-y),W,2,'#4d263c42')
}
exports.classroom=k=>{
 const {W:w,H:h,box,sky,path,oval,glow,c}=k
 let y=h*.69
 box(0,0,w,h,sky(0,y,'#cb9978','#fff3cb','#e3bc89'))
 floor(k,y)
 box(0,y-70,w,70,'#865850')
 for(let i=0;i<w;i+=26)box(i,y-70,2,70,'#523845')
 box(0,y-74,w,8,'#a66f50')
 box(w*.05,68,w*.2,y-172,'#694c47')
 box(w*.05+7,75,w*.2-14,y-186,sky(75,y-186,'#86cbe4','#fff8d2'))
 for(let j=0;j<19;j++)oval(w*(.08+.009*j),y-143+13*Math.sin(j),12,20,'#75916f')
 box(w*.15,75,6,y-178,'#fff3d2')
 box(w*.05,y-205,w*.2,7,'#fff3d2')
 let x=w*.31,bw=w*.57,by=y*.27,bh=y*.52
 box(x+5,by+7,bw,bh,'#34233966');box(x,by,bw,bh,'#a66b41')
 box(x+8,by+8,bw-16,bh-16,sky(by,bh,'#29555a','#386758'))
 for(let j=0;j<80;j++)box(x+12+j*37%(bw-65),by+14+j*17%(bh-33),36,1,'#ffffff0a')
 c.fillStyle='#f6f7d8';c.font='21px Dialog';c.textAlign='left';c.fillText(k.shot.board||'ก   ข   ค',x+25,by+48)
 box(x-5,by+bh-9,bw+10,10,'#704030')
 box(x+33,by+bh-14,27,5,'#fff5e1')
 oval(w*.6,by*.51,32,32,'#ffedc8',ink,4)
 for(let i=0;i<12;i++)oval(w*.6+25*Math.cos(i*.524),by*.51+25*Math.sin(i*.524),1.5,1.5,ink)
 path('M'+w*.6+' '+(by*.51-20)+'v20l14 5',null,ink,3)
 path('M'+w*.05+' 75L'+w*.25+' 75L'+w*.65+' '+y+'H'+w*.32+'Z','#fffed721',null)
 glow(w*.13,151,244,'#ffecb352')
 for(let a of [0,w-99]){
  for(let v of [a+10,a+86])box(v,y+11,10,84,ink)
  box(a,y+5,103,43,'#84503d');box(a-3,y,109,13,'#e19a5b')
  for(let j=0;j<3;j++)box(a+14+j*3,y-8*j-8,60,8,['#3f5265','#fff7ce','#b25643'][j])
 }
}
exports.market=k=>{
 let {W:w,H:h,box,sky,oval,path,glow,c}=k
 let y=h*.68
 box(0,0,w,h,sky(0,y,'#2b294b','#c76d64','#ffc26f'))
 floor(k,y)
 for(let i=0;i<w;i+=59){
  let roof=y*.4+40*Math.cos(i)
  box(i,roof,58,y-roof,'#40364c')
  for(let j=0;j<3;j++)box(i+8+j*16,roof+20,10,26,'#ffd08975')
 }
 for(let s of [0,1]){
  let a=s*w*.72,v=w*.28
  box(a,y*.19,v,y*.84,'#74433a')
  box(a+6,y*.23,v-12,y*.46,'#302438')
  for(let j=0;j<7;j++){
   let f=j%2?'#f8dca5':'#bf5042'
   box(a+j*v/7,y*.12,v/7+1,y*.17,f)
   oval(a+(j+.5)*v/7,y*.29,v/14,18,f)
  }
  for(let j=0;j<40;j++){
   let x=a+16+j*31%(v-30),b=y*.72-j%3*12
   oval(x,b,12,12,['#f2a235','#b93f2c','#82974b'][j%3],ink,1)
   oval(x-4,b-4,3,3,'#fff3b58f')
  }
  box(a,y*.74,v,y*.26,'#a6593c')
  for(let j=0;j<4;j++)box(a,y*.74+j*y*.064,v,3,'#673338')
 }
 path('M0 45Q'+w/2+' 205 '+w+' 45',null,ink,3)
 for(let j=0;j<9;j++){
  let r=(j+.5)/9,x=w*r,b=45+320*r*(1-r)
  box(x-4,b,8,13,ink);oval(x,b+20,10,13,'#fff5b6')
  glow(x,b+22,60,'#ffbf4a88')
 }
 for(let x of [w*.18,w*.82]){
  oval(x,y*.47,28,36,'#d84431',ink,2)
  box(x-14,y*.47-38,28,7,ink);box(x-14,y*.47+30,28,7,ink)
  glow(x,y*.47,99,'#ffbb447f')
 }
}
