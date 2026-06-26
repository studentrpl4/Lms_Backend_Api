const express = require('express');

const router = express.Router();

const submissionController = require('../controllers/submissionController');

const {
  verifyToken,
  checkRole
} = require('../middleware/authMiddleware');


// CREATE SUBMISSION / PENGERJAAN SISWA
router.post(
  '/',
  verifyToken,
  checkRole('student'),
  submissionController.createSubmission
);


// GET ALL SUBMISSIONS
router.get(
  '/',
  verifyToken,
  checkRole('admin', 'teacher'),
  submissionController.getSubmissions
);


// GET MY SUBMISSIONS
router.get(
  '/my',
  verifyToken,
  checkRole('student'),
  submissionController.getMySubmissions
);


// GET SUBMISSIONS BY ASSIGNMENT
router.get(
  '/assignment/:assignment_id',
  verifyToken,
  checkRole('admin', 'teacher'),
  submissionController.getSubmissionsByAssignment
);


// GET SUBMISSION BY ID
router.get(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher', 'student'),
  submissionController.getSubmissionById
);


// UPDATE SUBMISSION OLEH SISWA
router.put(
  '/:id',
  verifyToken,
  checkRole('student'),
  submissionController.updateSubmission
);


// NILAI SUBMISSION OLEH TEACHER / ADMIN
router.patch(
  '/:id/grade',
  verifyToken,
  checkRole('admin', 'teacher'),
  submissionController.gradeSubmission
);


// DELETE SUBMISSION
router.delete(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher', 'student'),
  submissionController.deleteSubmission
);

module.exports = router;
