const assert=require('node:assert/strict');
const {createCanvas}=require('../assets/studio/node_modules/@napi-rs/canvas');
const visual=require('../assets/studio/visual');
const canvas=createCanvas(120,68),c=canvas.getContext('2d');
function pixels(profile){c.fillStyle='#886644';c.fillRect(0,0,120,68);visual.paint(c,120,68,profile);return Buffer.from(canvas.data());}
const neutral=pixels('neutral'),day=pixels('daylight');
assert.notDeepEqual(day,neutral);
assert.deepEqual(day,pixels('daylight'));
assert.deepEqual(neutral,pixels('neutral'));
assert.equal(visual.resolve(null,'custom'),visual.profiles.neutral);
assert.throws(()=>visual.resolve('unknown'),/Unknown lighting/);
for(const kind of ['matte','fabric','metal','glass']) assert.ok(visual.material(c,0,50,['#ffffff','#888888','#222222'],kind));
assert.throws(()=>visual.material(c,0,1,['red']),/Material/);
console.log('Visual lighting and materials OK');
