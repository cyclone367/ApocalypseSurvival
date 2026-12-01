const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const g=require('../wechat-miniprogram/utils/native-journal'),v2=require('../wechat-miniprogram/utils/journal');
const walk=(ids,seed=0)=>ids.reduce(g.step,g.fresh(seed));
const route=(place,bag='kit')=>['fill',bag,'ribbon',place,place==='gym'?'eat':'dry','stock','ask'];
test('D4 directs D5 only; identical building, daylight and equipment give identical D8 routes',()=>{
 for(const seed of [0,1])for(const place of ['gym','pump'])for(const bag of ['kit','pencil']){
  const ids=route(place,bag),d5=walk(ids.slice(0,4),seed),s=walk(ids,seed);
  assert.equal(g.event(d5).place,place==='gym'?'体育馆':'泵站');assert.equal(s.day,8);
  assert.equal(g.event(s).options.some(o=>o.id==='service'),(bag==='pencil'||place==='pump')&&seed===0);
  assert.match(g.event(s).body,place==='pump'?/我叫陈建民/:/认出了/);
  const look=g.step(s,'stairs');assert.equal(look.day,8);assert.equal(look.water,s.water);assert.equal(look.end,null);
  const live=g.step(look,'retreat');assert.equal(live.day,9);assert.equal(live.water,s.water-1);
  const dead=g.step(look,'cross');assert.equal(dead.end,'collapse');assert.equal(dead.day,8);assert.equal(g.summary(dead).alive,false);
  assert.deepEqual(g.summary(dead).entries.map(h=>h.id),['stairs','cross']);assert.equal(g.event(dead),null);
  assert.throws(()=>g.step(s,'cross'));assert.deepEqual(g.restore(g.save(look)),look);
 }
});
test('old saves retain their day, terminal outcome and resources when the meaning of stairs is split',()=>{
 for(const seed of [0,1])for(const dest of ['gym','pump']){
  const old=[...route(dest),'stairs'].reduce(v2.step,v2.fresh(seed)),s=g.restore(v2.save(old));
  for(const prop of ['day','water','sanity','chaos','end','mate'])assert.equal(s[prop],old[prop]);
 }
});
test('sources of supplies and information gate late actions; declining help does not reunite companions',()=>{
 let s=walk([...route('gym'),'aisle','set']);
 for(const [id,mate] of [['bind','同行'],['assist','同行'],['flag','失联'],['wait','就医']]){
  const next=g.step(s,id);assert.equal(next.mate,mate);assert.match(g.event(next).body,{同行:/陈建民把脚/,失联:/没有找到|没人知道/,就医:/医务点/}[mate]);
  let end=['nap','bank','meal','dock','board'].reduce(g.step,next);assert.equal(end.end==='care',id==='bind'||id==='assist');
  if(id==='flag')assert.match(g.summary(end).disposition,/没有找到/);
 }
 const no=walk(['fill','ration','rest','gym','eat','stock','bench','aisle','tin']);assert.throws(()=>g.step(no,'bind'));let n=g.step(no,'wait');assert.throws(()=>g.step(n,'verify'));
 n=['nap','bank'].reduce(g.step,n);assert.throws(()=>g.step(n,'receipt'));assert.throws(()=>g.step(g.step(n,'meal'),'meet'));
});
test('every published scene and ending plate ships inside the native package',()=>{
 const dir=path.resolve(__dirname,'../wechat-miniprogram/assets/journal');
 for(const k of ['tank','bag','cloth','fork','gym','pump','water','register','store','landing','cargo','slope','watch','gauge','yard','quays','west','east','pier','inlet','relief','death','shelter','missed','solo','planner','shop','care','group','ferry','radio','family'])assert.ok(fs.statSync(path.join(dir,k+'.png')).size>1000);
});


const journeys={
  "collapse": [
    0,
    [
      "neighbor",
      "pencil",
      "rest",
      "gym",
      "serve",
      "carry",
      "bench",
      "stairs",
      "cross"
    ]
  ],
  "shelter": [
    0,
    [
      "neighbor",
      "pencil",
      "rest",
      "pump",
      "freq",
      "carry",
      "bench",
      "ledge",
      "set",
      "stay"
    ]
  ],
  "planner": [
    0,
    [
      "neighbor",
      "pencil",
      "rest",
      "gym",
      "serve",
      "carry",
      "bench",
      "ledge",
      "set",
      "flag",
      "verify",
      "labor",
      "sound",
      "chart",
      "dock",
      "board"
    ]
  ],
  "radio": [
    0,
    [
      "neighbor",
      "pencil",
      "rest",
      "gym",
      "serve",
      "carry",
      "bench",
      "ledge",
      "set",
      "flag",
      "verify",
      "labor",
      "sound",
      "chart",
      "signal",
      "tug"
    ]
  ],
  "group": [
    0,
    [
      "neighbor",
      "pencil",
      "rest",
      "gym",
      "serve",
      "carry",
      "bench",
      "ledge",
      "set",
      "flag",
      "verify",
      "labor",
      "sound",
      "meal",
      "dock",
      "board"
    ]
  ],
  "solo": [
    0,
    [
      "neighbor",
      "pencil",
      "rest",
      "gym",
      "serve",
      "carry",
      "bench",
      "ledge",
      "set",
      "flag",
      "verify",
      "labor",
      "skiff",
      "chart",
      "dock",
      "labor",
      "single"
    ]
  ],
  "care": [
    0,
    [
      "neighbor",
      "pencil",
      "rest",
      "gym",
      "serve",
      "carry",
      "bench",
      "ledge",
      "set",
      "assist",
      "labor",
      "verify",
      "sound",
      "chart",
      "dock",
      "labor",
      "board"
    ]
  ],
  "shop": [
    0,
    [
      "neighbor",
      "pencil",
      "rest",
      "gym",
      "serve",
      "carry",
      "trade",
      "ledge",
      "set",
      "flag",
      "verify",
      "sound",
      "stall",
      "dock",
      "board"
    ]
  ],
  "ferry": [
    0,
    [
      "neighbor",
      "pencil",
      "rest",
      "gym",
      "eat",
      "carry",
      "bench",
      "ledge",
      "set",
      "flag",
      "verify",
      "sound",
      "meal",
      "dock",
      "board"
    ]
  ],
  "family": [
    0,
    [
      "neighbor",
      "pencil",
      "ribbon",
      "gym",
      "serve",
      "carry",
      "ask",
      "ledge",
      "set",
      "flag",
      "verify",
      "labor",
      "sound",
      "receipt",
      "meet",
      "launch"
    ]
  ]
};
test('all ten outcomes replay with the correct place, person, fatality and terminal status',()=>{
 for(const [end,[seed,path]] of Object.entries(journeys)){
   let s=g.fresh(seed);
   for(const id of path){const before=s;s=g.step(s,id);
     if(id==='labor'&&!s.end||id==='redeem'||id==='stairs')assert.equal(s.day,before.day);
     else assert.equal(s.day,before.day+(s.end?0:1));
     if(id==='verify')assert.ok(before.radioSet);
     if(id==='receipt')assert.ok(before.registry);
     if(id==='launch')assert.ok(before.meeting&&before.receipt&&before.registry&&before.ribbon);
     if(id==='tug')assert.ok(before.berth&&before.verified&&before.radioSet);
   }
   assert.equal(s.end,end);assert.equal(g.summary(s).alive,end!=='collapse');assert.equal(g.event(s),null);
   if(!['collapse','shelter'].includes(end))assert.equal(s.day,15);
   assert.deepEqual(g.restore(g.save(s)),s);assert.throws(()=>g.step(s,'board'));
 }
});
test('joining or missing the D14 transfer changes D15 destinations, not the sailing date',()=>{
 const s=walk([...route('gym'),'aisle','tin','flag','nap','bank','meal']);
 assert.equal(s.day,14);assert.match(g.event(s).body,/明早|十五日/);
 assert.equal(g.step(s,'west').end,'shelter');
 const east=g.step(s,'dock');assert.equal(east.day,15);assert.equal(g.event(east).place,'东码头');
 assert.equal(g.step({...s,boat:true},'west').end,null);
 const missed=g.step({...s,boat:true},'west');assert.throws(()=>g.step(missed,'board'));
 assert.equal(g.step(missed,'single').end,'solo');assert.equal(g.step(missed,'shelve').end,'shelter');
});
