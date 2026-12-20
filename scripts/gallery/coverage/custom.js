const locs=require('./locations');
const ink='#1c1f2e';
exports.sets=Object.assign({},locs);
exports.views={
 classroom:{
  high:(k)=>{
   const {W,H,box,sky,path,oval,wood,bevel,sunbeam,glow,c}=k;
   // Upper wall & wainscoting
   box(0,0,W,142,sky(0,142,'#b88462','#ebd0a2'));
   wood(0,114,W,28,'#845549');
   // Perspective wooden plank floor with warm sunlit sheen
   box(0,140,W,400,sky(140,540,'#a66d4f','#d79a64','#885546'),ink,2.6);
   for(let x=-180;x<W+180;x+=76)path(`M${x} 140L${x+(x-480)*0.48} 540`,null,'rgba(58,28,34,0.44)',1.8);
   for(const y of [176,228,298,386,478]){
    box(0,y,W,2,'rgba(58,28,34,0.34)');
    box(0,y+2,W,2,'rgba(255,224,166,0.22)');
   }
   // Chalkboard from elevated high angle with wooden frame, chalk dust & tray
   box(156,16,656,104,'rgba(22,12,24,0.34)');
   bevel(148,10,664,104,'#9a613c',ink,2.8,true);
   box(160,20,640,84,sky(20,104,'#244f4c','#346657'),ink,2);
   for(let j=0;j<45;j++)box(170+(j*47)%580,26+(j*19)%66,34,1.2,'rgba(255,255,240,0.08)');
   c.fillStyle='#f6f7d8';c.font='20px Dialog';c.textAlign='left';c.fillText('ก   ข   ค   ·   บทเรียนแสงเงา',186,58);
   wood(144,104,672,12,'#6e3e2d');
   box(188,100,28,5,'#fff6e2');
   box(712,96,36,10,'#8c6a52',ink,1.4);
   // Diagonal morning sunbeam across the classroom floor from left window
   sunbeam(40,60,520,540,180,380,'rgba(255,240,188,0.22)');
   glow(70,120,190,'rgba(255,232,168,0.24)');
   // Foreground student desk tops framing the high-angle edges
   for(const dx of [-24,846]){
    box(dx,428,138,112,'rgba(24,12,26,0.32)');
    wood(dx,420,136,110,'#b57347');
    bevel(dx,420,136,110,'rgba(0,0,0,0)',ink,2.6,false);
    oval(dx+68,468,18,12,'#f6eedb',ink,1.8);
   }
  }
 }
};
exports.props={};
exports.background=()=>{};
exports.foreground=()=>{};
