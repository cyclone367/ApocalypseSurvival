const { questions } = require("../../data/questions");
const { ATTRIBUTES, calculateScores, getEnding, getSurvivalDays } = require("../../utils/scoring");
const { createSharePath, createShareTitle } = require("../../utils/share");
const { getResultCanvasMetrics, drawResultCardContent } = require("../../utils/result-canvas");
const { getResumeTarget } = require("../../utils/game-state");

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
    if (getResumeTarget(run, questions.length) !== "result") {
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
      attributes: ATTRIBUTES.map((key) => ({
        key, label: ATTRIBUTE_LABELS[key], value: scores[key],
        percent: Math.min(100, Math.max(0, scores[key] / 45 * 100))
      }))
    });
  },

  onShareAppMessage() {
    return {
      title: createShareTitle(this.data.days, this.data.endingTitle),
      path: createSharePath()
    };
  },

  onGenerateCard() {
    if (this.cardLocked || this.cardDisposed) return;
    this.cardLocked = true;
    try {
      this.setData({ drawingCard: true }, () => this.drawResultCard());
    } catch (error) {
      this.failCardGeneration(error);
    }
  },

  drawResultCard() {
    if (this.cardDisposed) return;
    try {
      wx.createSelectorQuery().in(this).select("#resultCard")
        .fields({ node: true, size: true })
        .exec((nodes) => {
          if (this.cardDisposed) return;
          try {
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
                if (this.cardDisposed) return;
                try {
                  if (!result.tempFilePath) throw new Error("The exported card path is missing.");
                  wx.previewImage({
                    current: result.tempFilePath,
                    urls: [result.tempFilePath],
                    success: () => this.finishCardGeneration(),
                    fail: (error) => this.failCardGeneration(error)
                  });
                } catch (error) {
                  this.failCardGeneration(error);
                }
              },
              fail: (error) => this.failCardGeneration(error)
            }, this);
          } catch (error) {
            this.failCardGeneration(error);
          }
        });
    } catch (error) {
      this.failCardGeneration(error);
    }
  },

  finishCardGeneration() {
    this.cardLocked = false;
    if (this.cardDisposed) return;
    this.setData({ drawingCard: false });
  },

  failCardGeneration(error) {
    if (this.cardDisposed) return;
    this.finishCardGeneration();
    wx.showToast({ title: "生成失败，请重试", icon: "none" });
  },

  onUnload() {
    this.cardDisposed = true;
    this.cardLocked = false;
  },

  onRestart() {
    getApp().clearRun();
    wx.reLaunch({ url: "/pages/home/home" });
  }
});
