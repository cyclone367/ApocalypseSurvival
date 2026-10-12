import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { questions as h5Questions } from "../src/questions.js";
import { results as h5Results } from "../src/results.js";
import { calculateScores as calculateH5Scores, getEnding as getH5Ending } from "../src/scoring.js";

const require = createRequire(import.meta.url);
const { questions } = require("../wechat-miniprogram/data/questions.js");
const { results } = require("../wechat-miniprogram/data/results.js");
const miniScoring = require("../wechat-miniprogram/utils/scoring.js");
const { createRun, recordChoice, resetRun, getResumeTarget } = require("../wechat-miniprogram/utils/game-state.js");
const { createSharePath, createShareTitle } = require("../wechat-miniprogram/utils/share.js");
const { getResultCanvasMetrics, drawResultCardContent } = require("../wechat-miniprogram/utils/result-canvas.js");

test("mini program question and ending data match the H5 source exactly", () => {
  assert.deepEqual(questions, h5Questions);
  assert.deepEqual(results, h5Results);
  assert.equal(questions.length, 15);
  questions.forEach((question, index) => {
    assert.equal(question.day, index + 1);
    assert.equal(question.options.length, 4);
  });
});

test("mini program accumulates the same score and ending as the H5 rules", () => {
  const answers = Array(questions.length).fill(0);
  const miniScores = miniScoring.calculateScores(answers, questions);
  assert.deepEqual(miniScores, calculateH5Scores(answers, h5Questions));
  assert.equal(miniScoring.getEnding(miniScores).title, getH5Ending(miniScores).title);
  const cases = [
    [{ survival: 0, social: 0, sanity: 0, chaos: 24 }, "chaosProtocol"],
    [{ survival: 28, social: 0, sanity: 0, chaos: 0 }, "homeOffice"],
    [{ survival: 30, social: 5, sanity: 10, chaos: 6 }, "extremeSurvivor"],
    [{ survival: 15, social: 30, sanity: 10, chaos: 0 }, "groupAdmin"],
    [{ survival: 10, social: 10, sanity: 30, chaos: 0 }, "commander"],
    [{ survival: 25, social: 10, sanity: 5, chaos: 0 }, "shopkeeper"],
    [{ survival: 10, social: 25, sanity: 5, chaos: 0 }, "goodPerson"],
    [{ survival: 15, social: 5, sanity: 10, chaos: 0 }, "soloPlayer"],
    [{ survival: 0, social: 0, sanity: 0, chaos: 17 }, "humanBug"],
    [{ survival: 0, social: 0, sanity: 0, chaos: 0 }, "luckyDrifter"]
  ];
  cases.forEach(([scores, endingKey]) => {
    assert.deepEqual(miniScoring.getEnding(scores), results[endingKey]);
    assert.deepEqual(miniScoring.getEnding(scores), getH5Ending(scores));
  });
});

test("mini program records choices immediately, preserves feedback, and resets the run", () => {
  const run = createRun(questions.length);
  const next = recordChoice(run, 0, questions);
  assert.equal(next.current, 1);
  assert.equal(next.answers[0], 0);
  assert.equal(next.feedback, questions[0].options[0].feedback);
  assert.notDeepEqual(next.scores, { survival: 0, social: 0, sanity: 0, chaos: 0 });

  const reset = resetRun(questions.length);
  assert.equal(reset.current, 0);
  assert.equal(reset.feedback, "");
  assert.ok(reset.answers.every((answer) => answer === null));
  assert.deepEqual(reset.scores, { survival: 0, social: 0, sanity: 0, chaos: 0 });
  assert.equal(getResumeTarget(run, questions.length), null);
  assert.equal(getResumeTarget(next, questions.length), "game");
});

test("mini program can complete all fifteen days and calculate the final result", () => {
  let run = createRun(questions.length);
  for (let day = 0; day < questions.length; day += 1) {
    run = recordChoice(run, 0, questions);
  }
  assert.equal(run.current, 15);
  assert.equal(miniScoring.getSurvivalDays(run.answers), 15);
  assert.deepEqual(run.scores, calculateH5Scores(run.answers, h5Questions));
  assert.equal(miniScoring.getEnding(run.scores).title, getH5Ending(run.scores).title);
  assert.equal(getResumeTarget(run, questions.length), "result");
});

test("mini program share title reflects the result and links to the native home page", () => {
  assert.equal(createShareTitle(15, "天选混子"), "我在末日里活到了第15天，结局是「天选混子」");
  assert.equal(createSharePath(), "/pages/home/home?from=result");
});

test("mini program result card scales the full canvas for device pixel ratio and exports 1080x1440", () => {
  assert.deepEqual(getResultCanvasMetrics(750, 1000, 2), {
    pixelWidth: 1500,
    pixelHeight: 2000,
    contextScale: 2,
    sourceWidth: 1500,
    sourceHeight: 2000,
    destinationWidth: 1080,
    destinationHeight: 1440
  });
  assert.deepEqual(getResultCanvasMetrics(640, 853.333, 3), {
    pixelWidth: 1920,
    pixelHeight: 2560,
    contextScale: 2.56,
    sourceWidth: 1920,
    sourceHeight: 2560,
    destinationWidth: 1080,
    destinationHeight: 1440
  });
});

test("mini program result card draws every required block inside the full canvas bounds", () => {
  const drawnText = [];
  const drawnRects = [];
  const context = {
    font: "16px sans-serif",
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    textAlign: "left",
    fillRect(x, y, width, height) { drawnRects.push({ x, y, width, height, fillStyle: this.fillStyle }); },
    strokeRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    fillText(text, x, y) { drawnText.push({ text, x, y }); },
    measureText(text) {
      const size = Number.parseInt(this.font.match(/(\d+)px/)?.[1] ?? "16", 10);
      return { width: Array.from(text).length * size * 0.85 };
    }
  };
  const data = {
    endingNumber: "隐藏彩蛋",
    endingTitle: results.homeOffice.title,
    endingCategory: "极端谨慎",
    days: 15,
    evaluation: results.homeOffice.evaluation.replace(/^系统评价：/, ""),
    attributes: [
      { label: "生存", value: 29 },
      { label: "社交", value: 5 },
      { label: "理智", value: 20 },
      { label: "混乱", value: 5 }
    ]
  };

  drawResultCardContent(context, data);
  for (const required of [
    data.endingNumber, data.endingTitle, data.endingCategory, "15 / 15",
    "生存", "社交", "理智", "混乱", "系统评价",
    data.evaluation, "末日来了，你能活过第几天？"
  ]) {
    assert.ok(drawnText.some(({ text }) => text.includes(required)), `expected card text: ${required}`);
  }
  assert.equal(drawnRects.filter(({ fillStyle }) => ["#c3aa76", "#83aaa0", "#c66f5c"].includes(fillStyle)).length >= 4, true);
  assert.ok(drawnText.every(({ y }) => y > 0 && y < 1000));
});
