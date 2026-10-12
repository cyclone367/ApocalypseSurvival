const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createRequire } = require("node:module");
const { questions } = require("../data/questions");
const { createRun, recordChoice, isValidRun, getResumeTarget } = require("../utils/game-state");
const { calculateScores } = require("../utils/scoring");
const { getSceneStage } = require("../utils/scene-stage");

function loadDefinition(relativePath, kind, wx, app) {
  const filename = path.resolve(__dirname, "..", relativePath);
  let definition;
  vm.runInNewContext(fs.readFileSync(filename, "utf8"), {
    require: createRequire(filename), console, wx, getApp: () => app,
    [kind]: (value) => { definition = value; }
  }, { filename });
  definition.data = definition.data && { ...definition.data };
  definition.setData = function (data, callback) {
    Object.assign(this.data, data);
    if (callback) callback();
  };
  return definition;
}

function makeApp(run = createRun(15)) {
  return {
    globalData: { run, musicEnabled: true },
    saveRun(value) { this.globalData.run = value; },
    isMusicActive() { return false; },
    ensureMusicPlaying() {}
  };
}

function completeRun(answers = Array(15).fill(0)) {
  return { current: 15, answers, scores: calculateScores(answers, questions), feedback: "" };
}

test("scenes: stage boundaries map to the four prepared JPEGs", () => {
  for (const [day, stage] of [[1, 1], [3, 1], [4, 2], [7, 2], [8, 3], [11, 3], [12, 4], [15, 4]]) {
    assert.equal(getSceneStage(day), stage);
    const bytes = fs.readFileSync(path.resolve(__dirname, `../assets/scenes/stage-${stage}.jpg`));
    assert.deepEqual(Array.from(bytes.subarray(0, 3)), [255, 216, 255]);
  }
});

test("scenes: restored days show the corresponding picture and all four unchanged options", () => {
  for (let day = 1; day <= 15; day += 1) {
    let run = createRun(15);
    for (let previous = 1; previous < day; previous += 1) run = recordChoice(run, previous % 4, questions);
    const before = JSON.stringify(run);
    const app = makeApp(run);
    const page = loadDefinition("pages/game/game.js", "Page", {}, app);
    page.onLoad();
    assert.equal(page.data.sceneImage, `/assets/scenes/stage-${getSceneStage(day)}.jpg`);
    assert.equal(page.data.sceneStage, getSceneStage(day));
    assert.equal(page.data.question.day, day);
    assert.equal(page.data.options.length, 4);
    assert.deepEqual(page.data.options, questions[day - 1].options);
    assert.equal(JSON.stringify(app.globalData.run), before, "scene refresh does not change the run");
  }
});

test("scenes: previous day crosses stages and answering retains existing score and progress behavior", () => {
  for (const day of [4, 8, 12]) {
    let run = createRun(15);
    for (let previous = 1; previous < day; previous += 1) run = recordChoice(run, 0, questions);
    const app = makeApp(run);
    const page = loadDefinition("pages/game/game.js", "Page", {}, app);
    page.onLoad();
    const scoresBefore = { ...run.scores };
    page.onPrevious();
    assert.equal(page.data.question.day, day - 1);
    assert.equal(page.data.sceneImage, `/assets/scenes/stage-${getSceneStage(day - 1)}.jpg`);
    assert.equal(page.data.sceneStage, getSceneStage(day - 1));
    assert.deepEqual(app.globalData.run.scores, scoresBefore);
    page.onChoose({ currentTarget: { dataset: { day: day - 2, index: 3 } } });
    assert.equal(page.data.question.day, day);
    assert.equal(page.data.sceneImage, `/assets/scenes/stage-${getSceneStage(day)}.jpg`);
    assert.equal(page.data.sceneStage, getSceneStage(day));
    assert.equal(app.globalData.run.current, day - 1);
    assert.equal(app.globalData.run.answers[day - 2], 3);
    assert.deepEqual(app.globalData.run.scores, calculateScores(app.globalData.run.answers, questions));
    assert.equal(page.data.percent, Math.round((day - 1) / 15 * 100));
    assert.equal(page.choiceLocked, false);
  }
});

test("release: queued taps cannot answer the next day before or after render", () => {
  const app = makeApp();
  const page = loadDefinition("pages/game/game.js", "Page", {}, app);
  page.onLoad();
  const callbacks = [];
  page.setData = function (data, callback) {
    Object.assign(this.data, data);
    if (callback) callbacks.push(callback);
  };
  const tap = (day, index = 0) => ({ currentTarget: { dataset: { day, index } } });
  page.onChoose(tap(0));
  page.onChoose(tap(0));
  assert.equal(app.globalData.run.current, 1);
  page.onPrevious();
  assert.equal(app.globalData.run.current, 1);
  callbacks.shift()();
  page.onChoose(tap(0));
  assert.equal(app.globalData.run.current, 1);
  page.onChoose(tap(1));
  assert.equal(app.globalData.run.current, 2);
  callbacks.shift()();
  page.onPrevious();
  assert.equal(app.globalData.run.current, 1);
  page.onChoose(tap(1, 3));
  assert.equal(app.globalData.run.answers[1], 3);
  assert.deepEqual(app.globalData.run.scores, calculateScores(app.globalData.run.answers, questions));
});

test("release: final choice stays locked until navigation completes", () => {
  let run = createRun(15);
  for (let i = 0; i < 14; i += 1) run = recordChoice(run, 0, questions);
  const app = makeApp(run);
  let navigation;
  const page = loadDefinition("pages/game/game.js", "Page", { redirectTo(value) { navigation = value; } }, app);
  page.onLoad();
  const event = { currentTarget: { dataset: { day: 14, index: 1 } } };
  page.onChoose(event);
  page.onChoose(event);
  assert.equal(app.globalData.run.current, 15);
  assert.equal(page.choiceLocked, true);
  navigation.success();
  assert.equal(page.choiceLocked, false);
});

test("release: malformed runs and illegal complete answers cannot resume results", () => {
  const good = completeRun();
  const broken = [
    null, {}, { ...good, current: "15" }, { ...good, current: -1 },
    { ...good, current: 16 }, { ...good, current: 1.5 },
    { ...good, answers: [0] }, { ...good, answers: Array(15) },
    { ...good, answers: Array(15).fill(undefined) },
    { ...good, answers: Array(15).fill(4) }, { ...good, answers: Array(15).fill("0") },
    { ...good, answers: Array(15).fill(null) }, { ...good, feedback: {} },
    { ...good, scores: { ...good.scores, social: Infinity } },
    { ...good, scores: { survival: 1 } }
  ];
  for (const run of broken) {
    assert.equal(isValidRun(run, 15), false);
    assert.equal(getResumeTarget(run, 15), null);
    let redirected = false;
    const page = loadDefinition("pages/result/result.js", "Page", { reLaunch() { redirected = true; } }, makeApp(run));
    assert.doesNotThrow(() => page.onLoad());
    assert.equal(redirected, true);
    assert.equal(page.data.endingTitle, "");
  }
  assert.equal(isValidRun({ ...good, feedback: null }, 15), true);
  const revising = { ...good, current: 3 };
  assert.equal(getResumeTarget(revising, 15), "game");
});

test("release: storage corruption resets only the run; all storage exceptions remain playable", () => {
  const values = { musicEnabled: true, survivalRun: { current: 15, answers: [4] } };
  const removed = [];
  const wx = {
    getStorageSync: (key) => values[key],
    setStorageSync: (key, value) => { values[key] = value; },
    removeStorageSync: (key) => { removed.push(key); delete values[key]; },
    showToast() {}, createInnerAudioContext() { throw new Error("Audio must remain dormant"); }
  };
  const app = loadDefinition("app.js", "App", wx);
  app.onLaunch();
  assert.equal(app.globalData.run, null);
  assert.deepEqual(removed, ["survivalRun"]);
  assert.equal(values.musicEnabled, true);
  assert.doesNotThrow(() => app.playMusic());
  const fresh = app.createRun();
  assert.equal(isValidRun(fresh, 15), true);
  const good = completeRun();
  values.survivalRun = good;
  app.onLaunch();
  assert.equal(app.globalData.run, good);
  for (const method of ["getStorageSync", "setStorageSync", "removeStorageSync"]) {
    wx[method] = () => { throw new Error("storage unavailable"); };
  }
  assert.doesNotThrow(() => app.onLaunch());
  assert.doesNotThrow(() => app.createRun());
  assert.equal(isValidRun(app.globalData.run, 15), true);
  assert.doesNotThrow(() => app.clearRun());
  assert.equal(app.globalData.run, null);
});

test("release: restored music preference needs a gesture before playback", () => {
  const wx = {
    getStorageSync: (key) => key === "musicEnabled",
    setStorageSync() {}, showToast() { throw new Error("No missing music toast expected"); },
    createInnerAudioContext() { throw new Error("No audio should be created"); }, navigateTo() {}
  };
  const app = loadDefinition("app.js", "App", wx);
  app.onLaunch();
  const home = loadDefinition("pages/home/home.js", "Page", wx, app);
  home.onShow();
  app.playMusic();
  app.onShow();
  const game = loadDefinition("pages/game/game.js", "Page", wx, app);
  game.onLoad();
  assert.equal(app.globalData.audioContext, null);
  for (const name of ["home", "game"]) {
    const wxml = fs.readFileSync(path.resolve(__dirname, `../pages/${name}/${name}.wxml`), "utf8");
    assert.equal(wxml.includes('bindtap="onToggleMusic"'), true);
  }
});

function makeCardPage(stage) {
  const app = makeApp(completeRun());
  const toasts = [];
  let pendingExport;
  const context = {
    font: "", scale() {}, fillRect() { if (stage === "draw") throw new Error("draw failed"); },
    strokeRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fillText() {},
    measureText(text) { return { width: text.length * Number.parseInt(this.font) * 0.85 }; }
  };
  const canvas = { getContext() { if (stage === "context") throw new Error("context failed"); return context; } };
  const wx = {
    showToast(value) { toasts.push(value.title); },
    getSystemInfoSync() { if (stage === "metrics") throw new Error("system failed"); return { pixelRatio: 2 }; },
    createSelectorQuery() {
      if (stage === "query") throw new Error("query failed");
      return { in() { return this; }, select() { return this; }, fields() { return this; },
        exec(callback) { callback(stage === "missing" ? [] : [{ node: canvas, width: 750, height: 1000 }]); } };
    },
    canvasToTempFilePath(options) {
      if (stage === "exportThrow") throw new Error("export threw");
      if (stage === "exportFail") return options.fail(new Error("export failed"));
      if (stage === "pending") { pendingExport = options; return; }
      options.success({ tempFilePath: "/temp/card.png" });
    },
    previewImage(options) {
      if (stage === "previewThrow") throw new Error("preview threw");
      if (stage === "previewFail") return options.fail(new Error("preview failed"));
      options.success();
    }, reLaunch() {}
  };
  const page = loadDefinition("pages/result/result.js", "Page", wx, app);
  page.onLoad();
  return { page, toasts, wx, pending: () => pendingExport };
}

test("release: Canvas failures restore generation and preserve current result and sharing", () => {
  for (const stage of ["query", "missing", "metrics", "context", "draw", "exportThrow", "exportFail", "previewThrow", "previewFail"]) {
    const { page, toasts, wx } = makeCardPage(stage);
    const title = page.data.endingTitle;
    const share = page.onShareAppMessage();
    assert.doesNotThrow(() => page.onGenerateCard(), stage);
    assert.equal(page.data.drawingCard, false, stage);
    assert.equal(page.cardLocked, false, stage);
    assert.equal(page.data.endingTitle, title);
    assert.deepEqual(page.onShareAppMessage(), share);
    assert.equal(toasts.length, 1);
    page.onGenerateCard();
    assert.equal(toasts.length, 2, "retry remains possible");
    Object.assign(wx, makeCardPage("ok").wx);
    page.onGenerateCard();
    assert.equal(page.data.drawingCard, false, "successful retry completes");
    assert.equal(page.cardLocked, false);
  }
});

test("release: only one Canvas job starts while export is pending; success unlocks", () => {
  const { page, pending, wx } = makeCardPage("pending");
  page.onGenerateCard();
  const first = pending();
  page.onGenerateCard();
  assert.equal(pending(), first);
  assert.equal(page.data.drawingCard, true);
  first.success({ tempFilePath: "/temp/card.png" });
  assert.equal(page.data.drawingCard, false);
  assert.equal(page.cardLocked, false);
  wx.canvasToTempFilePath = () => { throw new Error("new attempt"); };
  page.onGenerateCard();
  assert.equal(page.data.drawingCard, false);
});

test("release: restarting clears the run during export; late callbacks cannot reopen preview", () => {
  const { wx, pending } = makeCardPage("pending");
  let restarted = false;
  // Exercise the existing restart handler independently of card state.
  const app = makeApp(completeRun());
  app.clearRun = () => { app.globalData.run = null; };
  wx.reLaunch = () => { restarted = true; };
  const result = loadDefinition("pages/result/result.js", "Page", wx, app);
  result.onLoad();
  result.onGenerateCard();
  const exportJob = pending();
  result.onRestart();
  result.onUnload();
  assert.equal(restarted, true);
  assert.equal(app.globalData.run, null);
  wx.previewImage = () => { throw new Error("Old result must not reopen a preview"); };
  assert.doesNotThrow(() => exportJob.success({ tempFilePath: "/temp/old.png" }));
  assert.equal(result.cardLocked, false);
});

test("release: legal negative score stays numeric but has a zero-width attribute bar", () => {
  const answers = questions.map((question) => {
    const min = Math.min(...question.options.map((option) => option.scores.social));
    return question.options.findIndex((option) => option.scores.social === min);
  });
  const run = completeRun(answers);
  const original = { ...run.scores };
  const app = makeApp(run);
  const page = loadDefinition("pages/result/result.js", "Page", {}, app);
  page.onLoad();
  const social = page.data.attributes.find((attribute) => attribute.key === "social");
  assert.equal(social.value, -7);
  assert.equal(social.percent, 0);
  assert.ok(page.data.attributes.every((attribute) => attribute.percent >= 0 && attribute.percent <= 100));
  assert.deepEqual(run.scores, original);
  const wxml = fs.readFileSync(path.resolve(__dirname, "../pages/result/result.wxml"), "utf8");
  assert.ok(wxml.includes("width: {{item.percent}}%"));
});
