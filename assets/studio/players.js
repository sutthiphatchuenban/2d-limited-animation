// Stage coordinates and motion state only. Every character is drawn from scratch in characters/<id>.js.
const cast=JSON.parse(require('fs').readFileSync('cast.json','utf8').replace(/^\uFEFF/,''))
const {sin}=Math
exports.cast=cast
exports.RIGS=['human','animal','bot']
// Every shot and model board goes through this factory.
exports.createRenderer=(brief)=>{
 const style=brief.visualStyle??'storybook'
 if(!['storybook','custom'].includes(style))throw Error('Unknown visualStyle')
 if(style==='custom'&&!(typeof brief.styleRequest==='string'&&brief.styleRequest.trim()))
  throw Error('Record the user request authorizing custom style')
 const used=new Map(), artwork=new Map()
 function load(kind){
  if(artwork.has(kind))return artwork.get(kind)
  if(!/^[\p{L}\p{M}\p{N}_-]+$/u.test(kind))throw Error('Invalid character ID')
  const drawing=require('./characters/'+kind+'.js')
  for(const part of ['body','head','face','details']){
   if(typeof drawing[part]!=='function')throw Error(kind+' must draw '+part)
  }
  artwork.set(kind,drawing)
  return drawing
 }
 function route(kind){
  if(!Object.hasOwn(cast,kind))throw Error('Unregistered actor '+kind)
  load(kind)
  if(style==='custom')return 'custom'
  if(!exports.RIGS.includes(cast[kind].rig))throw Error('Unknown rig '+kind)
  return 'storybook'
 }
 function draw(kit,a,talking){
  const mode=route(a.kind)
  const drawing=load(a.kind)
  const state={...a,pose:kit.motion?.poses[a.kind],design:cast[a.kind],talking,view:a.view||'front',
   rear:['rear','rearThreeQuarter'].includes(a.view),mood:a.mood||'calm',
   blink:kit.t%3.7<.11||!!a.sleep,step:a.walk?sin(kit.local*9):0}
  for(const part of ['body','head','face','details']){
   if(part==='face'&&state.rear)continue
   const verify=kit.shot.set==='__design'&&state.view==='front'&&state.mood==='calm'&&!a.flip
   const pixels=()=>kit.c.getImageData(0,0,kit.c.canvas.width,kit.c.canvas.height).data
   const before=verify?pixels():null
   kit.c.save()
   try{drawing[part](kit,state)}finally{kit.c.restore()}
   if(verify){
    const after=pixels()
    let changed=0
    for(let i=0;i<after.length&&changed<32;i+=4){
     if(before[i]!==after[i]||before[i+1]!==after[i+1]||before[i+2]!==after[i+2])changed++
    }
    if(changed<32)throw Error(a.kind+' empty drawing layer: '+part)
   }
  }
  used.set(a.kind,mode)
 }
 function grip(kit,a,pose){
  const drawGrip=load(a.kind).grip
  if(typeof drawGrip!=='function')throw Error(a.kind+' must draw exports.grip over held props')
  drawGrip(kit,{...a,pose,design:cast[a.kind]})
 }
 return {route,draw,grip,report:()=>Object.fromEntries(used)}
}
