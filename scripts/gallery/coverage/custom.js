const locs=require('./locations');
exports.sets=Object.assign({},locs);
exports.views={
 classroom:{
  high:(k)=>{
   const {W,H,box,sky,path}=k;
   box(0,0,W,H,sky(0,H,'#2b344c','#4b5a78','#3c312d'));
   path('M0 130H960V540H0Z','#6a5243','#1c1f2e',3);
   for(let x=0;x<W;x+=80)path(`M${x} 130L${x+(x-480)*0.35} 540`,null,'#4a372c',2);
   box(140,20,680,100,'#245042','#1c1f2e',3);
  }
 }
};
exports.props={};
exports.background=()=>{};
exports.foreground=()=>{};
