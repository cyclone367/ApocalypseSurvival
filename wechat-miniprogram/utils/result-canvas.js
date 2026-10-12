const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1440;
const DESIGN_WIDTH = 750;

function wrapCanvasText(context, text, x, y, maxWidth, lineHeight, maxLines) {
  const lines = [];
  let line = "";
  Array.from(text).forEach((character) => {
    const candidate = line + character;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = character;
    } else {
      line = candidate;
    }
  });
  if (line) lines.push(line);
  if (lines.length > maxLines) throw new RangeError("Result card text exceeds its reserved layout.");
  lines.forEach((item, index) => context.fillText(item, x, y + index * lineHeight));
  return lines.length;
}

function getResultCanvasMetrics(width, height, pixelRatio) {
  if (![width, height, pixelRatio].every((value) => Number.isFinite(value) && value > 0)) {
    throw new RangeError("Canvas dimensions and pixel ratio must be positive numbers.");
  }

  const designScale = width / DESIGN_WIDTH;
  return {
    pixelWidth: Math.round(width * pixelRatio),
    pixelHeight: Math.round(height * pixelRatio),
    contextScale: pixelRatio * designScale,
    sourceWidth: Math.round(width * pixelRatio),
    sourceHeight: Math.round(height * pixelRatio),
    destinationWidth: CARD_WIDTH,
    destinationHeight: CARD_HEIGHT
  };
}

function drawResultCardContent(ctx, data) {
  const width = 750;
  const height = 1000;
  ctx.fillStyle = "#111412";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#394137";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  ctx.fillStyle = "#83aaa0";
  ctx.fillRect(64, 70, 12, 12);
  ctx.fillStyle = "#e3e1d8";
  ctx.font = "24px sans-serif";
  ctx.fillText("末日生存档案", 94, 88);
  ctx.fillStyle = "#858a7d";
  ctx.font = "15px sans-serif";
  ctx.fillText("SURVIVAL RECORD / FINAL REPORT", 94, 116);

  ctx.fillStyle = "#c3aa76";
  ctx.font = "20px sans-serif";
  ctx.fillText(data.endingNumber, 64, 172);
  ctx.fillStyle = "#e3e1d8";
  let titleFontSize = data.endingTitle.length > 10 ? 38 : 54;
  ctx.font = `${titleFontSize}px sans-serif`;
  while (ctx.measureText(data.endingTitle).width > 620 && titleFontSize > 28) {
    titleFontSize -= 2;
    ctx.font = `${titleFontSize}px sans-serif`;
  }
  if (ctx.measureText(data.endingTitle).width > 620) {
    throw new RangeError("Result ending title does not fit on the card.");
  }
  ctx.fillText(data.endingTitle, 64, 236);
  ctx.fillStyle = "#b0b2a5";
  ctx.font = "22px sans-serif";
  ctx.fillText(data.endingCategory, 64, 300);

  ctx.fillStyle = "#1b201b";
  ctx.fillRect(56, 322, 638, 112);
  ctx.fillStyle = "#c3aa76";
  ctx.fillRect(56, 322, 5, 112);
  ctx.fillStyle = "#858a7d";
  ctx.font = "20px sans-serif";
  ctx.fillText("生存天数", 82, 362);
  ctx.fillStyle = "#e3e1d8";
  ctx.font = "42px sans-serif";
  ctx.fillText(`${data.days} / 15`, 82, 414);

  ctx.fillStyle = "#858a7d";
  ctx.font = "16px sans-serif";
  ctx.fillText("SURVIVAL PROFILE", 64, 474);
  ctx.fillStyle = "#e3e1d8";
  ctx.font = "25px sans-serif";
  ctx.fillText("四维属性", 64, 512);
  data.attributes.forEach((attribute, index) => {
    const y = 555 + index * 58;
    ctx.fillStyle = "#b0b2a5";
    ctx.font = "21px sans-serif";
    ctx.fillText(attribute.label, 64, y);
    ctx.fillStyle = "#e3e1d8";
    ctx.textAlign = "right";
    ctx.fillText(String(attribute.value), 686, y);
    ctx.textAlign = "left";
    ctx.fillStyle = "#343a32";
    ctx.fillRect(64, y + 12, 622, 7);
    ctx.fillStyle = index === 3 ? "#c66f5c" : index === 1 ? "#83aaa0" : "#c3aa76";
    ctx.fillRect(64, y + 12, 622 * Math.min(1, Math.max(0, attribute.value / 45)), 7);
  });

  ctx.strokeStyle = "#394137";
  ctx.beginPath();
  ctx.moveTo(64, 810);
  ctx.lineTo(686, 810);
  ctx.stroke();
  ctx.fillStyle = "#c3aa76";
  ctx.font = "21px sans-serif";
  ctx.fillText("系统评价", 64, 850);
  ctx.fillStyle = "#e3e1d8";
  ctx.font = "21px sans-serif";
  wrapCanvasText(ctx, data.evaluation, 64, 886, 622, 30, 2);
  ctx.fillStyle = "#858a7d";
  ctx.font = "16px sans-serif";
  ctx.fillText("末日来了，你能活过第几天？", 64, 950);
}

module.exports = { getResultCanvasMetrics, drawResultCardContent };
