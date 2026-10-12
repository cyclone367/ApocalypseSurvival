const MUSIC_SRC = "/assets/audio/background.mp3";
const { createRun } = require("./utils/game-state");
const { questions } = require("./data/questions");

App({
  globalData: {
    musicEnabled: false,
    run: null,
    audioContext: null,
    musicErrorShown: false
  },

  onLaunch() {
    this.globalData.musicEnabled = wx.getStorageSync("musicEnabled") === true;
    this.globalData.run = wx.getStorageSync("survivalRun") || null;
  },

  setMusicEnabled(enabled) {
    this.globalData.musicEnabled = enabled;
    wx.setStorageSync("musicEnabled", enabled);
  },

  playMusic() {
    if (!this.globalData.musicEnabled) return;
    if (!this.globalData.audioContext) {
      this.globalData.audioContext = wx.createInnerAudioContext();
      this.globalData.audioContext.loop = true;
      this.globalData.audioContext.volume = 0.18;
      this.globalData.audioContext.onError(() => this.reportMusicUnavailable());
    }
    this.globalData.audioContext.src = MUSIC_SRC;
    this.globalData.audioContext.play();
  },

  pauseMusic() {
    if (this.globalData.audioContext) this.globalData.audioContext.pause();
  },

  reportMusicUnavailable() {
    if (this.globalData.musicErrorShown) return;
    this.globalData.musicErrorShown = true;
    wx.showToast({ title: "背景音乐文件待添加", icon: "none" });
  },

  saveRun(run) {
    this.globalData.run = run;
    wx.setStorageSync("survivalRun", run);
  },

  clearRun() {
    this.globalData.run = null;
    wx.removeStorageSync("survivalRun");
    this.pauseMusic();
    this.globalData.musicErrorShown = false;
  },

  createRun() {
    const run = createRun(questions.length);
    this.saveRun(run);
    return run;
  }
});
