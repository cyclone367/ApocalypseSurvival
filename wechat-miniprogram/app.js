const MUSIC_SRC = "/assets/audio/background.mp3";
const MUSIC_AVAILABLE = true;
const { createRun, isValidRun } = require("./utils/game-state");
const { questions } = require("./data/questions");

App({
  globalData: {
    musicEnabled: true,
    run: null,
    audioContext: null,
    musicErrorShown: false,
    musicInteractionAllowed: false,
    isPlaying: false,
    musicStarting: false
  },

  onLaunch() {
    const savedMusicEnabled = this.readStorage("musicEnabled");
    this.globalData.musicEnabled = typeof savedMusicEnabled === "boolean" ? savedMusicEnabled : true;
    if (typeof savedMusicEnabled !== "boolean") this.writeStorage("musicEnabled", true);
    const run = this.readStorage("survivalRun");
    this.globalData.run = isValidRun(run, questions.length) ? run : null;
    if (run && !this.globalData.run) this.removeStorage("survivalRun");
  },

  onHide() {
    this.musicHidden = true;
    this.resumeMusicOnShow = this.isMusicRequested();
    this.pauseMusic();
  },

  onShow() {
    this.musicHidden = false;
    const resume = this.resumeMusicOnShow;
    this.resumeMusicOnShow = false;
    if (resume && this.globalData.musicEnabled && this.globalData.musicInteractionAllowed
      && this.globalData.audioContext) {
      this.musicResuming = true;
      this.playMusic();
    }
  },

  isMusicActive() {
    return this.globalData.isPlaying;
  },

  isMusicRequested() {
    return this.globalData.musicEnabled && (this.globalData.isPlaying || this.globalData.musicStarting);
  },

  syncMusicUI() {
    const pages = typeof getCurrentPages === "function" ? getCurrentPages() : [];
    pages.forEach((page) => {
      if (page.data && Object.prototype.hasOwnProperty.call(page.data, "musicEnabled")) {
        page.setData({ musicEnabled: this.globalData.musicEnabled });
      }
    });
  },

  reportStorageUnavailable() {
    if (this.storageErrorShown) return;
    this.storageErrorShown = true;
    wx.showToast({ title: "本地保存不可用，本次仍可继续游玩", icon: "none" });
  },

  readStorage(key) {
    try { return wx.getStorageSync(key); }
    catch (error) { this.reportStorageUnavailable(); return null; }
  },

  writeStorage(key, value) {
    try { wx.setStorageSync(key, value); }
    catch (error) { this.reportStorageUnavailable(); }
  },

  removeStorage(key) {
    try { wx.removeStorageSync(key); }
    catch (error) { this.reportStorageUnavailable(); }
  },

  setMusicEnabled(enabled) {
    this.globalData.musicEnabled = enabled;
    this.writeStorage("musicEnabled", enabled);
    if (!enabled) {
      this.resumeMusicOnShow = false;
      this.pauseMusic();
    } else this.syncMusicUI();
  },

  playMusic(fromUserInteraction = false) {
    if (!MUSIC_AVAILABLE || !this.globalData.musicEnabled) return;
    if (fromUserInteraction) {
      this.globalData.musicInteractionAllowed = true;
      this.musicResuming = false;
    }
    if (!this.globalData.musicInteractionAllowed || this.musicHidden || this.isMusicRequested()) return;
    try {
      if (!this.globalData.audioContext) {
        const audio = wx.createInnerAudioContext();
        this.globalData.audioContext = audio;
        audio.loop = true;
        audio.volume = 0.28;
        audio.onError((error) => this.handleMusicError(error));
        audio.onPlay(() => {
          if (!this.globalData.musicEnabled || this.musicHidden) {
            this.pauseMusic();
            return;
          }
          this.globalData.isPlaying = true;
          this.globalData.musicStarting = false;
          this.musicResuming = false;
          this.syncMusicUI();
        });
        audio.onPause(() => {
          this.globalData.isPlaying = false;
          this.globalData.musicStarting = false;
          this.syncMusicUI();
        });
        this.musicNeedsReload = false;
        audio.src = MUSIC_SRC;
      } else if (this.musicNeedsReload) {
        this.musicNeedsReload = false;
        this.globalData.audioContext.src = MUSIC_SRC;
      }
      if (!this.globalData.musicEnabled) return;
      this.globalData.musicStarting = true;
      this.syncMusicUI();
      this.globalData.audioContext.play();
    } catch (error) {
      this.handleMusicError(error);
    }
  },

  ensureMusicPlaying() {
    this.playMusic(true);
  },

  pauseMusic() {
    try {
      if (this.globalData.audioContext) this.globalData.audioContext.pause();
    } catch (error) {
      // Keep controls usable even if the native audio context has become unavailable.
    }
    this.globalData.isPlaying = false;
    this.globalData.musicStarting = false;
    this.syncMusicUI();
  },

  handleMusicError(error) {
    const message = error && (error.errMsg || error.message) || "";
    if (/autoplay|not.?allowed|user.*(gesture|interaction)|自动播放|用户.*交互/i.test(message)) {
      this.musicResuming = false;
      this.pauseMusic();
      return;
    }
    this.musicResuming = false;
    // Only a resource failure should disable the saved preference.
    const code = error && Number(error.errCode);
    if ([10002, 10003, 10004].includes(code)
      || /file.*(not found|fail)|load.*fail|decode|unsupported.*(format|audio)|文件.*(失败|不存在)|解码/i.test(message)) {
      this.reportMusicUnavailable();
    } else this.pauseMusic();
  },

  reportMusicUnavailable() {
    if (this.musicHandlingError) return;
    this.musicHandlingError = true;
    this.musicNeedsReload = true;
    this.setMusicEnabled(false);
    this.musicHandlingError = false;
    if (this.globalData.musicErrorShown) return;
    this.globalData.musicErrorShown = true;
    wx.showToast({ title: "背景音乐加载失败", icon: "none" });
  },

  saveRun(run) {
    this.globalData.run = run;
    this.writeStorage("survivalRun", run);
  },

  clearRun() {
    this.globalData.run = null;
    this.removeStorage("survivalRun");
  },

  createRun() {
    const run = createRun(questions.length);
    this.saveRun(run);
    return run;
  }
});
