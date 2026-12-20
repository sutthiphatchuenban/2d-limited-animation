// Deterministic storybook lighting and material gradients for Canvas 2D.
const profiles = Object.freeze({
  daylight: { key:'#fff0c8', fill:'#87aedd', strength:.085, shade:.12, x:.22, y:.12 },
  dusk: { key:'#ffad70', fill:'#667ac1', strength:.12, shade:.19, x:.16, y:.25 },
  night: { key:'#83baff', fill:'#535ab0', strength:.10, shade:.24, x:.75, y:.08 },
  firelight: { key:'#ffad54', fill:'#69558d', strength:.14, shade:.22, x:.40, y:.70 },
  neutral: { key:'#ffffff', fill:'#ffffff', strength:0, shade:0, x:.5, y:.2 }
});
function resolve(spec, style='storybook') {
  if (spec == null) spec = style === 'storybook' ? 'daylight' : 'neutral';
  const p = typeof spec === 'string' ? profiles[spec] : null;
  if (!p) throw Error('Unknown lighting profile '+String(spec)+'; choose '+Object.keys(profiles).join(', '));
  return p;
}
function rgba(hex, alpha) {
  if (!/^#[\da-f]{6}$/i.test(hex)) throw Error('Expected six-digit hex color');
  const n=parseInt(hex.slice(1),16);
  return `rgba(${n>>16},${(n>>8)&255},${n&255},${alpha})`;
}
function paint(ctx, w, h, spec, style) {
  const p=resolve(spec,style);
  if (!p.strength && !p.shade) return;
  ctx.save();
  const light=ctx.createRadialGradient(w*p.x,h*p.y,0,w*p.x,h*p.y,Math.hypot(w,h)*.82);
  light.addColorStop(0,rgba(p.key,p.strength));
  light.addColorStop(.55,rgba(p.key,p.strength*.22));
  light.addColorStop(1,rgba(p.key,0));
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  const shade=ctx.createLinearGradient(0,h*.24,w,h);
  shade.addColorStop(0,rgba(p.fill,0));
  shade.addColorStop(1,rgba(p.fill,p.shade*.5));
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
  const edge=ctx.createRadialGradient(w*.5,h*.45,Math.min(w,h)*.30,w*.5,h*.45,Math.hypot(w,h)*.60);
  edge.addColorStop(0,'rgba(19,14,31,0)');
  edge.addColorStop(1,`rgba(19,14,31,${p.shade})`);
  ctx.fillStyle=edge;ctx.fillRect(0,0,w,h);
  ctx.restore();
}
// Use in local drawing coordinates. Stops remain attached to the shape under transforms.
function material(ctx, y0, y1, colors, kind='matte') {
  if (!Array.isArray(colors)||colors.length!==3||colors.some(x=>!/^#[\da-f]{6}$/i.test(x)))
    throw Error('Material needs three six-digit hex colors: highlight, base, shadow');
  const stops={matte:[0,.48,1], fabric:[0,.38,1], metal:[0,.34,.53], glass:[0,.45,.72]}[kind];
  if (!stops) throw Error('Unknown material '+kind);
  const g=ctx.createLinearGradient(0,y0,0,y1);
  g.addColorStop(stops[0],colors[0]);g.addColorStop(stops[1],colors[1]);g.addColorStop(stops[2],colors[2]);
  if (kind==='metal') { g.addColorStop(.64,colors[0]);g.addColorStop(1,colors[2]); }
  if (kind==='glass') { g.addColorStop(1,colors[2]); }
  return g;
}
module.exports={profiles,resolve,paint,material};

// Actor-local coordinates. Paint before clothing, with the chin inside the head.
module.exports.neck = (c, pose, {chin=40,width=20,skin='#efb68e',ink='#302238'}={})=>{
  const [x,y]=pose.head,[bx,by]=pose.chest;
  const top=y+chin-9, r=width/2;
  if (![top,r,x,bx,by].every(Number.isFinite)||r<=0||by<=top)
    throw Error('Invalid neck anchors or width');
  c.save();
  c.beginPath();
  c.moveTo(x-r,top);
  c.bezierCurveTo(x-r,top+6,bx-r,by-6,bx-1.65*r,by);
  c.quadraticCurveTo(bx,by+6,bx+1.65*r,by);
  c.bezierCurveTo(bx+r,by-6,x+r,top+6,x+r,top);
  c.closePath();
  c.fillStyle=skin;c.fill();
  c.strokeStyle=ink;c.lineWidth=2;c.stroke();
  c.clip();
  const shadow=c.createLinearGradient(0,top+6,0,by);
  shadow.addColorStop(0,'rgba(73,28,38,.38)');
  shadow.addColorStop(1,'rgba(73,28,38,0)');
  c.fillStyle=shadow;c.fill();
  c.restore();
};

// A clear horizontal gap inside the central neck band is a review signal.
// Hair, scarves and unusual proportions can hide or mimic a connection.
module.exports.inspectJoin = (pixels,w,h)=>{
  let gap=0,longest=0;
  for(let y=Math.floor(h*.40);y<h*.68;y++){
    let filled=false;
    for(let x=Math.floor(w*.35);x<w*.65;x++)
      if(pixels[4*(y*w+x)+3]>96){filled=true;break}
    gap=filled?0:gap+1;
    longest=Math.max(longest,gap);
  }
  return longest;
};
