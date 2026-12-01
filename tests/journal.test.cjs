const {test}=require('node:test');
const assert=require('node:assert/strict');
const g=require('../wechat-miniprogram/utils/journal.js');
const {simulate}=require('../scripts/journal-sim.cjs');
test('every ending has a legal reproducible journey; replay validates bounds, gates and terminal states',()=>{
 const {witness,counts,visited}=simulate(350);
 assert.equal(Object.keys(witness).length,10);
 assert.equal(visited.size,15);
 for(const [key,path] of Object.entries(witness)){
   const s=g.restore(path);assert.equal(s.end,key);assert.deepEqual(g.save(s),path);
   assert.equal(g.event(s),null);assert.throws(()=>g.step(s,'board'));
   if(key==='radio')assert.ok(s.radioSet&&s.verified&&s.berth);
   if(key==='family')assert.ok(s.ribbon&&s.registry&&s.receipt&&s.meeting);
   if(key==='care')assert.equal(s.mate,'同行');
 }
 assert.ok(counts.random.collapse>0);
});
test('corrupt saves, impossible travel and unearned items are rejected',()=>{
 assert.throws(()=>g.restore({v:1,seed:0,path:[]}));
 assert.throws(()=>g.restore({v:2,seed:0,path:['signal']}));
 let s=g.fresh();for(const id of ['neighbor','kit','ribbon','pump'])s=g.step(s,id);
 assert.equal(g.event(s).place,'泵站');assert.throws(()=>g.step(s,'serve'));
 assert.equal(g.event(g.restore(g.save(s))).title,'值班房漏雨');
});
test('zero provisions interrupts travel, help consumes the earned favor, replay cannot duplicate it',()=>{
 let s={...g.fresh(),day:8,water:0,credit:true};
 assert.equal(g.step(s,'stay').end,'shelter');
 let t=g.step(s,'redeem');assert.equal(t.day,8);assert.equal(t.credit,false);assert.equal(t.water,5);
 assert.throws(()=>g.step(t,'redeem'));assert.throws(()=>g.step({...s,credit:false},'redeem'));
});
