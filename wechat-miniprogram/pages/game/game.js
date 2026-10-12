const { questions } = require("../../data/questions");
const { calculateScores, getProgress } = require("../../utils/scoring");
const { createRun, recordChoice, isValidRun } = require("../../utils/game-state");
const { getSceneStage } = require("../../utils/scene-stage");

Page({
  data: {
    question: null,
    sceneImage: "",
    sceneStage: 1,
    current: 0,
    dayLabel: "01",
    percent: 0,
    feedback: "",
    selected: -1,
    choosing: false,
    musicEnabled: false,
    options: []
  },

  onLoad() {
    const app = getApp();
    if (!isValidRun(app.globalData.run, questions.length)) {
      app.saveRun(createRun(questions.length));
    }
    this.refresh();
  },

  refresh(onRendered) {
    const run = getApp().globalData.run;
    if (run.current >= questions.length) {
      wx.redirectTo({ url: "/pages/result/result" });
      return;
    }
    const question = questions[run.current];
    const sceneStage = getSceneStage(question.day);
    const progress = getProgress(run.answers, questions.length);
    this.setData({
      question,
      sceneImage: `/assets/scenes/stage-${sceneStage}.jpg`,
      sceneStage,
      current: run.current,
      dayLabel: String(question.day).padStart(2, "0"),
      percent: progress.percent,
      feedback: run.feedback || "暂无上一选择",
      selected: run.answers[run.current] === null ? -1 : run.answers[run.current],
      options: question.options,
      musicEnabled: getApp().globalData.musicEnabled
    }, onRendered);
  },

  onShow() {
    if (this.data.question) this.setData({ musicEnabled: getApp().globalData.musicEnabled });
  },

  onToggleMusic() {
    const app = getApp();
    const enabled = !app.globalData.musicEnabled;
    app.setMusicEnabled(enabled);
    if (enabled) app.ensureMusicPlaying();
    this.setData({ musicEnabled: app.globalData.musicEnabled });
  },

  onPrevious() {
    if (this.choiceLocked) return;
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
    if (this.choiceLocked) return;
    const optionIndex = Number(event.currentTarget.dataset.index);
    const app = getApp();
    const run = app.globalData.run;
    // A queued tap from the old rendered question must not answer the next day.
    if (Number(event.currentTarget.dataset.day) !== run.current) return;
    const question = questions[run.current];
    const option = question && question.options[optionIndex];
    if (!option) {
      wx.showToast({ title: "选项无效，请重试", icon: "none" });
      return;
    }

    this.choiceLocked = true;
    this.setData({ choosing: true });
    try {
      app.ensureMusicPlaying();
      const nextRun = recordChoice(run, optionIndex, questions);
      app.saveRun(nextRun);

      if (nextRun.current >= questions.length) {
        wx.redirectTo({
          url: "/pages/result/result",
          success: () => this.unlockChoice(),
          fail: () => {
            this.unlockChoice();
            wx.showToast({ title: "页面打开失败，请重试", icon: "none" });
          }
        });
        return;
      }
      this.refresh(() => this.unlockChoice());
    } catch (error) {
      this.unlockChoice();
      wx.showToast({ title: "选择未完成，请重试", icon: "none" });
    }
  },

  unlockChoice() {
    this.choiceLocked = false;
    this.setData({ choosing: false });
  }
});
