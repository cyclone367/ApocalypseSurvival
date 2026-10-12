const { questions } = require("../../data/questions");
const { results } = require("../../data/results");
const { getResumeTarget } = require("../../utils/game-state");

const endings = Object.keys(results);
const hiddenEndings = endings.filter((key) => results[key].subtitle.indexOf("隐藏彩蛋") === 0).length;

Page({
  data: {
    questionCount: questions.length,
    endingCount: endings.length - hiddenEndings,
    hiddenEndingCount: hiddenEndings,
    musicEnabled: false,
    resumeLabel: "开始生存",
    resumeTarget: ""
  },

  onShow() {
    const app = getApp();
    const resumeTarget = getResumeTarget(app.globalData.run, questions.length);
    const run = app.globalData.run;
    let resumeLabel = "开始生存";
    if (resumeTarget === "result") resumeLabel = "查看最终报告";
    else if (resumeTarget === "game") resumeLabel = `继续第 ${run.current + 1} 天`;
    this.setData({ musicEnabled: app.globalData.musicEnabled, resumeTarget, resumeLabel });
  },

  onToggleMusic() {
    const app = getApp();
    const enabled = !app.globalData.musicEnabled;
    app.setMusicEnabled(enabled);
    if (enabled) app.ensureMusicPlaying();
    this.setData({ musicEnabled: app.globalData.musicEnabled });
  },

  onStart() {
    const app = getApp();
    const resumeTarget = getResumeTarget(app.globalData.run, questions.length);
    if (!resumeTarget) app.createRun();
    app.ensureMusicPlaying();
    wx.navigateTo({ url: resumeTarget === "result" ? "/pages/result/result" : "/pages/game/game" });
  }
});
