const { wrapAsync } = require('../lib/wrapAsync');
const { AppError, success } = require('../lib/http');
const { sanitizePayload, validateRequired, validateQuestions } = require('../lib/validate');
const QuestionService = require('../services/question');

const create = async (req, res) => {
  const body = sanitizePayload(req.body);
  validateRequired(body, ['productName', 'productDescription', 'productImageUrl', 'isOrderIdTracking', 'questions']);
  validateQuestions(body.questions);

  if (body.isOrderIdTracking === true) {
    validateRequired(body, ['reviewDate']);
  }

  if (body.isOrderIdTracking === false) {
    validateRequired(body, ['excelFile']);
  }

  const payload = {
    productName: body.productName,
    productDescription: body.productDescription,
    productImageUrl: body.productImageUrl,
    isOrderIdTracking: body.isOrderIdTracking,
    reviewDate: body.isOrderIdTracking ? body.reviewDate : null,
    excelFile: !body.isOrderIdTracking ? body.excelFile : null,
    questions: body.questions,
  };

  const questionSet = await QuestionService.create(payload);

  return success(res, {
    statusCode: 201,
    message: 'Form submitted successfully!',
    data: questionSet,
  });
};

const getById = async (req, res) => {
  const { id } = req.params;
  const questionSet = await QuestionService.getById(id);

  if (!questionSet) {
    throw new AppError('Questions not found', 404);
  }

  return success(res, {
    message: 'Questions fetched successfully',
    data: {
      isOrderIdTracking: questionSet.isOrderIdTracking,
      questions: questionSet.questions,
    },
  });
};

module.exports = {
  create: wrapAsync(create),
  getById: wrapAsync(getById),
};
