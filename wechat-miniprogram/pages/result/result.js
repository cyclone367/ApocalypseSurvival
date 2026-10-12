const { questions } = require("../../data/questions");
const { ATTRIBUTES, calculateScores, getEnding, getSurvivalDays } = require("../../utils/scoring");
const { createSharePath, createShareTitle } = require("../../utils/share");
const { getResultCanvasMetrics, drawResultCardContent } = require("../../utils/result-canvas");

const ATTRIBUTE_LABELS = {
  survival: "生存",
  social: "社交",
  sanity: "理智",
  chaos: "混乱"
};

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
  lines.slice(0, maxLines).forEach((item, index) => context.fillText(item, x, y + index * lineHeight));
}

Page({
  data: {
    endingNumber: "",
    endingTitle: "",
    endingCategory: "",
    endingCopy: "",
    evaluation: "",
    days: 0,
    attributes: [],
    drawingCard: false
  },

  onLoad() {
    const run = getApp().globalData.run;
    if (!run || run.answers.filter((answer) => answer !== null).length < questions.length) {
      wx.reLaunch({ url: "/pages/home/home" });
      return;
    }
    const scores = calculateScores(run.answers, questions);
    run.scores = scores;
    getApp().saveRun(run);
    const ending = getEnding(scores);
    const [endingNumber, endingCategory] = ending.subtitle.split(" · ");
    this.setData({
      endingNumber,
      endingTitle: ending.title,
      endingCategory,
      endingCopy: ending.copy,
      evaluation: ending.evaluation.replace(/^系统评价[：:]\s*/, ""),
      days: getSurvivalDays(run.answers),
      attributes: ATTRIBUTES.map((key) => ({ key, label: ATTRIBUTE_LABELS[key], value: scores[key] }))
    });
  },

  onShareAppMessage() {
    return {
      title: createShareTitle(this.data.days, this.data.endingTitle),
      path: createSharePath()
    };
  },

  onGenerateCard() {
    this.setData({ drawingCard: true }, () => this.drawResultCard());
  },

  drawResultCard() {
    wx.createSelectorQuery().in(this).select("#resultCard")
      .fields({ node: true, size: true })
      .exec((nodes) => {
        const canvasInfo = nodes && nodes[0];
        if (!canvasInfo || !canvasInfo.node || !canvasInfo.width || !canvasInfo.height) {
          this.failCardGeneration(new Error("The result card canvas is unavailable."));
          return;
        }

        const canvas = canvasInfo.node;
        const pixelRatio = wx.getSystemInfoSync().pixelRatio || 1;
        const metrics = getResultCanvasMetrics(canvasInfo.width, canvasInfo.height, pixelRatio);
        canvas.width = metrics.pixelWidth;
        canvas.height = metrics.pixelHeight;

        const ctx = canvas.getContext("2d");
        ctx.scale(metrics.contextScale, metrics.contextScale);
        drawResultCardContent(ctx, this.data);

        wx.canvasToTempFilePath({
          canvas,
          x: 0,
          y: 0,
          width: metrics.sourceWidth,
          height: metrics.sourceHeight,
          destWidth: metrics.destinationWidth,
          destHeight: metrics.destinationHeight,
          fileType: "png",
          success: (result) => {
            this.setData({ drawingCard: false });
            wx.previewImage({ current: result.tempFilePath, urls: [result.tempFilePath] });
          },
          fail: (error) => this.failCardGeneration(error)
        }, this);
      });
  },

  failCardGeneration(error) {
    this.setData({ drawingCard: false });
    console.error("Could not export the mini program result card.", error);
    wx.showToast({ title: "卡片生成失败，请重试", icon: "none" });
  },

  onRestart() {
    getApp().clearRun();
    wx.reLaunch({ url: "/pages/home/home" });
  }
});
