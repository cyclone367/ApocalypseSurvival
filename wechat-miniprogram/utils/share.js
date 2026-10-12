function createShareTitle(days, endingTitle) {
  return `我在末日里活到了第${days}天，结局是「${endingTitle}」`;
}

function createSharePath() {
  return "/pages/home/home?from=result";
}

module.exports = { createShareTitle, createSharePath };
