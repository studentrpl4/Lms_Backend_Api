const express = require('express');
const router = express.Router();

const quizResultController = require('../controllers/quizResultController');

const {
  verifyToken,
  checkRole
} = require('../middleware/authMiddleware');


// SUBMIT QUIZ BY STUDENT
router.post(
  '/quiz/:quiz_id/submit',
  verifyToken,
  checkRole('student'),
  quizResultController.submitQuiz
);


// GET ALL QUIZ RESULTS
router.get(
  '/',
  verifyToken,
  checkRole('admin', 'teacher'),
  quizResultController.getQuizResults
);


// GET MY QUIZ RESULTS
router.get(
  '/my',
  verifyToken,
  checkRole('student'),
  quizResultController.getMyQuizResults
);


// GET RESULTS BY QUIZ
router.get(
  '/quiz/:quiz_id',
  verifyToken,
  checkRole('admin', 'teacher'),
  quizResultController.getResultsByQuiz
);


// GET RESULT BY ID
router.get(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher', 'student'),
  quizResultController.getResultById
);


// DELETE RESULT
router.delete(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  quizResultController.deleteResult
);


module.exports = router;