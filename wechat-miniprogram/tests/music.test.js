const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createRequire } = require("node:module");

function load(relativePath, kind, wx, app, pages) {
  const filename = path.resolve(__dirname, "..", relativePath);
  let definition;
  vm.runInNewContext(fs.readFileSync(filename, "utf8"), {
    require: createRequire(filename), wx, console, getApp: () => app,
    getCurrentPages: () => pages,
    [kind]: (value) => { definition = value; }
  }, { filename });
  if (definition.data) {
    definition.data = { ...definition.data };
    definition.setData = function (value, callback) {
      Object.assign(this.data, value);
      if (callback) callback();
    };
  }
  return definition;
}

function setup(preference) {
  const storage = {};
  if (preference !== undefined) storage.musicEnabled = preference;
  const pages = [];
  const toasts = [];
  const handlers = {};
  const audio = {
    playCount: 0, pauseCount: 0, srcWrites: [],
    onError(fn) { handlers.error = fn; },
    onPlay(fn) { handlers.play = fn; },
    onPause(fn) { handlers.pause = fn; },
    play() { this.playCount += 1; handlers.play(); },
    pause() { this.pauseCount += 1; handlers.pause(); },
    set src(value) { this.srcWrites.push(value); },
    get src() { return this.srcWrites[this.srcWrites.length - 1]; }
  };
  let creations = 0;
  const wx = {
    getStorageSync: (key) => storage[key],
    setStorageSync(key, value) { storage[key] = value; },
    removeStorageSync(key) { delete storage[key]; },
    showToast(value) { toasts.push(value.title); },
    createInnerAudioContext() { creations += 1; return audio; },
    navigateTo() {}, reLaunch() {}
  };
  const app = load("app.js", "App", wx, null, pages);
  app.onLaunch();
  return {
    app, wx, pages, audio, handlers, storage, toasts,
    creations: () => creations,
    page(name) {
      const page = load(`pages/${name}/${name}.js`, "Page", wx, app, pages);
      pages.push(page);
      return page;
    }
  };
}

test("music: accepted MP3 exists and first entry defaults on without forcing autoplay", () => {
  assert.equal(fs.statSync(path.resolve(__dirname, "../assets/audio/background.mp3")).size, 1508963);
  const env = setup();
  assert.equal(env.app.globalData.musicEnabled, true);
  assert.equal(env.storage.musicEnabled, true);
  env.app.onShow();
  env.app.playMusic();
  const home = env.page("home");
  home.onShow();
  assert.equal(home.data.musicEnabled, true);
  assert.equal(env.creations(), 0);
  home.onStart();
  assert.equal(env.app.globalData.isPlaying, true);
});

test("music: user gesture creates one looped 0.28 context with the correct source", () => {
  const env = setup(false);
  const home = env.page("home");
  home.onShow();
  home.onToggleMusic();
  assert.equal(env.storage.musicEnabled, true);
  assert.equal(home.data.musicEnabled, true);
  assert.equal(env.creations(), 1);
  assert.equal(env.audio.loop, true);
  assert.equal(env.audio.volume, 0.28);
  assert.equal(env.audio.src, "/assets/audio/background.mp3");
  home.onStart();
  const game = env.page("game");
  game.onLoad();
  game.onShow();
  game.onChoose({ currentTarget: { dataset: { day: 0, index: 0 } } });
  env.page("result");
  env.app.playMusic(true);
  assert.equal(game.data.musicEnabled, true);
  assert.equal(env.creations(), 1);
  assert.equal(env.audio.playCount, 1);
  assert.equal(env.audio.srcWrites.length, 1, "navigation does not restart the source");
});

test("music: page toggles pause immediately, persist off and synchronize both controls", () => {
  const env = setup(false);
  const home = env.page("home");
  home.onToggleMusic();
  env.app.createRun();
  const game = env.page("game");
  game.onLoad();
  game.onToggleMusic();
  assert.equal(env.audio.pauseCount, 1);
  assert.equal(env.storage.musicEnabled, false);
  assert.equal(home.data.musicEnabled, false);
  assert.equal(game.data.musicEnabled, false);
  game.onToggleMusic();
  home.onToggleMusic();
  assert.equal(env.audio.pauseCount, 2);
  assert.equal(env.storage.musicEnabled, false);
  assert.equal(env.creations(), 1);
});

test("music: remembered on does not autoplay at cold launch; start grants permission", () => {
  const env = setup(true);
  env.app.onShow();
  env.app.playMusic();
  const home = env.page("home");
  home.onShow();
  assert.equal(env.storage.musicEnabled, true);
  assert.equal(home.data.musicEnabled, true);
  assert.equal(env.creations(), 0);
  home.onStart();
  assert.equal(env.audio.playCount, 1);
  assert.equal(home.data.musicEnabled, true);
});

test("music: hide pauses and only a previously active authorized session resumes", () => {
  const env = setup(true);
  env.app.onHide();
  env.app.onShow();
  assert.equal(env.creations(), 0);
  env.app.playMusic(true);
  env.app.onHide();
  assert.equal(env.audio.pauseCount, 1);
  assert.equal(env.app.isMusicActive(), false);
  assert.equal(env.storage.musicEnabled, true);
  env.app.onShow();
  assert.equal(env.audio.playCount, 2);
  assert.equal(env.creations(), 1);
  assert.equal(env.audio.srcWrites.length, 1);
  env.app.pauseMusic();
  env.app.onHide();
  env.app.onShow();
  assert.equal(env.audio.playCount, 2, "a previously paused context stays paused");
  env.app.setMusicEnabled(false);
  env.app.onShow();
  assert.equal(env.audio.playCount, 2);
});

test("music: autoplay rejection on return stays paused without a toast or retry loop", () => {
  const env = setup(true);
  env.app.playMusic(true);
  env.app.onHide();
  env.audio.play = function () {
    this.playCount += 1;
    env.handlers.error({ errMsg: "autoplay not allowed without user gesture" });
  };
  env.app.onShow();
  assert.equal(env.storage.musicEnabled, true);
  assert.equal(env.app.isMusicActive(), false);
  assert.equal(env.toasts.length, 0);
  env.app.onShow();
  assert.equal(env.audio.playCount, 2);
  env.audio.play = function () { this.playCount += 1; env.handlers.play(); };
  env.page("home").onStart();
  assert.equal(env.app.isMusicActive(), true);
  assert.equal(env.creations(), 1);
});

test("music: load error pauses, persists off, updates controls and toasts once per session", () => {
  const env = setup(false);
  const home = env.page("home");
  home.onToggleMusic();
  env.app.createRun();
  const game = env.page("game");
  game.onLoad();
  env.handlers.error({ errCode: 10003, errMsg: "file not found" });
  assert.equal(env.app.globalData.musicEnabled, false);
  assert.equal(env.storage.musicEnabled, false);
  assert.equal(home.data.musicEnabled, false);
  assert.equal(game.data.musicEnabled, false);
  assert.equal(env.app.isMusicActive(), false);
  assert.ok(env.audio.pauseCount > 0);
  assert.equal(env.toasts[0], "背景音乐加载失败");
  env.app.onHide();
  env.app.onShow();
  assert.equal(env.audio.playCount, 1);
  home.onToggleMusic();
  assert.equal(env.creations(), 1);
  assert.equal(env.audio.srcWrites.length, 2, "reload only on retry after an error");
  env.handlers.error({ errCode: 10004, errMsg: "decode failed" });
  env.app.clearRun();
  env.handlers.error({ errCode: 10004, errMsg: "decode failed" });
  assert.equal(env.toasts.length, 1);
});

test("music: synchronous context creation and playback failures recover safely", () => {
  for (const stage of ["create", "play"]) {
    const env = setup(true);
    if (stage === "create") env.wx.createInnerAudioContext = () => { throw new Error("create failed"); };
    else env.audio.play = () => { throw new Error("play failed"); };
    assert.doesNotThrow(() => env.app.playMusic(true));
    assert.equal(env.storage.musicEnabled, true);
    assert.equal(env.app.isMusicActive(), false);
    assert.equal(env.toasts.length, 0);
  }
});

test("music: restart clears only progress, retaining preference and the playing context", () => {
  const env = setup(true);
  env.app.playMusic(true);
  env.app.createRun();
  env.page("result").onRestart();
  assert.equal(env.app.globalData.run, null);
  assert.equal(env.storage.survivalRun, undefined);
  assert.equal(env.storage.musicEnabled, true);
  assert.equal(env.app.globalData.audioContext, env.audio);
  assert.equal(env.audio.pauseCount, 0);
  const home = env.page("home");
  home.onShow();
  home.onStart();
  assert.equal(env.creations(), 1);
  assert.equal(env.audio.srcWrites.length, 1);
});

test("music: pending playback keeps the enabled preference and can be cancelled", () => {
  const env = setup(false);
  env.audio.play = function () { this.playCount += 1; };
  const home = env.page("home");
  home.onToggleMusic();
  assert.equal(home.data.musicEnabled, true, "the label follows preference before onPlay");
  assert.equal(env.app.globalData.musicStarting, true);
  env.app.playMusic(true);
  assert.equal(env.audio.playCount, 1);
  home.onToggleMusic();
  assert.equal(env.storage.musicEnabled, false);
  env.handlers.play();
  assert.equal(env.app.isMusicActive(), false);
  env.app.setMusicEnabled(true);
  env.app.playMusic(true);
  env.app.onHide();
  env.handlers.play();
  assert.equal(env.app.isMusicActive(), false);
  assert.equal(env.creations(), 1);
});

test("music: cold launch, hide and pause keep both controls enabled without rewriting preference", () => {
  const env = setup(true);
  const preferenceWrites = [];
  const save = env.wx.setStorageSync;
  env.wx.setStorageSync = (key, value) => {
    if (key === "musicEnabled") preferenceWrites.push(value);
    save(key, value);
  };
  const home = env.page("home");
  home.onShow();
  const game = env.page("game");
  game.onLoad();
  env.app.onShow();
  assert.equal(home.data.musicEnabled, true);
  assert.equal(game.data.musicEnabled, true);
  assert.equal(env.app.globalData.isPlaying, false);
  assert.equal(env.creations(), 0);
  env.app.ensureMusicPlaying();
  assert.equal(env.app.globalData.isPlaying, true);
  env.app.onHide();
  env.handlers.pause();
  assert.equal(env.app.globalData.isPlaying, false);
  assert.equal(env.app.globalData.musicEnabled, true);
  assert.equal(env.storage.musicEnabled, true);
  assert.equal(home.data.musicEnabled, true);
  assert.equal(game.data.musicEnabled, true);
  assert.deepEqual(preferenceWrites, []);
});

test("music: blocked playback retains preference and the next answer resumes the same context", () => {
  const env = setup(true);
  const game = env.page("game");
  game.onLoad();
  env.audio.play = function () {
    this.playCount += 1;
    env.handlers.error({ errMsg: "play not allowed without user interaction" });
  };
  game.onChoose({ currentTarget: { dataset: { day: 0, index: 0 } } });
  assert.equal(env.app.globalData.run.current, 1);
  assert.equal(env.app.globalData.isPlaying, false);
  assert.equal(env.app.globalData.musicEnabled, true);
  assert.equal(env.storage.musicEnabled, true);
  assert.equal(game.data.musicEnabled, true);
  assert.equal(env.toasts.length, 0);
  env.audio.play = function () { this.playCount += 1; env.handlers.play(); };
  game.onChoose({ currentTarget: { dataset: { day: 1, index: 2 } } });
  assert.equal(env.app.globalData.run.current, 2);
  assert.equal(env.app.globalData.run.answers[1], 2);
  assert.equal(env.app.globalData.isPlaying, true);
  assert.equal(env.audio.playCount, 2);
  assert.equal(env.creations(), 1);
  assert.equal(env.audio.srcWrites.length, 1);
});

test("music: toggling a remembered enabled but paused preference turns it off", () => {
  const env = setup(true);
  const home = env.page("home");
  home.onShow();
  home.onToggleMusic();
  assert.equal(env.app.globalData.musicEnabled, false);
  assert.equal(env.storage.musicEnabled, false);
  assert.equal(home.data.musicEnabled, false);
  home.onStart();
  assert.equal(env.creations(), 0);
});

test("music: stored boolean preferences are respected without initialization writes", () => {
  for (const preference of [false, true]) {
    const env = setup(preference);
    const writes = [];
    env.wx.setStorageSync = (key, value) => writes.push([key, value]);
    env.app.onLaunch();
    const home = env.page("home");
    home.onShow();
    assert.equal(env.app.globalData.musicEnabled, preference);
    assert.equal(home.data.musicEnabled, preference);
    assert.equal(env.storage.musicEnabled, preference);
    assert.deepEqual(writes, []);
    if (!preference) {
      home.onStart();
      assert.equal(env.creations(), 0);
    }
  }
});

test("music: missing storage returned as an empty string also defaults on", () => {
  const env = setup("");
  assert.equal(env.app.globalData.musicEnabled, true);
  assert.equal(env.storage.musicEnabled, true);
  assert.equal(env.creations(), 0);
});

test("music: default on survives autoplay rejection and start resumes; explicit off survives relaunch", () => {
  const env = setup();
  const home = env.page("home");
  home.onShow();
  env.app.ensureMusicPlaying();
  env.app.onHide();
  env.audio.play = function () {
    this.playCount += 1;
    env.handlers.error({ errMsg: "autoplay not allowed" });
  };
  env.app.onShow();
  assert.equal(env.app.globalData.musicEnabled, true);
  assert.equal(env.storage.musicEnabled, true);
  assert.equal(home.data.musicEnabled, true);
  assert.equal(env.app.globalData.isPlaying, false);
  assert.equal(env.toasts.length, 0);
  env.audio.play = function () { this.playCount += 1; env.handlers.play(); };
  home.onStart();
  assert.equal(env.app.globalData.isPlaying, true);
  home.onToggleMusic();
  const nextApp = load("app.js", "App", env.wx, null, []);
  nextApp.onLaunch();
  nextApp.onShow();
  assert.equal(nextApp.globalData.musicEnabled, false);
  assert.equal(env.storage.musicEnabled, false);
  assert.equal(nextApp.globalData.audioContext, null);
});
