const {endings,summary}=require('./journal-ending');
function choice(id,text,note,effect={},need){return {id,text,note,effect,need:arguments.length<5||Boolean(need)};}
const scene=(place,title,body,options)=>({place,title,body,options:options.filter(o=>o.need)});
const days=[
 s=>scene('筒子楼','一楼门口进水了','房东赵桂芳挨家喊：“再过十分钟就停水了，有空瓶的赶紧接！”邻居刘宁正扶母亲孙桂兰上楼。她回头看了一眼，刚接满的那桶水还在楼梯底下。',[
 choice('fill','回屋把空瓶接满','停水前，你接满了三瓶水。',{water:3}),
 choice('neighbor','帮刘宁把水提上楼','你接过水桶。刘宁扶母亲上了二楼，回头跟你说了声谢谢。',{social:2,neighbor:true})]),
 s=>scene('筒子楼','明早要搬走','夜里停了电。房东通知大家，明早往北街撤。水和吃的已经装好，包里还腾得出一个侧袋。',[
 choice('ration','再装几包干粮','你把三份干粮塞进侧袋，拉好了拉链。',{water:3}),
 choice('kit','带上家里的弹力绷带','你把绷带放在侧袋，伸手就能拿到。',{kit:true}),
 choice('pencil','带上街区地图和铅笔','你在图上圈出渡口。旧百货后墙有架铁梯，图上也标着。',{map:true,sanity:2})]),
 s=>scene('楼梯口','替邻居打听个人', (s.neighbor?'临走前，刘宁从你帮她提上楼的桶里舀了杯水，递给母亲。':'临走前，你在楼梯口碰见刘宁。她母亲坐在包袱上等她。')+'刘宁叫住你：“我爸叫刘庆海，在东闸值班。我得送我妈去北街登记。你要是碰见闸上的人，能帮我问问他在哪儿吗？”她把父亲的名字写在一条蓝布上。',[
 choice('ribbon','收下布条，答应帮她问问','刘宁说，她和母亲会留在北街登记棚。有消息可以往那儿捎。',{ribbon:true,social:1}),
 choice('rest','告诉刘宁自己得先歇会儿','“那你歇着，我自己去问。”刘宁收好布条。你脱下湿鞋，坐了一会儿才走。',{sanity:3})]),
 s=>scene('北街岔口','今晚住哪儿','北街的体育馆在发粥，馆里能过夜。泵站站长邵明也在路口找人：“我们缺个值夜班的。你要是能来，值班室有床。”',[
 choice('gym','去体育馆领粥，找个铺位','你领了粥和随餐发的干粮，按号码找到了铺位。',{route:'体育馆',water:2}),
 choice('pump','去泵站值一晚夜班','邵站长把巡检图交给你，顺手指出旧百货后墙的铁梯。你值了夜班，没睡踏实。',{route:'泵站',sanity:-1,map:true})]),
 s=>s.route==='体育馆'?scene(s.route,'粥摊要换个人','给体育馆送饭的陈建民把勺子搁下：“后门又来一车米，我得去卸。你能帮我盛一会儿吗？要赶路就先领饭。”',[
 choice('serve','接过勺子，替陈建民盛粥','陈建民回来，把你的名字记进值班簿。他托你把簿子送到堤顶岗亭。',{roster:true,social:2}),
 choice('eat','先领饭，把发的干粮带走','你吃完粥，收好接下来路上吃的三份干粮。',{water:3})]):
 scene(s.route,'值班室漏雨了','邵站长出去关闸了。窗缝往里滴水，桌上摊着交接簿。墙上还贴着旧栈桥船队的联络频率，桌角有纸笔。',[
 choice('freq','抄下拖轮的联络频率','你把“拖三”的频率和夜间通话时间写在纸上，收进衣袋。',{freq:true}),
 choice('dry','挪开交接簿，用桶接水','站长回来时，簿子已经晾干了。他给你留了两份路上吃的。',{water:2,social:1})]),
 s=>scene(s.route,'补给车要走了','补给车停在'+s.route+'门口。司机赵磊看了眼手表：“要领东西的过来吧，我还得往北街送一趟。”车旁的小推车上还摞着几箱水。',[
 choice('stock','排队领水和干粮','你领到四份补给，收进了背包。',{water:4}),
 choice('carry','帮司机把几箱水推到街口','赵磊给你一张补给券：“哪天吃的不够，拿这个去沿路的补给棚换。”',{credit:true,social:2,sanity:-1}),
 choice('sleep','找个干燥的地方补觉','睡醒后，你精神好多了。补给车已经开走了。',{sanity:3})]),
 s=>scene('北街登记棚','东闸送来了领料单',(s.route==='体育馆'?'你从体育馆沿北街走到登记棚。':'你在泵站交了班，从堤后绕到登记棚。')+'登记员王芳正在晾东闸送来的领料单。棚子另一头，有人喊她过去帮忙登记换东西的人。',[
 choice('ask','拿布条请王芳查刘庆海的名字','王芳找到了刘庆海签过字的单子，把维修箱的编号抄给你：“码头货场留着收条，照这个号找。”',{registry:true},s.ribbon),
 choice('trade','替王芳照看换东西的摊子','你帮大家把换走的东西记清楚。收摊时，你分到了两份口粮，还带走一本空白账册。',{trader:true,water:2}),
 choice('bench','留在火盆边烘衣服','外套里外都烘干了。再穿上时，你总算暖和过来。',{sanity:2})]),
 s=>{
 const service=s.map&&s.seed%2===0;
 const intro=s.route==='体育馆'?'你认出了推车的陈建民。他把送饭时用的手电从车把上摘下来。':'推车的人朝你招手：“我叫陈建民，给体育馆送饭的。正门淹了，咱们从后门出去。”他打开了车把上的手电。';
 return scene('旧百货','穿过旧百货','旧百货紧挨着渡轮要过的那片浅滩，从后门出去就是堤道。'+intro+'一楼的水能蹚过去，也能绕外廊。楼梯上不断有碎石掉下来。'+(service?'你对照地图看了看，后墙铁梯的入口还露在水面上。':s.map?'地图上标的后墙铁梯已经被水淹了。':''),[
 choice('aisle','扶着货架，从一楼蹚过去','陈建民在出口举着手电，等你走过最后一排货架。',{sanity:-1}),
 choice('ledge','绕外廊走，记下浅滩水尺的读数','你沿着外廊走，抄下浅滩几根水尺的读数。陈建民先去了后门的卸货口。',{survey:true,chaos:2}),
 choice('stairs','到楼梯平台看看路通不通','站到平台边上，你才看清：前面那块楼板底下已经没了支撑。',{inspecting:true}),
 choice('service','沿地图上标的后墙铁梯走','铁梯固定在外墙上。你从另一头下到卸货口，把浅滩水尺上的读数也记了下来。',{survey:true,chaos:1},service)]);
 },
 s=>scene('卸货口','水快漫进仓库了','后门堆着救援队卸下的东西，一箱饼干旁放着一部还能用的对讲机。水已经漫过门槛。陈建民撑着门催你：“挑一样带走吧，这门我快拉不住了。”',[
 choice('tin','拿几包饼干塞进背包','纸箱底湿了，里面的饼干还有四包是干的。你装好就出了门。',{water:4}),
 choice('set','拿上对讲机，出门试一下',s.freq?'你照纸条调好频率，喇叭里传来一声“拖三收到”。':'对讲机背面贴着船队的标签。你转了一圈旋钮，还没听清有人说话。',{radioSet:true,chaos:1})]),
 s=>scene('堤下','陈建民崴了脚','上堤时，陈建民脚下一滑，坐在石坡上。他解开鞋带：“脚肿了，得缓缓。”他从坡边捡了根树枝当拐杖。堤顶岗亭还有三里路，巡堤车要到天亮才来。',[
 choice('bind','拿绷带帮他固定脚踝，扶他上堤','你用完了带来的绷带。陈建民一手拄着树枝，一手搭着你的肩，和你走到了岗亭。',{kit:false,mate:'同行',social:2},s.kit),
 choice('assist','给陈建民两份干粮，等他歇过来再扶他上堤','陈建民坐着吃了一份，把另一份装进口袋。等他缓过劲来，你扶他走完了上坡路。',{water:-2,mate:'同行',social:2},s.water>=2),
 choice('flag','请他原地等，你先去岗亭叫人','你在路柱上划了个箭头。到了岗亭，你请值班员带人去那段石坡接陈建民。',{mate:'失联'}),
 choice('wait','留下陪他等巡堤车','你们在坡边等了一夜。天亮时，巡堤车把陈建民送去了上游医务点。',{mate:'就医',sanity:-2})]),
 s=>scene('堤顶岗亭','堤顶的夜班',({同行:'陈建民把脚架在凳子上，帮你看着背包。',失联:'接应的人顺着箭头找到了石坡，却没有找到陈建民。',就医:'上游医务点捎来消息：陈建民的脚踝已经固定好了，还要留几天。'})[s.mate]+(s.history.some(h=>h.id==='serve')?'你把体育馆托带的值班簿送到了岗亭。':'')+(s.radioSet?' 值班员韩勇指了指通话表：“今晚船队开机。你有对讲机，可以试试。”'+(s.freq?'你还留着泵站的频率记录。':s.sanity>=3?'纸上有几个数字模糊了，你还有精神逐个频道试。':'你已经困得睁不开眼，纸上的频率也看不清了。'):' 值班员韩勇正在排夜班：“你要是还能撑一班，就帮我记一下过堤的人。累了就睡。”'),[
 choice('verify','用对讲机联系拖轮','对方自报“拖三”，约你第十四天晚上在旧栈桥碰头：“我们闪两短一长，你照样回信号就行。”',{verified:true},s.radioSet&&(s.freq||s.sanity>=3)),
 choice('shift','替韩勇值一班，登记过堤的人','你守到换班，把登记好的名单收进了值班簿。',{roster:true,social:1,sanity:-1}),
 choice('nap','请韩勇换班时叫醒你，先睡一觉','轮到韩勇交班时，你已经踏实睡了几个钟头。',{sanity:3})]),
 s=>scene('沿河便道','河边的水位线',(s.seed%2?'今天水涨过了岸上的白线。':'白线露在水面上方，水位比昨天低了。')+'船工钱海生正在收测深杆。堤上能领干粮，岸边还能再量一段。钱师傅说，西泊位有条单人艇，他可以把钥匙留给你。',[
 choice('bank','沿堤走，去补给摊领干粮','你把领来的三份干粮放进包里，继续往货场走。',{water:3}),
 choice('sound',s.map?'照着地图量一段浅滩':'借测深杆量一段浅滩','你试出了两处深坑，把位置指给钱师傅看。',{survey:true,chaos:s.map?0:s.seed%2?3:1,sanity:-1}),
 choice('skiff','用一份干粮租下西泊位的小艇','钱师傅收下干粮，把钥匙递给你：“西泊位，只能坐一个人。”',{boat:true,water:-1},s.water>=1)]),
 s=>scene('码头货场','货场的值班室','便道走到底就是货场。值班员潘杰正在整理维修箱的收条。窗外一边在发饭，一边有人拿票换东西。钱师傅也到了，正在桌上铺航道图。',[
 choice('receipt','请潘杰按箱号查刘庆海的收条','潘杰把收条副本递给你，上面写着十五日有维修艇回东闸。你托回北街的司机给刘宁带话，请她在十四日晚来支渠口。',{receipt:true},s.registry),
 choice('stall','用摊上领的账册，替货场登记物资','你把当天的收支记清楚，领了三份口粮。潘杰托你把账册捎到对岸。',{shop:true,water:3},s.trader),
 choice('meal','到窗口领饭，把路上的干粮带上','你吃了顿热饭，把发的三份干粮收好。',{water:3}),
 choice('charter',s.boat?'帮钱师傅搬锚链，请他替你检查船桨':'帮钱师傅搬锚链，借他的单人艇',s.boat?'钱师傅检查过船桨，答应把它放回西泊位的小艇里。':'锚链搬完了。钱师傅照约把西泊位的小艇钥匙给了你。',{boat:true,sanity:-2,checkedBoat:Boolean(s.boat)},!s.survey),
 choice('chart','把量过的水深标给钱师傅看','钱师傅收起航道图：“明晚记得去登记。后天开船，你来船头帮我认这段浅滩。”',{pilot:true},s.survey)]),
 s=>{
 const west=s.seed%2===1, crossing=(s.survey||s.roster&&s.social>=2)&&s.chaos<3;
 function quay(id,name,correct){
 if(correct)return choice(id,'去'+name+'登记明早的渡轮','你在名单上签了字，领到明早的登船凭条。',{landing:name,ticket:true});
 if(crossing)return choice(id,'先去'+name+'帮忙，再搭车去登记','你赶在下班前搭上换班车，到开船的码头补办了登记。',{landing:west?'西泊位':'东码头',sanity:-2,social:1});
 if(s.boat)return choice(id,'去'+name+'帮忙，明天自己划船','换班车开走时，你还在帮忙。'+(name==='西泊位'?'你留在西泊位，打算明早用钥匙取艇。':'天黑后，你沿堤走到西泊位。明早还能用钥匙取艇。'),{landing:'西泊位',missed:true});
 return choice(id,'留在'+name+'帮忙，放弃这班渡轮','等你安顿好留下的人，渡轮登记已经结束，末班车也走了。',{end:'shelter',missed:true});
 }
 return scene('码头路口','今晚登记，明早开船',(west?'明早涨潮，渡轮改在西泊位上人。东码头今晚不办登记。':'明早水位低，渡轮在东码头上人。西泊位今晚不办登记。')+(crossing?'换班车还留着座位，给量过浅滩的人和大家熟悉的值班员。你也能搭车。':s.boat?'两边来不及都跑一趟。即使错过渡轮，你还能去西泊位划小艇。':'两处隔着支渠，步行只来得及去一边。'),[
 quay('dock','东码头',!west),quay('west','西泊位',west),
 choice('signal','按约去旧栈桥，打灯回应拖轮','你借值班员的手电回了两短一长。拖轮上的人答应留位。栈桥值班员也替你登记了渡轮，说明早有车去码头。',{berth:true,landing:'旧栈桥'},s.verified),
 choice('meet','到支渠口接刘宁','刘宁背着包赶来了：“我妈在登记棚，有人陪着。”司机替你们联系好了维修艇，也替你在渡轮名单上留了名字：“你要改坐渡轮，我明早送你。”',{meeting:true,landing:'支渠口'},s.receipt)]);
 },
 s=>scene(s.landing||'渡口','船要开了',s.missed?(s.checkedBoat?'你认出了钥匙牌上的船号。钱师傅检查过的桨就搁在艇里，旁边的收容点也开了门。':'西泊位的小艇还系在岸边。收容点开门了，远处传来了渡轮的汽笛。'):s.berth?'昨晚约好的拖轮靠上了栈桥。送人去渡轮的车也到了，司机问你走不走。':s.meeting?'刘宁在维修艇边等你。去渡轮的司机探出头：“还有谁上车？我这就走了。”':s.mate==='同行'?'陈建民拄着树枝站在你身边。船工在舷门口核对名单，他想请你扶他上跳板。':'船工打开舷门，照着昨晚登记的名单让大家上船。',[
 choice('board',(s.berth||s.meeting?'搭便车去码头，':'')+(s.mate==='同行'?'扶陈建民上渡轮':'登上末班渡轮'),'船工在名单上打了勾，你登上了渡轮。',{end:'ordinary'},!s.missed),
 choice('shelve','把钥匙还给船棚，留下来等','船棚收回了钥匙。你到旁边的收容点登了记。',{end:'shelter'},s.missed),
 choice('single',s.boat?'去西泊位，自己划小艇过河':'先在岸边住下，等下一班船',s.boat?'你找到钥匙牌上的船号，解开了缆绳。':'你离开队伍，到岸边的收容点登记。',{end:s.boat?'solo':'shelter'}),
 choice('tug','按昨晚的约定上拖轮','你用对讲机叫了声“拖三”，船上放下了软梯。',{end:'radio'},s.berth),
 choice('launch','陪刘宁坐维修艇去东闸','你跟刘宁一起登上维修艇，向司机挥了挥手。',{end:'family'},s.meeting)])
];


function fresh(seed=0){
 return {v:3,seed:seed>>>0,day:1,water:6,social:0,sanity:4,chaos:0,route:'筒子楼',mate:'未遇',history:[],end:null};
}
function event(s){
 if(s.end)return null;
 if(s.inspecting)return scene('旧百货平台','楼板底下空了','你站在平台上往下一看，前面那块楼板只有一头还挂在墙上。陈建民在底下喊：“别踩！往回走，我给你照着。”',[choice('retreat','退回一楼，跟灯光走','你扶着墙原路退回。陈建民把灯挪到门口，等你出来。',{inspecting:false,sanity:-1}),choice('cross','继续踩上悬空的楼板（会摔死）','你刚踩上去，楼板就从墙上掉了下来。',{inspecting:false,end:'collapse'})]);
 if(s.water===0&&!s.relief)return scene(days[s.day-1](s).place+'补给棚','路上的吃喝用完了','早晨清点背包，只剩空袋子。路边的补给棚连着收容点。值班员说：“床铺还有，愿意帮忙卸货也能换吃的。”',[
 choice('stay','登记住下，放弃这次撤离','你把空背包挂在了铺位旁。',{end:'shelter'}),
 choice('labor',s.sanity>=2?'帮值班员卸货，换些吃的再走':'试着卸货（体力不支，只能留下休养）',s.sanity>=2?'你花掉半天卸货，领到四份口粮。':'你连第一袋都没搬起来。值班员扶你到旁边的床铺上休息。',s.sanity>=2?{water:4,sanity:-2,relief:true}:{end:'shelter'}),
 choice('redeem','用送水司机给的领取券换补给','值班员收走领取券，按券上的数目给了你五份补给。',{water:5,credit:false,relief:true},s.credit)]);
 const current=days[s.day-1](s);
 // A journal seed fixes presentation and water level for every replay.
 const offset=((Math.imul(s.seed ^ s.day,2654435761)>>>8) % current.options.length);
 current.options=current.options.slice(offset).concat(current.options.slice(0,offset));
 return current;
}
// Use one calculation for preview, replay and the actual choice.
function settlement(s,o){
 const march=[3,5,6,7,8,9,10,11,12,13,14].includes(s.day)&&o.id!=='stairs'&&!o.effect.relief?1:0;
 const after={};
 for(const [key,max] of [['water',10],['social',8],['sanity',8],['chaos',8]]){
   after[key]=Math.max(0,Math.min(max,s[key]+(o.effect[key]||0)-(key==='water'?march:0)));
 }
 const available=Math.max(0,s.water+(o.effect.water||0));
 const details=[];
 if(o.effect.water<0)details.push('拿出'+(-o.effect.water)+'份');
 if(o.effect.water>0)details.push('补充'+o.effect.water+'份');
 if(march)details.push(available?'行程用1份':'今天已无余粮');
 if(available-march>10)details.push('背包最多装10份');
 if(details.length)details.push('剩'+after.water+'份');
 return {after,march,hint:details.join('，')};
}
function step(s,id){
 const e=event(s),o=e&&e.options.find(item=>item.id===id);
 if(!o)throw Error('这一步不在当前路线上');
 const relief=o.effect.relief===true;
 const inspect=o.id==='stairs';
 const ledger=settlement(s,o);
 const next={...s,...o.effect,...ledger.after,history:[...s.history,{day:s.day,id,text:o.text,note:o.note,place:e.place,cost:ledger.hint}]};
 if(next.end==='ordinary')next.end=s.mate==='同行'?'care':s.pilot?'planner':s.shop?'shop':s.roster&&s.social>=2?'group':'ferry';
 
 if(!next.end&&!relief&&!inspect){next.day++;next.relief=false;}
 return next;
}
function save(s){return {v:3,seed:s.seed,path:s.history.map(h=>h.id)};}
function restore(data){
 if(!data||![2,3].includes(data.v)||!Number.isInteger(data.seed)||data.seed<0||data.seed>4294967295||!Array.isArray(data.path)||data.path.length>32)throw Error('存档无效');
 return data.path.reduce((state,id)=>{
   if(data.v===2 && state.day===8 && id==='stairs'){
     if(state.map && state.seed%2===0)return step(state,'service');
     return step(step(state,'stairs'),'cross');
   }
   return step(state,id);
 },fresh(data.seed));
}
function inventory(s){
 const items=[[s.kit,'绷带'],[s.map,'旧街图'],[s.ribbon,'蓝布'],[s.roster,'值班记录'],[s.radioSet,'对讲机'],[s.boat,'艇钥匙'],[s.receipt,'维修箱收条'],[s.freq,'联络频率纸条'],[s.trader,'换货账册'],[s.registry,'箱号记录'],[s.credit,'补给券']].filter(pair=>pair[0]).map(pair=>pair[1]);
 return '随身物品　'+(items.join('、')||'背包里只有日用品');
}
function art(s){
 if(s.end){if(s.end==='collapse')return 'death';if(s.end==='shelter'&&['dock','west'].includes(s.history[s.history.length-1].id))return 'missed';return s.end;}
 if(s.inspecting)return 'landing';
 if(!s.water&&!s.relief)return 'relief';
 const finalPlace={'东码头':'east','西泊位':'west','旧栈桥':'pier','支渠口':'inlet'};
 return ['tank','bag','cloth','fork',s.route==='体育馆'?'gym':'pump','water','register','store','cargo','slope','watch','gauge','yard','quays',finalPlace[s.landing]][s.day-1];
}
module.exports={settlement,art,inventory,fresh,event,step,save,restore,summary,endings};

