// Frame-exact, deterministic staging. No character artwork or camera transforms here.
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const props=['lift','carry','place','pass']
const kinds=[...props,'walk','run','stop','crouch','rise','jump','fight','fall','recover','push','pull']
const paired=e=>['fight','pass'].includes(e.type)
const object=e=>props.includes(e.type)||['push','pull'].includes(e.type)
const phase=(e,f)=>(f-e.start)/(e.end-e.start-1)
const insist=(ok,msg)=>{if(!ok)throw Error(msg)}
function root(a,s,f){
 const u=(f-s.start)/Math.max(1,s.frames-1)
 return mix(a.at,a.to||a.at,a.walk?u:ease(u))
}
function joint(a,b,len,sign){
 const d=Math.max(.001,dist(a,b)), k=sign*Math.sqrt(Math.max(0,len*len-d*d/4))/d
 return [(a[0]+b[0])/2-(b[1]-a[1])*k,(a[1]+b[1])/2+(b[0]-a[0])*k]
}
function person(a,s,f){
 const [x,y,z]=root(a,s,f),dir=a.flip?-1:1
 return {name:a.kind,x,y,z,dir,world:([u,v])=>[x+dir*z*u,y+z*v],local:([u,v])=>[(u-x)*dir/z,(v-y)/z]}
}
function skeleton(p){
 const q={hip:[0,-71],chest:[0,-128],head:[0,-196],hands:[[-48,-64],[48,-64]],feet:[[-19,0],[19,0]],lean:0,grip:0}
 p.pose=q
 return q
}
function bend(q,x,y,lean){
 q.hip=[x,-71+y];q.chest=[x+lean,-128+y+Math.abs(lean)*.27]
 q.head=[x+lean*1.25,q.chest[1]-68];q.lean=lean/70
}
function solve(p){
 const q=p.pose
 q.shoulders=[-1,1].map(d=>[q.chest[0]+d*29,q.chest[1]+6+d*5*q.lean])
 q.elbows=q.hands.map((h,i)=>{
  const shoulder=q.shoulders[i]
  const forward=h[0]-shoulder[0]>20&&h[1]<shoulder[1]+35
  return joint(shoulder,h,39,forward?1:i?-1:1)
 })
 q.knees=q.feet.map((foot,i)=>joint([q.hip[0]+(i?13:-13),q.hip[1]],foot,36,-1))
}
function gait(e,p,t,origin){
 const q=p.pose, run=e.type==='run'
 const distance=(p.x-origin)*p.dir/p.z
 const stride=run?86:62
 const cycle=distance/stride
 const swing=Math.sin(cycle*Math.PI*2)
 q.feet=[0,1].map(i=>{
  const u=((cycle+i*.5+.25)%1+1)%1
  const step=ease((u-.58)/.42)
  return [(i?16:-16)+stride*(.25-u+step),u<.58?0:-(run?24:14)*Math.sin(Math.PI*(u-.58)/.42)**2]
 })
 const bob=(run?6:3)*(1-Math.cos(4*Math.PI*cycle))
 bend(q,0,bob,run?16:5)
 q.hands=[[-44+15*swing,-64+bob-6*swing],[45-15*swing,-65+bob+6*swing]]
 if(run)q.hands=[[28*swing-22,-96+bob],[22-28*swing,-96+bob]]
}
function poseEvent(e,s,f,origin){
 const t=phase(e,f),type=e.type,at=name=>person(s.actors.find(a=>a.kind===name),s,f)
 const a=at(e.by),q=skeleton(a),people=[a]
 const b=paired(e)?at(e.target):null,r=b?skeleton(b):null
 if(b)people.push(b)
 const span=(lo,hi)=>ease((t-lo)/(hi-lo))
 let prop
 if(['walk','carry','run','stop'].includes(type))gait(e,a,t,origin)
 if(type==='stop'){
  const k=span(.35,1)
  q.feet=q.feet.map((v,i)=>mix(v,[i?19:-19,0],k))
  bend(q,0,12*Math.sin(t*Math.PI),9*(1-k))
 }
 if(['crouch','rise','jump'].includes(type)){
  const v=type==='rise'?1-t:t
  const down=type==='jump'?span(0,.18)-span(.18,.36)+span(.68,.82)-span(.82,1):ease(v)
  const lift=type==='jump'?Math.sin(Math.PI*clamp((t-.27)/.5))*53:0
  bend(q,-13*down,35*down-lift,25*down)
  q.feet.forEach(pt=>pt[1]-=lift)
  q.hands=[[-42,-68+down*17-2*lift],[50,-68+down*17-2*lift]]
 }
 if(['fall','recover'].includes(type)){
  const k=ease(type==='fall'?t:1-t)
  q.hip=[-40*k,-71+48*k];q.chest=[-87*k,-128+92*k]
  q.head=[-153*k,-196+125*k];q.lean=-1.28*k
  q.feet=[mix([-19,0],[17,0],k),mix([19,0],[62,-5],k)]
  q.hands=[mix(q.hands[0],[-120,-8],k),mix(q.hands[1],[-27,-11],k)]
 }
 if(object(e)){
  const [w,h]=e.size
  const held=p=>p.world([24,-86])
  const floor=a.world([61,-h/(2*a.z)])
  const u=type==='place'?1-t:t
  let center=held(a),weight=e.weight??.5
  if(type==='lift'||type==='place'){
   const close=ease(u/.27),rise=ease((u-.3)/(.4+.2*weight))
   const squat=close*(1-rise)
   bend(q,-8*squat,43*squat,25*squat+5*rise)
   center=mix(floor,held(a),rise)
   q.grip=close
  }else if(type==='carry'){q.grip=1}
  else if(type==='pass'){
   const midpoint=mix(held(a),held(b),.5)
   center=t<.5?mix(held(a),midpoint,span(0,.45)):mix(midpoint,held(b),span(.55,1))
   q.grip=1-span(.55,.7);r.grip=span(.3,.45)
   bend(q,0,6,20*Math.sin(t*Math.PI));bend(r,0,6,20*Math.sin(t*Math.PI))
  }else{
   center=a.world([72,-h/(2*a.z)])
   gait(e,a,t,origin)
   bend(q,0,21,type==='push'?32:-9);q.grip=1
  }
  prop={id:e.prop,center,w,h,owner:type==='pass'&&t>=.5?b.name:a.name}
  for(const who of people){
   const pose=who.pose
   const sliding=['push','pull'].includes(type)
   pose.hands=pose.hands.map((hand,i)=>{
    const point=sliding?[center[0]-who.dir*w/2,center[1]+(i?-.26:-.08)*h]:
      [center[0]+who.dir*(i?1:-1)*(w/2-4),center[1]+h*.28]
    return mix(hand,who.local(point),pose.grip)
   })
   if(pose.grip===1)pose.holding=e.prop
  }
 }
 if(type==='fight'){
  const wind=span(0,.23)-span(.23,.4),strike=span(.23,.4)-span(.51,.84)
  const miss=e.outcome==='miss',block=e.outcome==='block'
  const react=miss?span(.14,.38)-span(.61,.94):span(.4,.55)-span(.55,.96)
  bend(q,8*strike,7*wind+6*strike,-13*wind+26*strike)
  bend(r,-10*react,miss?28*react:10*react,-(miss?27:block?10:22)*react)
  q.feet[1]=[19+24*strike,-7*Math.sin(Math.PI*strike)]
  r.feet[0]=[-19-22*react,0]
  const aim=block?[62,-128]:miss?[32,-122]:[r.chest[0]+31,r.chest[1]+6]
  r.hands=[[-18,-109],block?mix([38,-89],aim,span(.06,.3)-span(.59,.9)):[43,-95+20*react]]
  q.hands=[[7,-114],mix([47-21*wind,-101],a.local(b.world(aim)),strike)]
  if(!miss&&t>=.4&&t<=.51)q.contact=b.name
 }
 for(const p of people)solve(p)
 return {people,prop,t}
}
function engine(job){
 const events=job.actions||[]
 const origin=new Map()
 function scene(s,f){
  const poses={},objects=[],active=[]
  for(const e of events)if(f>=e.start&&f<e.end){
   if(!origin.has(e)){
    const first=job.shots.find(x=>x.start<=e.start&&e.start<x.start+x.frames)
    origin.set(e,root(first.actors.find(a=>a.kind===e.by),first,e.start)[0])
   }
   const result=poseEvent(e,s,f,origin.get(e))
   for(const p of result.people)poses[p.name]={...p.pose,event:e.id,type:e.type,progress:result.t}
   if(result.prop)objects.push(result.prop)
   active.push({e,...result})
  }
  return {poses,objects,active}
 }
 return scene
}
module.exports={engine}

function inspect(job){
 const events=job.actions??[],ids=new Set(),result={samples:[],issues:[],events:[]}
 insist(Array.isArray(events),'actions must be a list')
 const notes=new Set()
 function warn(i,f,code,message){
  const key=i+code+message
  if(notes.has(key))return
  notes.add(key)
  result.issues.push({shot:i,frame:f,level:'REVIEW',code,message,end:null})
 }
 for(const e of events){
  insist(typeof e.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(e.id)&&!ids.has(e.id),'Unique ASCII action id required')
  ids.add(e.id)
  insist(kinds.includes(e.type)&&typeof e.by==='string',e.id+' invalid action or actor')
  insist(Number.isInteger(e.start)&&Number.isInteger(e.end)&&e.start>=0&&e.end<=job.frames&&e.end-e.start>=12,e.id+' invalid frame range')
  if(paired(e))insist(e.target&&e.target!==e.by,e.id+' needs a second actor')
  if(e.type==='fight')insist(['hit','miss','block'].includes(e.outcome),e.id+' specify hit, miss or block')
  if(object(e)){
   insist(typeof e.prop==='string'&&e.prop&&Array.isArray(e.size)&&e.size.length===2&&e.size.every(x=>Number.isFinite(x)&&x>8),e.id+' invalid prop or size')
   insist(Number.isFinite(e.weight??.5)&&(e.weight??.5)>=0&&(e.weight??.5)<=1,e.id+' weight outside 0..1')
  }
  result.events.push({id:e.id,type:e.type,start:e.start,end:e.end,by:e.by,target:e.target,prop:e.prop,outcome:e.outcome})
 }
 const scene=engine(job),previous=new Map(),owners=new Map(),travel=new Map()
 for(const [i,s] of job.shots.entries()){
  const local=events.filter(e=>e.start<s.start+s.frames&&e.end>s.start)
  if(!local.length&&/(ยกของ|ยกกล่อง|ยกลัง|ต่อย|ต่อสู้|หลบหมัด|เตะ|วิ่ง|เดิน|ย่อตัว|ผลัก|ดึงลัง|วางกล่อง|ยกขึ้น|แบก|ส่งของ|ล้มลง)/.test(s.beat))
    warn(i,s.start,'unplanned-action','Check physical verb against visible performance or explain offscreen context')
  for(const a of s.actors){
   if(a.walk&&!local.some(e=>e.by===a.kind&&['walk','run','stop','carry'].includes(e.type)))
    warn(i,s.start,'legacy-walk',a.kind+' inspect support feet and limb cycle')
   if(a.to&&dist(a.at,a.to)>45&&!local.some(e=>e.by===a.kind))
    warn(i,s.start,'root-travel',a.kind+' verify intended translation and footwork')
  }
  if(!local.length)continue
  for(const e of local){
   const names=paired(e)?[e.by,e.target]:[e.by]
   for(const name of names)insist(s.actors.filter(a=>a.kind===name).length===1,e.id+' missing or duplicate '+name+' shot '+i)
   const first=Math.max(e.start,s.start),last=Math.min(e.end,s.start+s.frames)-1
   const marks=new Set([first,last,Math.floor((first+last)/2)])
   for(const ratio of [.12,.27,.35,.43,.5,.6,.74,.87]){
    const f=Math.round(e.start+(e.end-e.start-1)*ratio)
    if(f>=first&&f<=last)marks.add(f)
   }
   for(const f of [...marks].sort((x,y)=>x-y))result.samples.push({shot:i,frame:f,id:e.id,names})
   if(e.type==='fight'){
    const contact=e.start+Math.ceil(.4*(e.end-e.start-1))
    const sounds=(s.fx||[]).filter(([fx,at])=>['knock','drop','pop','door'].includes(fx)&&Math.abs(s.start+60*at-contact)<=8)
    if(contact>=first&&contact<=last&&((e.outcome==='miss')===!!sounds.length))
      warn(i,contact,'impact-sync',e.id+' verify hit sound against '+e.outcome)
   }
   warn(i,Math.floor((first+last)/2),'action-review',e.id+' inspect anticipation, support, contact and result')
  }
  for(let f=s.start;f<s.start+s.frames;f++){
   const busy=new Set(),occupied=new Set()
   for(const {e,people,prop,t} of scene(s,f).active){
    const fail=why=>e.id+' f'+f+' '+why
    for(const p of people){
     insist(!busy.has(p.name),fail('overlapping actor '+p.name))
     busy.add(p.name)
     const last=previous.get(p.name)
     if(last&&last.frame===f-1&&last.id===e.id){
      if(last.set===s.set){
       insist(dist([last.p.x,last.p.y],[p.x,p.y])<20&&last.p.dir===p.dir&&Math.abs(p.z-last.p.z)<.08,fail('root discontinuity'))
       travel.set(e.id,(travel.get(e.id)||0)+Math.abs(last.p.x-p.x))
      }
     }
     if(last&&last.frame===f-1&&last.id===e.id&&last.set===s.set&&['walk','carry','run','push','pull'].includes(e.type)){
      const planted=p.pose.feet.some((pt,k)=>pt[1]===0&&dist(p.world(pt),last.p.world(last.p.pose.feet[k]))<1.6)
      if(!planted)warn(i,f,'foot-slip',p.name+' verify contact at stride change or shift in depth')
     }
     previous.set(p.name,{p,id:e.id,frame:f,set:s.set})
     const q=p.pose
     if(e.type==='push'||e.type==='pull'){
      if(last&&last.id===e.id)insist((p.x-last.p.x)*p.dir*(e.type==='push'?1:-1)>=-.01,fail('wrong push/pull direction'))
     }
     for(const [j,hand] of q.hands.entries()){
      const d=dist(hand,q.shoulders[j])
      insist(Number.isFinite(d)&&d<=127,fail('unreachable wrist '+p.name))
      if(d>104)warn(i,f,'reach-limit',p.name+' inspect extended arm')
     }
     if(['walk','run','carry','stop'].includes(e.type)&&last&&last.id===e.id)
       insist((p.x-last.p.x)*p.dir>=-.05,fail('turn actor toward travel or use pull'))
     if(e.type==='fight')insist((people[1].x-people[0].x)*people[0].dir>0&&people[0].dir!==people[1].dir,fail('fighters must face one another'))
    }
    if(e.type==='pass')insist(people[0].dir!==people[1].dir&&(people[1].x-people[0].x)*people[0].dir>0,fail('face the receiver'))
    if(e.type==='fight'&&t>=.4&&t<=.51){
     const [a,b]=people,tip=a.world(a.pose.hands[1])
     if(e.outcome==='hit')insist(dist(tip,b.world(b.pose.chest))<=46*b.z,fail('hit missed torso'))
     if(e.outcome==='block')insist(dist(tip,b.world(b.pose.hands[1]))<1,fail('guard missed'))
     if(e.outcome==='miss')insist(dist(tip,b.world(b.pose.chest))>50*b.z,fail('miss intersects torso'))
    }
    if(prop){
     insist(!occupied.has(prop.id),fail('duplicate prop'))
     occupied.add(prop.id)
     const old=owners.get(prop.id)
     if(old&&old.f===f-1){
      const sameSet=old.set===s.set
      insist(old.prop.w===prop.w&&old.prop.h===prop.h&&(!sameSet||dist(old.prop.center,prop.center)<18),fail('prop jumps or resizes'))
      if(old.e!==e)insist(old.prop.owner===prop.owner,fail('owner changed without pass'))
     }
     if(old&&old.f!==f-1)insist(old.e.type==='place'&&e.type==='lift'&&(old.set!==s.set||dist(old.prop.center,prop.center)<4),fail('unexplained prop gap'))
     if(old&&old.e!==e)insist(old.prop.w===prop.w&&old.prop.h===prop.h,fail('prop resizes'))
     owners.set(prop.id,{f,prop,e,set:s.set})
    }
   }
  }
 }
 for(const e of events)if(['walk','run','carry','push','pull','stop'].includes(e.type))
  insist((travel.get(e.id)||0)>=12,e.id+' needs stage travel via at/to')
 return result
}
module.exports.inspect=inspect
if(require.main===module){
 try{process.stdout.write(JSON.stringify(inspect(JSON.parse(require('fs').readFileSync(0,'utf8')))))}
 catch(e){console.error('Action BLOCK: '+e.message);process.exitCode=1}
}
