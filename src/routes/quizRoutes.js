const express = require('express');
const router = express.Router();

const quizController = require('../controllers/quizController');

const {
  verifyToken,
  checkRole
} = require('../middleware/authMiddleware');


// CREATE QUIZ
router.post(
  '/',
  verifyToken,
  checkRole('admin', 'teacher'),
  quizController.createQuiz
);


// GET ALL QUIZZES
router.get(
  '/',
  quizController.getQuizzes
);


// GET QUIZZES BY MODULE
router.get(
  '/module/:module_id',
  quizController.getQuizzesByModule
);


// GET QUIZ BY ID
router.get(
  '/:id',
  quizController.getQuizById
);


// UPDATE QUIZ
router.put(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  quizController.updateQuiz
);


// DELETE QUIZ
router.delete(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  quizController.deleteQuiz
);


module.exports = router;