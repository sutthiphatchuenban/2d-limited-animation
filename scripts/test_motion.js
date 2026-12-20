const assert=require('node:assert/strict')
const {inspect,engine}=require('../assets/studio/motion')
function example(type,overrides={}){
 const cargo=['lift','carry','pass','place','push','pull'].includes(type)
 const moving=['walk','run','stop','carry','push','pull'].includes(type)
 const actors=[{kind:'one',at:[210,400,1],...(moving?{walk:true,to:[type==='pull'?130:350,400,1]}:{})},
               {kind:'two',at:[365,400,1],flip:true}]
 const event={type,id:'a',by:'one',start:0,end:120,...(cargo?{prop:'box',size:[68,60]}:{}),
              ...(['pass','fight'].includes(type)?{target:'two'}:{}),...overrides}
 return {frames:120,actions:[event],shots:[{start:0,frames:120,actors,beat:'test'}]}
}
for(const type of ['walk','run','stop','crouch','rise','jump','lift','place','carry','pass','fall','recover','push','pull','fight']){
 const j=example(type,type==='fight'?{outcome:'hit'}:{})
 assert.ok(inspect(j).samples.length>=8,type)
}
for(const outcome of ['hit','miss','block']){
 const j=example('fight',{outcome}),frame=engine(j)(j.shots[0],53)
 assert.equal(frame.poses.one.contact,outcome==='miss'?undefined:'two')
 inspect(j)
}
const j=example('walk'),scene=engine(j)
for(let f=1;f<120;f++){
 const [prev,cur]=[f-1,f].map(n=>scene(j.shots[0],n).active[0].people[0])
 const locked=cur.pose.feet.some((pt,k)=>pt[1]===0&&Math.abs(cur.world(pt)[0]-prev.world(prev.pose.feet[k])[0])<.01)
 assert.ok(locked,'support drift '+f)
}
const bad=example('carry')
delete bad.shots[0].actors[0].to
assert.throws(()=>inspect(bad),/travel/)
const pass=example('pass')
pass.shots[0].actors[1].at[0]=700
assert.throws(()=>inspect(pass),/unreachable/)
const pair=example('fight',{outcome:'block'})
pair.shots[0].actors[1].flip=false
assert.throws(()=>inspect(pair),/face/)
const cross=example('lift')
cross.shots[0].frames=60
cross.shots.push({...cross.shots[0],start:60,camera:[100,220,2]})
assert.ok(inspect(cross).samples.some(s=>s.shot===1))
cross.shots[1].actors=[{kind:'one',at:[450,400,1]}]
assert.throws(()=>inspect(cross),/discontinuity/)
const both=example('lift')
both.actions.push({...both.actions[0],id:'b',by:'two'})
assert.throws(()=>inspect(both),/duplicate prop/)
assert.throws(()=>inspect(example('fight',{outcome:'other'})),/outcome|specify/)
const still=example('crouch')
still.actions=[]
still.shots[0].beat='ยืนฟังเงียบ ๆ'
assert.deepEqual(inspect(still).issues,[])
still.shots[0].beat='ยกกล่อง'
assert.equal(inspect(still).issues[0].code,'unplanned-action')
// V14.1: carrying a prop across a location cut (different shot.set) preserves owner & size without false jump block
const xset={
 frames:240,
 actions:[
  {id:'l',type:'lift',by:'one',prop:'box',size:[68,60],start:0,end:120},
  {id:'c',type:'carry',by:'one',prop:'box',size:[68,60],start:120,end:240},
 ],
 shots:[
  {start:0,frames:120,set:'bakery',actors:[{kind:'one',at:[390,400,1]}],beat:'lift in bakery'},
  {start:120,frames:120,set:'alley',actors:[{kind:'one',at:[200,400,1],to:[360,400,1],walk:true}],beat:'carry in alley'},
 ],
}
assert.ok(inspect(xset).samples.length>=16,'cross-set carry should pass')
xset.shots[1].set='bakery'
assert.throws(()=>inspect(xset),/jumps/,'same-set teleport must still block')
console.log('Action solver, stance, contacts, cuts and negative cases OK')
