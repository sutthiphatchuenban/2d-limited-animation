// Stage coordinates and motion state only. New characters have no fallback artwork.
const cast=JSON.parse(require('fs').readFileSync('cast.json','utf8').replace(/^\uFEFF/,''))
const ink='#282334', {sin,cos}=Math
exports.cast=cast
// Every shot and model board goes through this factory. Legacy artwork
// stays in art.js because it shares the stage's animation state.
exports.createRenderer=(brief,originals)=>{
 const style=brief.visualStyle??'vent'
 if(!['vent','custom'].includes(style))throw Error('Unknown visualStyle')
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
  if(Object.hasOwn(originals,kind)){
   if(brief.study!==true&&!brief.returningCast?.[kind]?.trim())throw Error('Original requires a returningCast request: '+kind)
   return 'original'
  }
  if(!Object.hasOwn(cast,kind))throw Error('Unregistered actor '+kind)
  if(brief.study===true)return 'study'
  load(kind)
  if(style==='custom')return 'custom'
  if(!['braids','bob','curl','elder','cat','bot'].includes(cast[kind].rig))throw Error('Unknown rig '+kind)
  return 'vent'
 }
 function draw(kit,a,talking){
  const mode=route(a.kind)
  if(mode==='original')originals[a.kind](kit,a,talking)
  else if(mode==='study')require('./guide/study-rigs')(kit,a,talking)
  else {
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
