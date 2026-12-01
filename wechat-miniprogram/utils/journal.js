/* The browser adapter uses the same source through the Vite transform. */
const endings = {
  collapse: ['塌下去的楼梯','楼板在第二步断开了。楼下的人听见响声，赶来时只看见封住过道的水泥。'],
  shelter: ['留在岸上','你把名字写在沿途收容点的登记簿上。今天走不到码头了。'],
  solo: ['一个人的航线','你解开小艇的缆绳。等大船排完队，你已经划到了对岸的芦苇边。'],
  planner: ['领航员','你把量过的水深报给船头。船身擦着浅滩过去，竹竿只在最后碰了一下底。'],
  shop: ['桥头的小铺','最后一拨人换走了你的干粮。你把空木箱一扣，坐上了船。'],
  care: ['两个人的船票','阿满把拐杖递上甲板，再抓住你的手。船工在名单上勾了两笔。'],
  group: ['点名的人','船工朝你伸出笔。你按手里的轮班簿点名，听见最后一声“到”才上船。'],
  ferry: ['末班渡轮','你挤进舱门，靠着一捆湿缆绳坐下。对岸的街灯从船窗边一盏一盏经过。'],
  radio: ['夜班的呼号','拖轮贴着旧栈桥靠岸。耳机里那人摘下帽子，和你对上了最后一遍呼号。'],
  family: ['漏掉的那一户','维修艇拐进支渠。小麦看见父亲挥的蓝布，先喊了一声，才想起来把船缆递过去。']
};
function choice(id,text,note,effect={},need){ return {id,text,note,effect,need:arguments.length<5 || Boolean(need)}; }
const scene = (place,title,body,options)=>({place,title,body,options:options.filter(o=>o.need)});
const days = [
 s=>scene('筒子楼','水过了第一阶','楼下的水没过了台阶。房东挨家敲门，说楼里的水箱只够再开十分钟。',[
 choice('fill','把空瓶都灌满','你拧紧第三只瓶盖时，龙头咳了一声。',{water:3}),
 choice('neighbor','帮隔壁小麦提桶','小麦腾出一只手，把楼道钥匙借给了你。',{social:2,neighbor:true})]),
 s=>scene('筒子楼','最后一格背包','冰箱的嗡鸣停了。你把楼梯口的背包装到只剩一个侧袋。',[
 choice('ration','塞进两袋干粮','拉链合上，侧袋鼓出一块。',{water:3}),
 choice('kit','带上家里的弹力绷带','你把绷带塞在最外层。',{kit:true}),
 choice('pencil','带走防水笔和旧街图','你先在图上圈出了渡口。',{map:true,sanity:2})]),
 s=>scene('楼梯口','一张蓝布条',s.neighbor?'小麦在等你还钥匙。她爸守着支渠闸口，两天没回信。她剪下一截他工装上的蓝布。':'隔壁的小麦蹲在楼梯上，把蓝布剪成条。她想去找守闸的父亲，楼下的水还在涨。',[
 choice('ribbon','接下布条，答应沿途打听','小麦把“东闸刘师傅”写在布边。',{ribbon:true,social:1}),
 choice('rest','先找间干屋歇脚','你脱下湿鞋，靠着门框睡了两个钟头。',{sanity:3})]),
 s=>scene('北街岔口','路在这里分开','篮球馆的门开着，门口有人分粥。另一条路通往泵站，站长在找能替他守一班夜的人。',[
 choice('gym','进体育馆，领一张铺位号','木地板上用胶带划出了铺位。',{route:'体育馆',water:2}),
 choice('pump','去泵站换夜班','站长挪开一把椅子，把一张防水街图塞给你。',{route:'泵站',sanity:-1,map:true})]),
 s=>s.route==='体育馆'?scene(s.route,'半锅小米粥','配餐员阿满把勺子搁在锅沿。“我去卸货。你替我盛一会儿，还是先吃？”',[
 choice('serve','替阿满分粥','他回来时给你留了一张轮班表。',{roster:true,social:2}),
 choice('eat','领自己的份，留半份明早吃','饭盒裹进毛巾，还温着。',{water:3})]):
 scene(s.route,'值班房漏雨','雨水正从窗缝滴到交接簿上。站长去关闸，桌上还压着一张旧栈桥的频率表。',[
 choice('freq','把频率表抄在袖口','你抄下“拖三”，末尾的数字已经洇开。',{freq:true}),
 choice('dry','拿桶接漏水，晾干交接簿','站长回来，把自己的晚饭匀给你一半。',{water:2,social:1})]),
 s=>scene(s.route,'送水的小车',s.route+'的取水点贴了通知，下一段路没有饭棚。水车只等到中午。',[
 choice('stock','排队补足水和干粮','你把新领的口粮压在包底。',{water:4}),
 choice('carry','替送水员推车到街尾','送水员记住了你的名字，约好没水就找他的车。',{credit:true,social:2,sanity:-1}),
 choice('sleep','留在干处睡一觉','你醒时雨停了，车已经走了。',{sanity:3})]),
 s=>scene('北街登记棚','晒在绳上的名单',s.route==='体育馆'?'离开球馆后，你沿着领粥队伍走到街尾。登记员正把泡湿的名册一张张晾起来。':'泵站交了班，你从堤背绕到登记棚。登记员把闸工的名字另夹在一摞纸里。',[
 choice('ask','用蓝布条核对东闸名册','东闸刘师傅的名字旁画着一艘维修艇。登记员说，箱号比姓名好找。',{registry:true},s.ribbon),
 choice('trade','帮登记员开个交换摊','你换到两份口粮，还留着半本空白收据。',{trader:true,water:2}),
 choice('bench','在棚下烘干衣服','守夜人把火盆往你这边推了推。',{sanity:2})]),
 s=>scene('旧百货','半截楼梯','码头的路被水截断，得从百货底层穿过去。阿满也在门口等水退。楼梯已经断了一截，上方还在掉混凝土块。',[
 choice('aisle','从一楼绕，沿货架摸出去','阿满举着应急灯，在另一头照你的脚。',{sanity:-1}),
 choice('ledge','走外廊，沿途标记水深','你量了几处积水，把最浅的地方刻在柱子上。',{survey:true,chaos:2}),
 choice('stairs',s.map&&s.seed%2===0?'按街图绕到楼梯背面，走外侧检修梯':'踩上断梯抢时间（楼板会塌，有致命危险）',s.map&&s.seed%2===0?'检修梯的门高出水面半尺。你在门框上划下水位。':'脚下的楼板整块翻了下去。',s.map&&s.seed%2===0?{survey:true,chaos:1}:{end:'collapse'})]),
 s=>scene('卸货口','被水顶住的门','你和阿满在卸货口会合。柜台下有一箱饼干，墙上的船用电台还亮着。门顶多撑一会儿就得换人。',[
 choice('tin','先取饼干，再把门撑住','纸箱底烂了，好在里面的小袋还是干的。',{water:4}),
 choice('set','卸下电台，连电池一起带走',s.freq?'调到袖口的频率，有人回了半句“拖三”。':'旋钮上刻着“拖三”。试音时，河面传来两声短响。',{radioSet:true,chaos:1})]),
 s=>scene('堤下','阿满的鞋带','阿满在湿石坡上滑了一跤。脚踝肿起来，他一声不吭地把鞋带松开。天黑前，你还得走三里。',[
 choice('bind','用带来的绷带固定，陪他慢慢走','绷带用完了。阿满靠着你的肩，挪到了堤顶。',{kit:false,mate:'同行',social:2},s.kit),
 choice('assist','分一份口粮，扶他走到堤顶','你们分完一份口粮才上坡。他捡了根树枝当拐杖。',{water:-2,mate:'同行',social:2},s.water>=2),
 choice('flag','留下方向标，先去找接应','你在路柱上划了箭头。再回头时，石坡已被芦苇挡住。',{mate:'失联'}),
 choice('wait','一起等巡堤车','天快亮时车才来。阿满被送去了上游医务点。',{mate:'就医',sanity:-2})]),
 s=>scene('堤顶岗亭','夜里谁值班',({同行:'阿满把脚搁在板凳上，替你守着背包。',失联:'接应的人沿箭头找过，只带回来一只空手套。',就医:'巡堤车捎来口信，阿满已经在上游夹好了板。'})[s.mate]+' 岗亭墙上贴着今晚的通联时刻。',[
 choice('verify','用电台核对拖轮呼号','对方补全了频率，约你十四日到旧栈桥试灯。',{verified:true},s.radioSet&&(s.freq||s.sanity>=3)),
 choice('shift','接第二班岗，记下渡客姓名','抄完最后一个名字，你吹熄了值班灯。',{roster:true,social:1,sanity:-1}),
 choice('nap','请岗亭叫早，合眼歇一班','起床时你的手已经不抖了。',{sanity:3})]),
 s=>scene('沿河便道','河边的白线',s.seed%2?'今晨水位盖过了白线。沿堤走要绕远，短路上的木排只能载一个轻装的人。':'今晨白线露出一掌宽。浅滩可以量，沿堤的路则有小贩卖饼。',[
 choice('bank','沿堤走，顺路补口粮','出摊的人给你包了两张饼。',{water:3}),
 choice('sound',s.map?'对着旧街图标出浅滩':'下到水边量深浅','你把两处看似平坦的深坑标在岸上。',{survey:true,chaos:s.map?0:s.seed%2?3:1,sanity:-1}),
 choice('skiff','用一份口粮换一把小艇钥匙','钥匙牌写着“西泊位，限一人”。',{boat:true,water:-1},s.water>=1)]),
 s=>scene('货场','带铅封的箱子','货场工把几只防水箱排在墙根。一个箱盖上印着东闸的维修编号，旁边是今天能领的补给。',[
 choice('receipt','按名册上的箱号找回执','箱底有刘师傅的签收联，背面写着“十五日支渠接小麦”。你托货场工给登记棚带了信。',{receipt:true},s.registry),
 choice('stall','替货场看摊，收好换货的票根','收摊后，工人把剩下的口粮和账册都交给了你。',{shop:true,water:3},s.trader),
 choice('meal','领补给，到货棚背风处吃饭','锅盖一开，你蹲在屋檐下，一直吃到碗底露出来。',{water:3}),
 choice('charter','替船工搬完锚链，借小艇钥匙','船工把西泊位的钥匙交给你，只许载一个人。',{boat:true,sanity:-2},!s.survey),
 choice('chart','和船工核对浅滩标记','他认得那两根柱子，把次日靠岸的水尺交给了你。',{pilot:true},s.survey)]),
 s=>{
   const west=s.seed%2===1;
   const crossing=(s.survey||s.roster&&s.social>=2)&&s.chaos<3;
   function quay(id,name,correct){
     if(correct)return choice(id,'到'+name+'排队登船','船工撕下登船联，把号码念给你听。',{landing:name,ticket:true});
     if(crossing)return choice(id,'先去'+name+'帮忙，再搭接驳车','换班车捎上了你。等你赶到登船口，天已经黑了。',{landing:west?'西泊位':'东码头',sanity:-2,social:1});
     if(s.boat)return choice(id,'留在'+name+'送行，再取西泊位的小艇','大船开了。小艇钥匙还在，你沿着堤路往西走。',{landing:'西泊位',missed:true});
     return choice(id,'留在'+name+'照应没赶上的人（会错过撤离）','你把候船室的折椅搬进收容点。隔岸响了三声汽笛。',{end:'shelter',missed:true});
   }
   const board=west?'今晚满潮，大船改靠西泊位，东码头停航。':'水位落到黄线以下，大船改靠东码头，西泊位停航。';
   return scene('码头外街','换了泊位',board+(crossing?'接驳车认得量水或值班的人，你也可以搭一程。':s.boat?'大船收班后，你还有那把小艇钥匙。':s.chaos>=3?'一路湿滑，你的腿磕肿了，赶不上两处之间的接驳车。':'两处隔着一道支渠，步行只能赶上一处。'),[
    quay('dock','东码头',!west),quay('west','西泊位',west),
    choice('signal','在旧栈桥按约试灯','拖轮回了两短一长。船工说，明早可以从这里登船，也可以搭他的便车去渡口。',{berth:true,landing:'旧栈桥'},s.verified),
    choice('meet','去支渠口等小麦','小麦提着铁桶来了。货场工开车送你们到维修艇旁，答应明早顺路送渡客。',{meeting:true,landing:'支渠口'},s.receipt)
   ]);
 }, s=>scene(s.landing||'渡口','解缆以前',s.missed?'末班渡轮的尾灯已经很远。西泊位的小艇还拴在原处，收容点的灯也亮着。':s.mate==='同行'?'阿满扶着栏杆等你。小船只能坐一个人，大船还在放人上去。':'渡轮已经开始收跳板了。岸边有人替最后几位乘客拎包。',[
 choice('board',s.mate==='同行'?'扶阿满上渡轮':'登上末班渡轮','你把最后一只包递过舷窗。',{end:'ordinary'},!s.missed),
 choice('shelve','把钥匙交回船棚，住进岸边收容点','船棚的人收下钥匙，给你指了收容点的门。',{end:'shelter'},s.missed),
 choice('single',s.boat?'去西泊位，独自划船':'留在岸边收容点，等下一班','你沿着河岸走出了候船队。',{end:s.boat?'solo':'shelter'}),
 choice('tug','按试灯的约定，登上拖轮','你在旧栈桥喊了一声“拖三”。',{end:'radio'},s.berth),
 choice('launch','陪小麦乘维修艇进支渠','蓝布在船头展开，小麦伸手扶住了你。',{end:'family'},s.meeting)])
];
function fresh(seed=0){
 return {v:2,seed:seed>>>0,day:1,water:6,social:0,sanity:4,chaos:0,route:'筒子楼',mate:'未遇',history:[],end:null};
}
function event(s){
 if(s.end)return null;
 if(s.water===0&&!s.relief)return scene('沿途收容点','背包见底了','你摸到最后一只空袋。前面还有半天的路，收容点今天封门前还收人。',[
 choice('stay','登记住下，结束这段撤离路','你把空背包挂在了铺位旁。',{end:'shelter'}),
 choice('labor',s.sanity>=2?'替棚主卸货，换口粮再走':'试搬货袋（已经脱力，只能留站休养）',s.sanity>=2?'你花掉半天卸货，领到四份口粮。':'袋子刚离地就滑了下去。棚主带你到收容点歇脚。',s.sanity>=2?{water:4,sanity:-2,relief:true}:{end:'shelter'}),
 choice('redeem','请送水员兑现那一车的人情','送水员认出你，把一包口粮搁在你脚边。',{water:5,credit:false,relief:true},s.credit)]);
 const current=days[s.day-1](s);
 // A journal seed fixes presentation and water level for every replay.
 const offset=((Math.imul(s.seed ^ s.day,2654435761)>>>8) % current.options.length);
 current.options=current.options.slice(offset).concat(current.options.slice(0,offset));
 return current;
}
function step(s,id){
 const e=event(s),o=e&&e.options.find(item=>item.id===id);
 if(!o)throw Error('这一步不在当前路线上');
 const costs=[3,5,6,7,8,9,10,11,12,13,14];
 const relief=o.effect.relief===true;
 const burn=!relief&&costs.includes(s.day)?1:0;
 const next={...s,...o.effect,history:[...s.history,{day:s.day,id,text:o.text,note:o.note,place:e.place}]};
 for(const [key,max] of [['water',10],['social',8],['sanity',8],['chaos',8]])
   next[key]=Math.max(0,Math.min(max,s[key]+(o.effect[key]||0)-(key==='water'?burn:0)));
 if(next.end==='ordinary')next.end=s.mate==='同行'?'care':s.pilot?'planner':s.shop?'shop':s.roster&&s.social>=2?'group':'ferry';
 
 if(!next.end&&!relief){next.day++;next.relief=false;}
 return next;
}
function save(s){return {v:2,seed:s.seed,path:s.history.map(h=>h.id)};}
function restore(data){
 if(!data||data.v!==2||!Number.isInteger(data.seed)||data.seed<0||data.seed>4294967295||!Array.isArray(data.path)||data.path.length>30)throw Error('存档无效');
 return data.path.reduce(step,fresh(data.seed));
}
function summary(s){
 const [title,copy]=endings[s.end];
 const parting=s.day===15&&s.mate==='同行'&&s.end!=='care'?'临分开前，你陪阿满在大船入口办了登记。':''; const body=copy;
 return {title,body:s.end==='shelter'&&s.missed?'末班船的灯渐渐远了。你在收容点登记，和留在岸上的人一起等下一次通知。':s.end==='shelter'&&s.day===15?'你转进岸边的收容点。登记员给你一枚床号，渡轮在窗外开走了。':parting+body,hidden:['radio','family'].includes(s.end),entries:s.history.filter(h=>[4,10].includes(h.day)&&!['labor','redeem','stay'].includes(h.id)).concat(s.history.slice(-1)).filter((h,i,a)=>a.indexOf(h)===i)};
}
function inventory(s){
 const items=[[s.kit,'绷带'],[s.map,'旧街图'],[s.ribbon,'蓝布'],[s.roster,'轮班簿'],[s.radioSet,'电台'],[s.boat,'艇钥匙'],[s.receipt,'签收联']].filter(pair=>pair[0]).map(pair=>pair[1]);
 return '随身物品　'+(items.join('、')||'背包里只有日用品');
}
module.exports={inventory,fresh,event,step,save,restore,summary,endings};








