const { questions } = require("../../data/questions");
const { calculateScores, getProgress } = require("../../utils/scoring");
const { createRun, recordChoice } = require("../../utils/game-state");

Page({
  data: {
    question: null,
    current: 0,
    dayLabel: "01",
    percent: 0,
    feedback: "",
    selected: -1,
    musicEnabled: false,
    options: []
  },

  onLoad() {
    const app = getApp();
    if (!app.globalData.run) {
      app.saveRun(createRun(questions.length));
    }
    this.refresh();
  },

  refresh() {
    const run = getApp().globalData.run;
    if (run.current >= questions.length) {
      wx.redirectTo({ url: "/pages/result/result" });
      return;
    }
    const question = questions[run.current];
    const progress = getProgress(run.answers, questions.length);
    this.setData({
      question,
      current: run.current,
      dayLabel: String(question.day).padStart(2, "0"),
      percent: progress.percent,
      feedback: run.feedback || "暂无上一选择",
      selected: run.answers[run.current] === null ? -1 : run.answers[run.current],
      options: question.options,
      musicEnabled: getApp().globalData.musicEnabled
    });
  },

  onShow() {
    if (this.data.question) this.setData({ musicEnabled: getApp().globalData.musicEnabled });
  },

  onToggleMusic() {
    const app = getApp();
    const enabled = !app.globalData.musicEnabled;
    app.setMusicEnabled(enabled);
    this.setData({ musicEnabled: enabled });
    if (enabled) app.playMusic();
    else app.pauseMusic();
  },

  onPrevious() {
    const app = getApp();
    const run = app.globalData.run;
    if (run.current <= 0) return;
    run.current -= 1;
    const previousAnswer = run.current > 0 ? run.answers[run.current - 1] : null;
    run.feedback = previousAnswer === null || previousAnswer === undefined
      ? ""
      : questions[run.current - 1].options[previousAnswer].feedback;
    app.saveRun(run);
    this.refresh();
  },

  onChoose(event) {
    const optionIndex = Number(event.currentTarget.dataset.index);
    const app = getApp();
    const run = app.globalData.run;
    const question = questions[run.current];
    const option = question && question.options[optionIndex];
    if (!option) {
      wx.showToast({ title: "选项无效，请重试", icon: "none" });
      return;
    }

    const nextRun = recordChoice(run, optionIndex, questions);
    app.saveRun(nextRun);

    if (nextRun.current >= questions.length) {
      wx.redirectTo({ url: "/pages/result/result" });
      return;
    }
    this.refresh();
  }
});
