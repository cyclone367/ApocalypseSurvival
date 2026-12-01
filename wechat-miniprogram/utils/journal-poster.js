function drawPoster(canvas,result,day) {
  canvas.width=720;
  canvas.height=960;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#1d2a24';
  ctx.fillRect(0,0,720,960);
  let y=72;
  function line(value,size,color,spacing){
    ctx.font=size+'px sans-serif';
    ctx.fillStyle=color;
    let row='';
    for(const char of value){
      if(row&&ctx.measureText(row+char).width>624){
        ctx.fillText(row,48,y);
        y+=spacing;
        row='';
      }
      row+=char;
    }
    ctx.fillText(row,48,y);
    y+=spacing;
  }
  line('末日生存日志',31,'#d4c69d',68);
  line('第 '+day+' 天 · '+result.kind,27,'#dae2d6',60);
  line(result.title,54,'#fcf5df',80);
  line(result.assessment,34,'#e9ce8f',65);
  line(result.headline,29,'#eee9d9',43);
  y+=28;
  for(const message of result.messages)line(message,27,'#d2e2d1',40);
  y+=44;
  for(const h of result.entries.slice(-3)){
    line('第'+h.day+'天　'+h.text,25,'#e3e4d7',38);
    y+=12;
  }
}
module.exports={drawPoster};

