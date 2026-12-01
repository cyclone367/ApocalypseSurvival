// Presentation only. Ending IDs, conditions and the saved action log belong to native-journal.
const endings = {
  solo: ['小艇只坐得下一个人', '你解开西泊位小艇的缆绳，把背包夹在脚边。一个人划到对岸，两只手都酸了。岸边有人扶住船头，让你先把包递上去。上岸登记时，值班员问：“从哪儿来？几个人？”你说：“西泊位。就我一个。”'],
  family: ['爸，我妈在北街', '维修艇还没停稳，刘宁就认出了岸上收绳的人。“爸，我妈在北街，有人陪着。”刘庆海手里还攥着缆绳，先问：“你妈晚上睡哪儿？”“登记棚里有床。”刘宁说着，伸手接过你的包。你们在东闸上了岸。'],
  care: ['慢点，我扶着你', '陈建民到了跳板前，把拐杖先递给你。你腾出一只手，让他搭着你的胳膊往上走。过了河，他坐在码头的长凳上穿鞋。等他系好鞋带，你才背起自己的包。'],
  planner: ['从深水那边走', '到了浅滩，钱师傅把你叫到船头。你认出了量过水深的那一段，指给他看。渡轮过了浅滩才提速。靠岸后，他给你让出下船的路：“这回多亏你认得。”'],
  shop: ['账本带过来了', '靠岸时，你把货场的账本从包底拿出来。有人问起过河前换出去的一袋米，你在码头蹲下来，让他自己对日期和数目。雨打湿了封皮，里面的字还认得清。'],
  group: ['最后一声“到”', '船工知道你值过班，把名单递给你。最后一个名字念了两遍，才从后排传来一声“到”。你在那行后面打了勾，把笔还给船工。这一船的人都应过声了。你跟他们一起到了对岸。'],
  ferry: ['轮到你上船了', '船工念到你的名字，你从队尾往前挪，把背包收在胸前。船离岸时你还站着。到了对岸，前面的人提醒你跨过缆绳。你道了声谢，踩上了码头。'],
  radio: ['拖三，收到', '栈桥边的拖轮亮了灯。你拿起对讲机，刚报出位置，驾驶室里就有人冲你挥手：“看见你了，过来吧。”你顺着软梯上船，把对讲机收进口袋。拖轮载着你离开了栈桥。'],
  shelter: ['在这岸住下', '值班员给你指了铺位。你放下背包，在登记簿上写下自己的名字。'],
  collapse: ['楼梯口的手电', '陈建民还在一楼举着手电。你从平台迈上那块悬空的楼板，楼板连同你一起摔了下去。他从一楼跑出去叫人。救援队赶到旧百货时，你已经没有了呼吸。']
};

const routeChoices = {
  family:['ribbon','ask','receipt','meet','launch'], radio:['freq','set','verify','signal','tug'],
  solo:['skiff','charter','single'], care:['bind','assist','board'],
  planner:['ledge','service','sound','chart','board'], shop:['trade','stall','board'],
  group:['serve','shift','board'], ferry:['board'], collapse:['stairs','cross']
};
const descriptions = {
  solo:'你独自划到了对岸。小艇上只有一个座位。', family:'你陪刘宁到了东闸，让她亲眼见到了父亲。',
  care:'你和陈建民一起过了河，他的脚伤还要慢慢养。', planner:'你认出了浅滩的深水道，渡轮顺利靠岸。',
  shop:'你把换货记录带过了河，两岸的旧账还有据可查。', group:'你替船工点完名，和这船乘客一起过了河。',
  ferry:'末班渡轮上有你的名字，你赶上了这趟船。', radio:'你等到了那艘回应过你的拖轮，随船撤离。',
  collapse:'楼板失去支撑。你踩了上去，没能从旧百货出来。'
};
const grades={S:'圆满结局',A:'较好结局',B:'遗憾结局',C:'失败结局'};

function shelterOutcome(id) {
  if (id==='labor') return ['C','留站休养','你没能搬起货袋，只能留下休养。','背包空了，你想卸货换顿饭。值班员见你抬不动第一袋，把你领到铺位边。你今天走不了了，接下来的路也只好先放下。'];
  if (id==='dock'||id==='west') return ['C','错过撤离','你在停办登记的码头帮忙，错过了这次撤离。','忙完时，去另一个码头的换班车已经走了。你赶不上今晚的渡轮登记，手里也没有小艇钥匙，只好到岸边的收容点要了一个铺位。'];
  if (id==='stay') return ['B','留站生还','补给用完了，你决定先住下来。','值班员让你选：卸货换吃的，或者登记住下。你把名字写进住宿簿，将空背包挂在床头。今晚有地方睡了，以后的船得再打听。'];
  if (id==='shelve') return ['B','留站生还','你交回小艇钥匙，在西泊位住了下来。','你把钥匙放回船棚窗口，说自己不划了。登记的人给你指了住处。你从背包里拿出换洗衣服，这一晚总算不用再守着船。'];
  return ['B','留站生还','你让出了这次上船的机会，留在岸边。','到了该登船的时候，你背起包走向收容点。值班员掀开门帘，替你指了个空铺。下一班船哪天来，他也说不准。'];
}

function companion(s) {
  if(s.end==='collapse') return ['陈建民从一楼脱险',''];
  if(s.mate==='就医') return ['陈建民已送上游就医','你陪陈建民等来的巡堤车把他送到了上游医务点。'+(s.history.some(h=>h.day===11&&['nap','shift','verify'].includes(h.id))?'岗亭收到过口信，他的脚踝已经固定好了。':'他什么时候能走路，你还没收到消息。')];
  if(s.mate==='失联') return ['陈建民仍失联',s.day===11&&s.history.every(h=>h.day!==11||['stay','labor'].includes(h.id))?'你到岗亭请人回石坡接陈建民。到你留站时，接应的人还没有带回他的消息。':'接应的人回到石坡，没有找到陈建民。此后也没有收到他的消息。'];
  if(s.mate==='同行') {
    if(s.end==='care') return ['陈建民与你一同过河',''];
    if(s.end==='shelter') return ['陈建民随你留岸','陈建民跟你到了收容点。他把拐杖靠在铺边，先坐下来歇脚。'];
    return ['与陈建民在岸上分开','分别时，陈建民还拄着拐杖，留在岸上找值班员照应。后来他有没有搭上船，你没有收到消息。'];
  }
  return ['与陈建民在卸货口分开','你最后见到陈建民，是他在旧百货撑着那扇门。你在补给棚停下后，没再听到他的消息。'];
}

function relatives(s) {
  if(s.end==='family') return ['刘宁与父亲团聚，母亲在北街','刘宁留下陪父亲。刘庆海问谁还要回北街，他想托人给孙桂兰捎句话。母女俩分开时，孙桂兰在登记棚有人照应。这句话能不能送到，眼下还不知道。'];
  if(s.meeting) return ['刘宁在支渠口等船','刘宁跟你分手时在支渠口等维修艇。她说母亲还在北街，有人陪。你没跟她到东闸，也不知道父女俩见上面没有。'];
  if(s.receipt) return ['已给刘宁捎信，重逢未证实','你托司机把维修艇的消息带给刘宁。她和母亲原本在北街等信；她有没有收到口信、见到刘庆海，你都没能确认。'];
  if(s.registry) return ['找到刘庆海签过的领料单','你见过刘庆海在领料单上签的字，却没有见到他本人。刘宁说过她和母亲会留在北街，此后没有新的消息。'];
  if(s.ribbon) return ['已受托打听刘庆海','那条蓝布上还写着刘庆海的名字。刘宁把它交给你时，说她会陪母亲在北街等。关于她父亲，你还没有能捎回去的消息。'];
  return ['刘家此后没有消息','你最后见到刘宁时，她正准备送母亲去北街登记，自己再去打听父亲。后来一家人有没有碰上，你不知道。'];
}

function choices(s,last) {
  const ids=new Set(routeChoices[s.end]||[last.id]);
  if(s.end==='collapse') return s.history.filter(h=>ids.has(h.id));
  if(last.id==='board') {
    // Registration may have been arranged at an alternative landing.
    const registration=s.history.find(h=>h.day===14&&['dock','west','signal','meet'].includes(h.id));
    if(registration)ids.add(registration.id);
  }
  if(s.end==='solo') {
    if(s.checkedBoat)ids.delete('charter'); // A second visit checked the oar; the key already existed.
    if(s.missed)ids.add(s.history.find(h=>h.day===14&&['dock','west'].includes(h.id)).id);
  }
  if(['family','solo','radio'].includes(s.end)){
    const injury=s.history.find(h=>['assist','bind','flag','wait'].includes(h.id));
    if(injury)ids.add(injury.id);
  }
  if(s.end==='solo'){
    const clue=s.history.filter(h=>['ribbon','ask','receipt','meet'].includes(h.id)).pop();
    if(clue)ids.add(clue.id);
  }
  if(s.end==='shelter'&&['stay','labor'].includes(last.id)){
    const previous=s.history[s.history.length-2];
    return s.history.filter(h=>h===last||(h===previous&&h.cost&&h.cost.includes('剩0份')));
  }
  if(s.end==='shelter'&&last.id==='shelve'){
    ids.add(s.history.find(h=>h.day===14&&['dock','west'].includes(h.id)).id);
    ids.add(s.history.find(h=>['skiff','charter'].includes(h.id)).id);
  }
  return s.history.filter(h=>ids.has(h.id) && (last.id!=='labor'||h.id!=='labor'||h===last));
}

function summary(s) {
  const last=s.history[s.history.length-1], id=s.end;
  const [title,story]=endings[id];
  const [mateLabel,disposition]=companion(s),[familyLabel,familyStatus]=relatives(s);
  let grade='A',kind='正常撤离',headline=descriptions[id],body=story;
  const hidden=id==='radio'||id==='family';
  if(hidden)kind='隐藏撤离';
  if(id==='collapse'){grade='C';kind='死亡';}
  else if(id==='shelter'){[grade,kind,headline,body]=shelterOutcome(last.id);}
  else if(id==='family'){grade=s.mate==='就医'?'S':'A';}
  else if(id==='solo'||(s.mate==='失联')||(id==='radio'&&s.mate==='同行'))grade='B';
  if(id==='family'){
    headline=s.mate==='就医'?'你陪刘宁找到了父亲，受伤的陈建民也得到了救治。':s.mate==='失联'?'刘宁见到了父亲。陈建民那边，仍然没有消息。':'你陪刘宁找到了父亲。和你走过一段路的陈建民留在了岸上。';
  }else if(grade==='B' && !['solo','shelter'].includes(id)){
    headline+=s.mate==='失联'?'陈建民仍然失联。':'陈建民留在了岸上。';
  }
  const assessment=grade+'级 · '+grades[grade];
  return {title,grade,assessment,headline,body,kind,disposition,familyStatus,
    messages:[mateLabel,familyLabel],entries:choices(s,last),hidden,alive:id!=='collapse',
    closed:'本次行程已结束。'};
}
module.exports={endings,summary};

