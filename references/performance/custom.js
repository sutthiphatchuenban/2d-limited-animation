// Original command-room and cockpit demonstration. Character shape comes from players.js.
const ink='#202433';
function room(k){
 const {W:w,H:h,box,path,oval,sky,c,shot,glow}=k;
 const cockpit=shot.set==='cockpit_core',red=shot.alert==='red';
 box(0,0,w,h,sky(0,h,'#182a3c','#344356','#111b2a'));
 for(let x=0;x<w;x+=80){
  box(x,0,3,h,'#080f1d99');box(x+4,0,1,h,'#91afc337');
  for(let y=24;y<h;y+=95)oval(x+12,y,2,2,'#b7beaf',ink,1);
 }
 box(0,0,w,32,'#111d2b',ink,3);box(0,32,w,4,'#718b9c');
 for(const x of [105,w-160]){
  box(x,14,55,10,'#bde2df',ink,2);glow(x+25,50,95,'#92d0d430');
 }
 const x=cockpit?w*.08:w*.17,y=78,bw=cockpit?w*.84:w*.66,bh=270;
 box(x-12,y-12,bw+24,bh+24,'#0e1928',ink,3);
 box(x-7,y-7,bw+14,5,'#738b9e');
 box(x,y,bw,bh,sky(y,y+bh,'#143044','#102438'),ink,3);
 for(let i=0;i<9;i++)path(`M${x+i*bw/8} ${y}v${bh}M${x} ${y+i*bh/8}h${bw}`,null,'#74b8c32a',1);
 path(`M${x+20} ${y+bh*.7}h${bw*.25}l${bw*.14} -74h${bw*.18}l${bw*.1} 48h${bw*.22}`,null,'#d5c681',3);
 for(const [dx,dy] of [[.36,.42],[.63,.64]]){
  oval(x+bw*dx,y+bh*dy,24,24,null,red?'#e18c70':'#79c7be',2);
  oval(x+bw*dx,y+bh*dy,5,5,red?'#ffb26d':'#b4e1bd');
 }
 for(let i=0;i<4;i++){
  const px=i<2?22:w-88,py=92+(i%2)*160;
  box(px,py,66,132,'#172735',ink,2);box(px+5,py+6,56,7,'#526773');
  for(let z=0;z<5;z++){
   box(px+9,py+28+z*18,28,7,'#5e91a0');oval(px+48,py+31+z*18,4,4,z%2?'#ddb866':'#77b7a0',ink,1);
  }
 }
 box(0,372,w,168,sky(372,h,'#394855','#142432'));
 for(let i=-5;i<7;i++)path(`M${w/2+i*75} 372l${i*38} 168`,null,'#0b142455',2);
 for(const y of [390,420,467,525])box(0,y,w,2,'#90a4b12a');
 c.fillStyle='#c9dacf';c.font='18px Dialog';c.textAlign='left';
 c.fillText(cockpit?'RAMASUN / PILOT':'ESTUARY / OPERATIONS',x+14,y+28);
}
exports.sets={command_bunker:room,cockpit_core:room};
exports.background=()=>{};
exports.foreground=({W:w,H:h,box,path,oval,sky,shot})=>{
 // Desk is in front of the operator, with depth and instruments supported by the top.
 const y=h-103;
 path(`M0 ${y+14}L45 ${y}H${w-45}L${w} ${y+14}V${h}H0Z`,sky(y,h,'#4b5d67','#162635'),ink,3);
 box(0,y+14,w,5,'#869a9f');box(0,y+20,w,8,'#0b192677');
 for(let i=0;i<6;i++){
  const x=40+i*(w-80)/6;
  box(x,y+34,100,35,'#172432',ink,2);
  for(let j=0;j<3;j++){box(x+8+j*25,y+40,18,5,'#52747f');oval(x+17+j*25,y+55,4,4,shot.alert==='red'?'#ef916b':'#aecb8c',ink,1);}
 }
};
