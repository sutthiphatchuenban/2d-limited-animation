const palettes = {
  thriller:['#080c18','#ff4936','#fff4e3',.82],
  drama:['#170f1c','#e5af71','#fff0d6',1],
  scifi:['#041223','#39dbff','#dbf7ff',.94],
  adventure:['#191029','#ff9826','#fff1b6',.88],
  quiet:['#101923','#89bdb7','#f5f7ef',1]
};
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
module.exports=function endCard(c,w,h,u,s){
  const [night,accent,ink,width]=palettes[s.endStyle];
  const vertical=h>w, soft=['quiet','drama'].includes(s.endStyle);
  const unit=Math.min(w/960,h/540)*(vertical?1.45:1);
  c.save();
  c.globalAlpha=smooth(u/.09)*(1-smooth((u-.91)/.09));
  c.fillStyle=night+'ed'; c.fillRect(0,0,w,h);
  c.translate(w/2,h/2);
  const r=w*(.45+.38*u);
  const glow=c.createRadialGradient(0,0,0,0,0,r);
  glow.addColorStop(0,accent+'28'); glow.addColorStop(1,night+'00');
  c.fillStyle=glow; c.fillRect(-w/2,-h/2,w,h);
  // Spectral ribbons travel outward from a single slit.
  c.save();
  c.globalCompositeOperation='lighter';
  const travel=smooth((u-.05)/.39);
  for(let i=1;i<=96;i++){
    const seed=Math.sin(i*147.3)**2;
    const x=(i%2?1:-1)*w*travel*(.08+.56*seed);
    const size=(1+9*Math.cos(i)**6)*unit;

    const a=clamp((.12+.78*Math.sin(i)**6)*smooth(u/.1)*(1-smooth((u-.17)/.28))*(soft?.38:1));
    const g=c.createLinearGradient(0,-h*.52,0,h*.52);
    g.addColorStop(0,night+'00'); g.addColorStop(.5,i%11?accent:ink); g.addColorStop(1,night+'00');
    c.save(); c.globalAlpha*=a; c.fillStyle=g; c.fillRect(x,-h/2,size,h); c.restore();
  }
  c.restore();
  c.scale(unit,unit);
  const z=1+.1*(1-smooth((u-.15)/.32))-.025*u;
  c.scale(z,z);
  const max=w*.8/unit;
  const bar=max*.35*smooth((u-.13)/.29);
  c.fillStyle=accent; c.fillRect(-bar,77,2*bar,1.6);
  c.textAlign='center'; c.textBaseline='middle';
  const rows=[...s.title,...s.titleEn];
  rows.forEach((str,i)=>{
    const t=smooth((u-.16-i*.044)/.16);
    if(!t||!str)return;
    c.save(); c.globalAlpha*=t;
    c.translate(0,[-85,15,116,151][i]+(1-t)*18);
    c.scale(i<2?width:1,1);
    let size=[106,62,30,21][i];
    const family=i<2?(s.endStyle==='drama'?'Story':'Dialog'):'Dialog';
    c.font=size+'px '+family;
    size*=Math.min(1,max/(c.measureText(str).width*(i<2?width:1)));
    c.font=size+'px '+family;
    c.fillStyle=i===1||i===3?accent:ink;
    c.shadowBlur=9; c.shadowColor='#0009';
    c.fillText(str,0,0); c.restore();
  });
  c.restore();
};
