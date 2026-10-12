function getSceneStage(day) {
  if (day <= 3) return 1;
  if (day <= 7) return 2;
  if (day <= 11) return 3;
  return 4;
}

module.exports = { getSceneStage };
