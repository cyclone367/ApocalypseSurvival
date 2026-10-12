const { calculateScores } = require("./scoring");

function createRun(questionCount) {
  return {
    current: 0,
    answers: Array(questionCount).fill(null),
    feedback: "",
    scores: { survival: 0, social: 0, sanity: 0, chaos: 0 }
  };
}

function recordChoice(run, optionIndex, questions) {
  const question = questions[run.current];
  const option = question && question.options[optionIndex];
  if (!option) throw new RangeError("The selected option does not exist.");

  const answers = run.answers.slice();
  answers[run.current] = optionIndex;
  return {
    current: run.current + 1,
    answers,
    feedback: option.feedback,
    scores: calculateScores(answers, questions)
  };
}

function resetRun(questionCount) {
  return createRun(questionCount);
}

function isValidRun(run, questionCount) {
  if (!run || !Number.isInteger(run.current) || run.current < 0 || run.current > questionCount
    || !Array.isArray(run.answers) || run.answers.length !== questionCount
    || !(run.feedback === null || typeof run.feedback === "string")
    || !run.scores || !["survival", "social", "sanity", "chaos"].every((key) => Number.isFinite(run.scores[key]))) return false;
  // Use indexed reads so sparse arrays cannot pass validation.
  for (let index = 0; index < questionCount; index += 1) {
    const answer = run.answers[index];
    if (answer !== null && (!Number.isInteger(answer) || answer < 0 || answer > 3)) return false;
    if (index < run.current && answer === null) return false;
  }
  return true;
}

function getResumeTarget(run, questionCount) {
  if (!isValidRun(run, questionCount)) return null;
  const answered = run.answers.some((answer) => answer !== null && answer !== undefined);
  if (!answered && run.current === 0) return null;
  return run.current >= questionCount ? "result" : "game";
}

module.exports = { createRun, recordChoice, resetRun, getResumeTarget, isValidRun };
