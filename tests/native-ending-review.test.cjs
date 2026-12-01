const test=require('node:test');
const assert=require('node:assert/strict');
const g=require('../wechat-miniprogram/utils/native-journal');
const {drawPoster}=require('../wechat-miniprogram/utils/journal-poster');
const paths={
  "collapse": "neighbor pencil rest gym serve carry bench stairs cross",
  "shelter": "neighbor pencil rest pump freq carry bench ledge set stay",
  "planner": "neighbor pencil rest gym serve carry bench ledge set flag verify labor sound chart dock board",
  "radio": "neighbor pencil rest gym serve carry bench ledge set flag verify labor sound chart signal tug",
  "group": "neighbor pencil rest gym serve carry bench ledge set flag verify labor sound meal dock board",
  "solo": "neighbor pencil rest gym serve carry bench ledge set flag verify labor skiff chart dock labor single",
  "care": "neighbor pencil rest gym serve carry bench ledge set assist labor verify sound chart dock labor board",
  "shop": "neighbor pencil rest gym serve carry trade ledge set flag verify sound stall dock board",
  "ferry": "neighbor pencil rest gym eat carry bench ledge set flag verify sound meal dock board",
  "family": "neighbor pencil ribbon gym serve carry ask ledge set flag verify labor sound receipt meet launch"
};
const walk=(path,seed=0)=>path.reduce(g.step,g.fresh(seed));
function finish(injury,destination){
 const river=destination==='single'?'skiff':'bank';
 return walk(['fill','kit','ribbon','gym','eat','stock','ask','aisle','tin',injury,'nap',river,'receipt','meet',destination]);
}
function paint(s){
 const lines=[];let yMax=0;
 const ctx={fillRect(){},measureText(value){return {width:[...value].length*parseInt(this.font)}},fillText(value,x,y){assert.ok(this.measureText(value).width<=624);lines.push(value);yMax=Math.max(yMax,y)}};
 const canvas={getContext:()=>ctx};drawPoster(canvas,g.summary(s),s.day);assert.ok(yMax<canvas.height);return lines.join('');
}
test('every ending starts at day one, keeps its ID and draws the same evaluation and people on the poster',()=>{
 for(const [id,path] of Object.entries(paths)){const s=walk(path.split(' ')),saved=g.save(s),r=g.summary(s);
   assert.equal(s.end,id);assert.equal(r.alive,id!=='collapse');assert.equal(r.hidden,['radio','family'].includes(id));
   assert.equal(r.title,g.endings[id][0]);assert.match(r.assessment,/^[SABC]级 · /);
   const card=paint(s);for(const t of [r.title,r.assessment,r.headline,...r.messages])assert.ok(card.includes(t));
   let idx=-1;for(const h of r.entries){const n=s.history.indexOf(h);assert.ok(n>idx&&h.day<=s.day);idx=n;}
   assert.deepEqual(g.save(s),saved);assert.deepEqual(g.summary(g.restore(saved)),r);
 }
});
test('family reunion and the single boat preserve independent outcomes for all four injury decisions',()=>{
 for(const injury of ['bind','assist','flag','wait']){
   const family=finish(injury,'launch'),solo=finish(injury,'single'),fr=g.summary(family),sr=g.summary(solo);
   assert.equal(fr.grade,injury==='wait'?'S':'A');assert.equal(sr.grade,'B');
   assert.match(fr.body,/刘庆海/);assert.match(fr.familyStatus,/孙桂兰/);assert.match(sr.familyStatus,/不知道父女/);
   assert.ok(fr.entries.some(h=>h.id===injury));assert.ok(sr.entries.some(h=>h.id===injury));
   assert.deepEqual(fr.entries.map(h=>h.id),['ribbon','ask',injury,'receipt','meet','launch']);
 }
 const a=paint(finish('flag','single')),b=paint(finish('wait','single'));assert.notEqual(a,b);assert.ok(a.includes('仍失联'));assert.ok(b.includes('就医'));
});
test('an unfinished family search reports only the last verified lead',()=>{
 const s1=walk(paths.solo.split(' ')),s2=walk(['fill','kit','ribbon','gym','eat','stock','bench','aisle','tin','bind','nap','skiff','meal','dock','single']);
 assert.match(g.summary(s1).familyStatus,/不知道/);assert.match(g.summary(s2).familyStatus,/蓝布/);assert.ok(!g.summary(s1).entries.some(h=>h.id==='ribbon'));
 const registry=walk(['fill','kit','ribbon','gym','eat','stock','ask','aisle','tin','flag','nap','skiff','meal','dock','single']);
 assert.match(g.summary(registry).familyStatus,/签的字/);
 const receipt=walk(['fill','kit','ribbon','gym','eat','stock','ask','aisle','tin','flag','nap','skiff','receipt','dock','single']);
 assert.match(g.summary(receipt).familyStatus,/托司机/);
});
test('forced and voluntary shelter are distinct, fatal decisions never recall later days',()=>{
 const earlyRoutes=[
  [0,"collapse","C","neighbor pencil rest gym serve carry bench stairs cross"],
  [0,"shelter","B","neighbor pencil rest pump freq carry bench ledge set stay"],
  [0,"shelter","B","neighbor pencil rest gym serve carry bench ledge set assist stay"],
  [0,"shelter","B","neighbor pencil rest gym serve carry bench ledge set flag verify stay"],
  [0,"shelter","B","neighbor pencil rest gym serve carry bench ledge tin assist shift skiff stay"],
  [0,"shelter","B","neighbor pencil rest gym serve carry bench ledge set assist labor verify skiff chart stay"],
  [0,"shelter","C","neighbor kit ribbon pump freq carry ask stairs retreat set labor"],
  [0,"shelter","C","neighbor ration ribbon pump freq carry ask stairs retreat set assist labor"],
  [0,"shelter","C","neighbor pencil ribbon gym serve carry ask stairs retreat set wait shift labor"],
  [0,"shelter","C","neighbor pencil ribbon gym serve carry trade stairs retreat set wait shift skiff labor"],
  [0,"shelter","C","neighbor pencil rest pump freq carry bench stairs retreat set labor wait shift sound chart labor"],
  [0,"shelter","C","neighbor pencil rest gym serve carry bench ledge set flag verify labor sound chart west"],
  [1,"shelter","C","fill kit rest gym serve carry trade ledge set flag shift sound meal dock"]
 ];
 for(const [seed,end,grade,ids] of earlyRoutes){
 const s=walk(ids.split(" "),seed),r=g.summary(s);assert.equal(s.end,end);assert.equal(r.grade,grade);
 if(end==='shelter')assert.equal(g.art(s),['dock','west'].includes(s.history.at(-1).id)?'missed':'shelter');
 assert.ok(r.entries.every(h=>h.day<=s.day));assert.equal(r.entries.at(-1).id,s.history.at(-1).id);paint(s);}
 const base=['fill','kit','rest','gym','eat','stock','bench','aisle','tin','wait','nap','skiff','meal'];
 for(const [dock,action] of [['west','shelve'],['dock','single']]){
   const s=walk([...base,dock,action]);assert.equal(g.summary(s).grade,'B');
 }
 const death=g.summary(walk(paths.collapse.split(' ')));assert.deepEqual(death.entries.map(h=>h.id),['stairs','cross']);assert.doesNotMatch(death.body+death.familyStatus,/第十五天|医务点|上了渡轮/);
});


test('ending sharing, cancellation, restart and late poster callbacks respect the active run',()=>{
 let spec,modal,draw,preview=0;
 const app={globalData:{run:null,musicEnabled:true},ensureMusicPlaying(){}};
 global.getApp=()=>app;global.Page=p=>spec=p;
 const query={in(){return this},select(){return this},fields(){return this},exec(cb){draw=cb}};
 global.wx={showModal:m=>modal=m,createSelectorQuery:()=>query,previewImage(){preview++},pageScrollTo(){},setStorageSync(){}};
 const path=require.resolve('../wechat-miniprogram/pages/journal/journal');delete require.cache[path];require(path);
 const run=finish('wait','launch'),page={...spec,fixedSeed:0,run,data:{screen:'game'},setData(data){Object.assign(this.data,data)}};
 page.refresh();assert.match(page.onShareAppMessage().title,/爸，我妈在北街 · S级/);
 page.begin();assert.match(modal.content,/临时试玩/);modal.success({confirm:false});assert.equal(page.run,run);
 page.card();assert.ok(draw);assert.ok(page.busy);
 page.begin();modal.success({confirm:true});draw([]);
 assert.equal(page.run.day,1);assert.equal(page.run.end,null);assert.equal(preview,0);assert.equal(page.busy,false);
 assert.equal(page.onShareAppMessage().path,'/pages/journal/journal');
});
