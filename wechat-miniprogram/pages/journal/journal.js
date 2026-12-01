const game=require('../../utils/native-journal');
const {getResumeTarget}=require('../../utils/game-state');
const {questions}=require('../../data/questions');
const {drawPoster}=require('../../utils/journal-poster');
const key='survivalJournalV2';
Page({
 data:{screen:'home',pack:false},
 onLoad(query={}){this.fixedSeed=/^\d{1,10}$/.test(query.seed||'')?Number(query.seed)>>>0:null;const app=getApp();try{const data=this.fixedSeed===null?app.readStorage(key):null;if(data)this.run=game.restore(data)}catch{this.unreadable=true;wx.showToast({title:'上次的进度无法读取',icon:'none'})}this.refresh()},
 onShow(){this.refresh()},
 refresh(){const s=this.run,app=getApp(),legacy=getResumeTarget(app.globalData.run,questions.length);
 const e=s&&game.event(s),result=s&&s.end&&game.summary(s);
 const classic=this.fixedSeed===null&&legacy;
 this.setData({canResume:!!(s||classic),continueText:s&&s.end?'查看上次结局':'继续上次旅程',replay:this.fixedSeed!==null,legacy:classic,hasRun:!!s,musicEnabled:app.globalData.musicEnabled,day:s?s.day:1,
 ended:!!result,illustration:s?'/assets/journal/'+game.art(s)+'.png':'',
 title:e?e.title:'',place:e?e.place:'',body:e?e.body:'',options:e?e.options.map(o=>({id:o.id,text:o.text,hint:(this.data.pack||o.id==='assist'||o.id==='skiff')?game.settlement(s,o).hint:''})):[],
 note:s&&s.history.length?s.history[s.history.length-1].note:'',lastCost:s&&s.history.length?s.history[s.history.length-1].cost:'',turn:s?s.history.length:0,water:s?s.water:0,
 status:s?'生存（补给） '+s.water+'　社交 '+s.social+'　理智 '+s.sanity+'　混乱 '+s.chaos:'',
 inventory:s?game.inventory(s):'',result:result||null})},
 persist(){if(this.fixedSeed===null){try{wx.setStorageSync(key,game.save(this.run));this.unsaved=false;this.unreadable=false}catch{this.unsaved=true;wx.showToast({title:'未能保存，进度暂留在本页',icon:'none'})}}this.refresh()},
 begin(){const start=()=>{this.run=game.fresh(this.fixedSeed===null?Math.floor(Math.random()*4294967296):this.fixedSeed);this.setData({screen:'game',pack:false});this.persist();wx.pageScrollTo({scrollTop:0,duration:0});getApp().ensureMusicPlaying()};
 if(this.run||this.unreadable){wx.showModal({title:'重新开始？',content:this.fixedSeed===null?'开始后会替换新版旅程的本机记录。':'这次临时试玩会从第一天重新开始。',success:r=>{if(r.confirm)start()}})}else start()},
 resume(){
   const current=()=>{this.setData({screen:'game',pack:false});this.refresh();getApp().ensureMusicPlaying()};
   if(this.run&&this.data.legacy){wx.showActionSheet({itemList:['新版旅程','经典模式存档'],success:r=>r.tapIndex===0?current():this.old()});return}
   if(this.run)current();else if(this.data.legacy)this.old();
 },
 old(){wx.navigateTo({url:'/pages/'+this.data.legacy+'/'+this.data.legacy})},
 home(){const leave=()=>{this.setData({screen:'home',pack:false});this.refresh();wx.pageScrollTo({scrollTop:0,duration:0})};if(this.unsaved){wx.showModal({title:'进度还没保存',content:'回到封面仍可继续，关闭小程序可能丢失进度。',success:r=>{if(r.confirm)leave()}})}else leave()},
 toggle(){const app=getApp();app.setMusicEnabled(!app.globalData.musicEnabled);if(app.globalData.musicEnabled)app.ensureMusicPlaying();this.refresh()},
 pack(){this.setData({pack:!this.data.pack});this.refresh()},
 pick(e){if(!this.run||this.run.end||Number(e.currentTarget.dataset.turn)!==this.run.history.length)return;
 this.run=game.step(this.run,e.currentTarget.dataset.id);this.setData({pack:false});this.persist();wx.pageScrollTo({scrollTop:0,duration:0})},
 back(){const data=game.save(this.run);data.path.pop();this.run=game.restore(data);this.persist()},
 onShareAppMessage(){return {title:this.run&&this.run.end?'末日生存日志 · '+this.data.result.title+' · '+this.data.result.assessment:'末日生存日志',path:'/pages/journal/journal'}},
 card(){
   const run=this.run,result=this.data.result;
   if(this.busy||!result)return;
   const current=()=>this.run===run&&this.data.screen==='game';
   const fail=()=>{this.busy=false;if(current())wx.showToast({title:'战报未生成，请重试',icon:'none'})};
   this.busy=true;
   try{
     wx.createSelectorQuery().in(this).select('#poster').fields({node:true,size:true}).exec(rows=>{
       if(!current()){this.busy=false;return}
       try{
         const canvas=rows[0].node;
         drawPoster(canvas,result,run.day);
         wx.canvasToTempFilePath({canvas,fail,success:res=>{
           this.busy=false;
           if(current())wx.previewImage({urls:[res.tempFilePath],fail});
         }},this);
       }catch{fail()}
     });
   }catch{fail()}
 },
});


