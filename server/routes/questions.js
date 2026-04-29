const router = require('express').Router();
const QuestionController = require('../controller/question');

router.post('/', QuestionController.create);
router.get('/:id', QuestionController.getById);

module.exports = router;
