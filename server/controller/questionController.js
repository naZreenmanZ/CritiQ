// Backward-compatible export. New routes use controller/question.js.
const QuestionController = require('./question');

module.exports = {
  createQuestion: QuestionController.create,
  getQuestions: QuestionController.getById,
};
