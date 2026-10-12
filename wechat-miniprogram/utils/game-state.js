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

function getResumeTarget(run, questionCount) {
  if (!run || !Array.isArray(run.answers) || run.current < 0) return null;
  const answered = run.answers.some((answer) => answer !== null && answer !== undefined);
  if (!answered && run.current === 0) return null;
  return run.current >= questionCount ? "result" : "game";
}

module.exports = { createRun, recordChoice, resetRun, getResumeTarget };
