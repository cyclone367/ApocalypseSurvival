const assert=require('node:assert/strict');
const game=require('../wechat-miniprogram/utils/journal.js');
const policies={
 random:[],cautious:['rest','dry','aisle','wait','bank','dock','board','labor'],
 risk:['stairs','sound','dock'],helper:['neighbor','ribbon','aisle','serve','carry','ask','assist','bind','meet','launch','board','redeem'],
 resource:['fill','aisle','ration','gym','eat','stock','trade','tin','bank','stall','dock','board','labor'],
 explore:['pump','freq','ribbon','ask','ledge','set','verify','receipt','signal','tug','labor'],
 calm:['pencil','rest','sleep','aisle','nap','bank','dock','board','labor'],
 informed:['fill','pencil','rest','gym','eat','stock','bench','aisle','tin','wait','nap','bank','meal','board','labor'],first:[],last:[]
};
function simulate(n=500){
 const witness={},counts={},visited=new Set();let randomState=717123;
 function draw(){randomState=(Math.imul(randomState,1664525)+1013904223)>>>0;return randomState/4294967296}
 for(const [policy,prefs] of Object.entries(policies)){
  const totals=counts[policy]={};
  for(let i=0;i<n;i++){
   let s=game.fresh(i);
   while(!s.end){
    visited.add(s.day);const e=game.event(s),opts=e.options;
    assert.ok(opts.length>=2&&opts.length<=4);assert.equal(new Set(opts.map(o=>o.id)).size,opts.length);
    if(s.day===5&&s.water>0)assert.equal(e.place,s.route);
    if(opts.some(o=>o.id==='bind'))assert.equal(s.kit,true);
    const preferred=(policy==='informed'&&s.day===14?opts.find(o=>o.effect.ticket):null)||prefs.map(id=>opts.find(o=>o.id===id)).find(Boolean);
    const o=policy==='first'?opts[0]:policy==='last'?opts.at(-1):preferred||opts[Math.floor(draw()*opts.length)];
    s=game.step(s,o.id);
    for(const [key,max] of [['water',10],['social',8],['sanity',8],['chaos',8]])assert.ok(s[key]>=0&&s[key]<=max);
    assert.ok(s.day<=15&&s.history.length<=30);
   }
   totals[s.end]=(totals[s.end]||0)+1;
   if(!witness[s.end]||(s.end==='shelter'&&s.day<game.restore(witness.shelter).day))witness[s.end]=game.save(s);
  }
 }
 return {witness,counts,visited};
}
module.exports={simulate};
if(require.main===module){const {counts,witness}=simulate();console.log(JSON.stringify({counts,witness},null,2))}


