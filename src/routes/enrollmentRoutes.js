const express = require('express');

const router = express.Router();

const enrollmentController = require('../controllers/enrollmentController');

const {
  verifyToken,
  checkRole
} = require('../middleware/authMiddleware');


// ENROLL TO COURSE (student)
router.post(
  '/',
  verifyToken,
  checkRole('admin', 'student'),
  enrollmentController.enrollCourse
);


// GET ALL ENROLLMENTS (admin, teacher)
router.get(
  '/',
  verifyToken,
  checkRole('admin', 'teacher'),
  enrollmentController.getEnrollments
);


// GET MY ENROLLMENTS (student - courses yang diikuti)
router.get(
  '/my',
  verifyToken,
  checkRole('admin', 'student'),
  enrollmentController.getMyEnrollments
);


// GET ENROLLMENTS BY COURSE ID (admin, teacher)
router.get(
  '/course/:courseId',
  verifyToken,
  checkRole('admin', 'teacher'),
  enrollmentController.getEnrollmentsByCourse
);


// GET ENROLLMENT BY ID (admin, teacher)
router.get(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  enrollmentController.getEnrollmentById
);


// UPDATE ENROLLMENT STATUS (admin, teacher)
router.put(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  enrollmentController.updateEnrollmentStatus
);


// DELETE ENROLLMENT / UNENROLL (admin)
router.delete(
  '/:id',
  verifyToken,
  checkRole('admin'),
  enrollmentController.deleteEnrollment
);

module.exports = router;