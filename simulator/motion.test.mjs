import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sample,duration} from './motion.mjs'
test('continuous handoff with at least one aligned closed hand',()=>{
  let prev=sample(-.01)
  for(let i=0;i<=duration*100;i++){
    const s=sample(i/100)
    assert.ok([s.left,s.right].some(h=>h.grip===1 && h.x===s.x && h.y===s.y))
    for(const key of ['left','right']){
      const h=s[key]
      assert.ok(h.grip>=0 && h.grip<=1)
      for(const k of ['x','y','grip']) assert.ok(Math.abs(prev[key][k]-h[k])<.025)
    }
    assert.ok(Math.abs(s.x-prev.x)<.02)
    prev=s
  }
  assert.deepEqual(sample(0),sample(duration))
  for(const t of [3,9]) assert.equal(sample(t).left.grip+sample(t).right.grip,2)
})
