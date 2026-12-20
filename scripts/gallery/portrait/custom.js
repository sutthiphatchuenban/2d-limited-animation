const ink='#1b1f2c';
exports.sets={
 lantern_street:(k)=>{
  const {W,H,box,sky,oval,glow,path,t}=k;
  box(0,0,W,H,sky(0,H,'#0f1b38','#213761','#3d4f72'));
  glow(420,140,120,'rgba(255,232,172,0.34)');
  oval(420,140,36,36,'#f7e4b2');
  // Tall wooden townhouses flanking the vertical street
  box(0,220,118,520,'#272d44',ink,3);
  box(422,200,118,540,'#22283d',ink,3);
  for(const wy of [280,390,500]){
   box(28,wy,56,64,'#ffca74',ink,2.4);
   box(454,wy-10,56,64,'#ffca74',ink,2.4);
  }
  // Hanging festival lanterns
  path('M0 245Q270 305 540 245',null,ink,3);
  for(let i=1;i<5;i++){
   const lx=i*108, ly=258+Math.sin(i*0.8)*22+Math.sin(t*2+i)*3;
   glow(lx,ly+18,46,'rgba(255,186,92,0.38)');
   oval(lx,ly+18,16,22,'#e56248',ink,2.4);
   box(lx-8,ly-5,16,6,'#f4c266',ink,1.6);
  }
  // Cobblestone road
  box(0,690,W,270,sky(690,H,'#3b425c','#1e2233'),ink,3);
  for(let r=0;r<4;r++)for(let c=0;c<6;c++)oval(45+c*92+(r%2)*40,730+r*52,32,12,'#4c547055');
 }
};
exports.views={};
exports.props={};
exports.background=()=>{};
exports.foreground=()=>{};
