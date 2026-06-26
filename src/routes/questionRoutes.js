const express = require('express');
const router = express.Router();

const questionController = require('../controllers/questionController');

const {
  verifyToken,
  checkRole
} = require('../middleware/authMiddleware');


// CREATE QUESTION BY QUIZ
router.post(
  '/quiz/:quiz_id',
  verifyToken,
  checkRole('admin', 'teacher'),
  questionController.createQuestion
);


// GET QUESTIONS BY QUIZ
router.get(
  '/quiz/:quiz_id',
  verifyToken,
  checkRole('admin', 'teacher', 'student'),
  questionController.getQuestionsByQuiz
);


// GET QUESTION BY ID
router.get(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  questionController.getQuestionById
);

router.put(
  '/quiz/:quiz_id/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  questionController.updateQuestion
);

router.delete(
  '/quiz/:quiz_id/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  questionController.deleteQuestion
);


module.exports = router;