const test=require('node:test');
const assert=require('node:assert/strict');
const g=require('../wechat-miniprogram/utils/native-journal');
const pagePath=require.resolve('../wechat-miniprogram/pages/journal/journal');
function harness(saved,legacy,broken=false){
 let spec,modal,sheet,route;
 const app={globalData:{musicEnabled:true,run:legacy},readStorage:()=>saved,ensureMusicPlaying(){}};
 global.getApp=()=>app;global.Page=x=>spec=x;
 global.wx={setStorageSync:(k,v)=>{if(broken)throw Error('full');saved=v},showToast(){},showModal:m=>modal=m,showActionSheet:m=>sheet=m,navigateTo:m=>route=m.url,pageScrollTo(){}};
 delete require.cache[pagePath];require(pagePath);
 const page={...spec,data:{...spec.data},setData(v){Object.assign(this.data,v)}};page.onLoad();
 return {page,get saved(){return saved},get modal(){return modal},get sheet(){return sheet},get route(){return route}};
}
test('new, resume, restart and full-storage warning use separate paths',()=>{
 const h=harness(null,null);assert.equal(h.page.data.canResume,false);assert.ok(h.page.data.continueText);h.page.resume();assert.equal(h.page.data.screen,'home');
 h.page.begin();h.page.pick({currentTarget:{dataset:{id:'neighbor',turn:0}}});h.page.home();assert.equal(h.page.data.canResume,true);
 const restored=harness(h.saved,null);restored.page.resume();assert.equal(restored.page.data.day,2);assert.match(restored.page.data.note,/刘宁/);
 restored.page.home();restored.page.begin();restored.modal.success({confirm:false});assert.equal(restored.page.run.day,2);
 restored.page.begin();restored.modal.success({confirm:true});assert.equal(restored.page.run.day,1);
 const bad=harness(null,null,true);bad.page.begin();bad.page.home();assert.match(bad.modal.title,/没保存/);bad.modal.success({confirm:true});bad.page.resume();assert.equal(bad.page.data.day,1);
});
test('classic and native saves remain independently accessible; corrupt native record does not trap launch',()=>{
 const state=require('../wechat-miniprogram/utils/game-state'),q=require('../wechat-miniprogram/data/questions').questions;
 const old=state.recordChoice(state.createRun(q.length),0,q);
 const classic=harness(null,old);classic.page.resume();assert.equal(classic.route,'/pages/game/game');
 const both=harness(g.save(g.fresh()),old);both.page.resume();both.sheet.success({tapIndex:1});assert.equal(both.route,'/pages/game/game');
 const bad=harness({v:3,path:['invalid'],seed:0},old);bad.page.begin();bad.modal.success({confirm:true});assert.equal(bad.page.data.day,1);
});
test('assisting has a two-portion prerequisite, a daily ration, no invented stamina stat and an exact preview',()=>{
 for(const water of [1,2,3,7]){
 const s={...g.fresh(),day:10,water};const opt=g.event(s).options.find(o=>o.id==='assist');
 assert.equal(!!opt,water>=2);if(!opt)continue;
 const next=g.step(s,'assist'),receipt=g.settlement(s,opt);
 assert.equal(next.water,Math.max(0,water-3));assert.equal(next.sanity,s.sanity);
 assert.equal(next.water,receipt.after.water);assert.equal(next.mate,'同行');assert.equal(receipt.march,1);
 }
});

