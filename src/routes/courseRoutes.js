const express = require('express');

const router = express.Router();

const courseController = require('../controllers/courseController');

const {
  verifyToken,
  checkRole
} = require('../middleware/authMiddleware');


// CREATE COURSE
router.post(
  '/',
  verifyToken,
  checkRole('admin', 'teacher'),
  courseController.createCourse
);


// GET ALL
router.get(
  '/',
  courseController.getCourses
);


// GET BY ID
router.get(
  '/:id',
  courseController.getCourseById
);


// UPDATE
router.put(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  courseController.updateCourse
);


// DELETE
router.delete(
  '/:id',
  verifyToken,
  checkRole('admin'),
  courseController.deleteCourse
);

module.exports = router;