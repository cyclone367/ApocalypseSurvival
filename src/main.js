import './style.css';
import game from '../wechat-miniprogram/utils/journal.js';
import art1 from '../wechat-miniprogram/assets/scenes/stage-1.jpg?inline';
import art2 from '../wechat-miniprogram/assets/scenes/stage-2.jpg?inline';
import art3 from '../wechat-miniprogram/assets/scenes/stage-3.jpg?inline';
import art4 from '../wechat-miniprogram/assets/scenes/stage-4.jpg?inline';
import sound from '../wechat-miniprogram/assets/audio/background.mp3?inline';
const art=[art1,art2,art3,art4],root=document.querySelector('#app'),audio=new Audio(sound);
audio.loop=true; audio.volume=.28;
const key='apocalypse.journal.v2';
let run,screen='home',details=false,music=true,warning='';
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function write(k,v){try{localStorage.setItem(k,v)}catch{warning='设备无法存档，本次仍可继续。'}}
try{if(read(key))run=game.restore(JSON.parse(read(key)))}catch{warning='旧记录无法读取，可以重新开始。'}
music=read('journal.music')!=='off';
function play(){if(music)audio.play().catch(()=>{});else audio.pause();}
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();else if(screen!=='home')play()});
function button(action,label,kind=''){return '<button class="'+kind+'" data-act="'+action+'">'+label+'</button>'}
const stage=d=>art[d<=3?0:d<=7?1:d<=11?2:3];
function render(){
 let html='';
 if(screen==='home'){
 html='<section class="cover"><img alt="" src="'+art1+'"><div class="covertext"><h1>末日生存日志</h1><p>河水还在涨。天亮以前，找条出城的路。</p>'+button('new','开始游戏','primary')+(run?button('resume',run.end?'查看上次结局':'继续游戏 · 第 '+run.day+' 天'):'')+button('music','音乐'+(music?'开':'关'),'quiet')+'</div></section>';
 }else if(!run.end){
 const e=game.event(run),prev=run.history.at(-1);
 html='<header>'+button('home','‹ 封面','quiet')+'<span>第 '+run.day+' 天 · '+e.place+'</span>'+button('pack','背包','quiet')+'</header><img class="strip" src="'+stage(run.day)+'" alt=""><article>'+(prev?'<small>'+prev.note+'</small>':'')+'<h2>'+e.title+'</h2><p>'+e.body+'</p>'+(details?'<aside>生存（口粮） '+run.water+'　社交 '+run.social+'　理智 '+run.sanity+'　混乱 '+run.chaos+'<br>'+game.inventory(run)+'</aside>':'')+(run.water<=2?'<small class="risk">口粮剩 '+run.water+' 份，耗尽后须停下来找补给。</small>':'')+'<div>'+e.options.map(o=>button('pick:'+o.id,o.text)).join('')+'</div>'+(prev?button('back','撤回上一步','quiet'):'')+'</article>';
 }else{
 const result=game.summary(run);
 html='<img class="strip endart" src="'+stage(run.day)+'" alt=""><article><small>第 '+run.day+' 天 · '+(result.hidden?'隐藏日志':'日志终章')+'</small><h1>'+result.title+'</h1><p>'+result.body+'</p><ol>'+result.entries.map(h=>'<li>第 '+h.day+' 天　'+h.note+'</li>').join('')+'</ol>'+button('share','生成战报','primary')+button('copy','复制文字战报')+button('home','回封面')+'<div id="poster"></div><footer>音乐《Snowland Town》 · Matthew Pablo · CC BY 3.0</footer></article>';
 }
 root.innerHTML=html+(warning?'<aside>'+warning+'</aside>':'');window.scrollTo(0,0);
}
async function poster(){
 const s=game.summary(run),c=document.createElement('canvas');c.width=720;c.height=840;
 const ctx=c.getContext('2d'),im=new Image();im.src=stage(run.day);await im.decode();
 ctx.fillStyle='#18231f';ctx.fillRect(0,0,720,840);ctx.drawImage(im,0,0,720,330);
 ctx.fillStyle='#e7d9b8';ctx.font='28px sans-serif';ctx.fillText('末日生存日志',42,390);ctx.font='bold 48px serif';ctx.fillText(s.title,42,474);
 ctx.font='28px sans-serif';ctx.fillText('第 '+run.day+' 天',42,538);let y=610;
 for(const entry of s.entries){ctx.font='24px sans-serif';ctx.fillText(entry.text,42,y,635);y+=54;}
 const a=document.createElement('a');a.href=c.toDataURL();a.download=s.title+'.png';a.textContent='保存战报图片';const preview=new Image();preview.src=a.href;preview.alt='结局战报';document.querySelector('#poster').replaceChildren(preview,a);preview.scrollIntoView();
}
root.onclick=async e=>{
 const a=e.target.closest('button')?.dataset.act;if(!a)return;
 if(a==='music'){music=!music;write('journal.music',music?'on':'off');play();}
 if(a==='new'){if(run&&!run.end&&!confirm('开始新日志会替换这次进度。继续吗？'))return;const fixed=new URLSearchParams(location.hash.slice(1)).get('seed');run=game.fresh(fixed!==null&&/^\d{1,10}$/.test(fixed)?Number(fixed):Math.floor(Math.random()*4294967296));screen='game';details=false;play();}
 if(a==='resume'){screen='game';play();}
 if(a==='home'){screen='home';details=false;}
 if(a==='pack')details=!details;
 if(a.startsWith('pick:')){run=game.step(run,a.slice(5));details=false;}
 if(a==='back'){const data=game.save(run);data.path.pop();run=game.restore(data);}
 if(a==='copy'){const r=game.summary(run);const msg='《末日生存日志》第 '+run.day+' 天 · '+r.title+'\n'+r.entries.map(h=>h.note).join('\n');try{await navigator.clipboard.writeText(msg);warning='文字战报已复制。'}catch{prompt('复制这段战报',msg)}render();return;}
 if(a==='share'){try{await poster()}catch{warning='图片未生成，请再试一次。';render()}return;}
 if(run)write(key,JSON.stringify(game.save(run)));render();
};
render();

