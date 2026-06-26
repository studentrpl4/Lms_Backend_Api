const express = require('express');

const router = express.Router();

const progressController = require('../controllers/progressController');


// GET PROGRESS SEMUA COURSE SEORANG STUDENT
// GET /api/progress/my-courses?student_id=11
router.get(
  '/my-courses',
  progressController.getStudentCoursesProgress
);


// GET DETAIL PROGRESS COURSE SEORANG STUDENT
// GET /api/progress/course/1?student_id=11
router.get(
  '/course/:courseId',
  progressController.getProgressByCourse
);


// GET PROGRESS STUDENT DI COURSE TERTENTU (detail + rata-rata skor)
// GET /api/progress/course/1/student/11
router.get(
  '/course/:courseId/student/:studentId',
  progressController.getStudentProgressByCourse
);


// GET ALL STUDENTS PROGRESS DI COURSE TERTENTU
// GET /api/progress/course-students/1
router.get(
  '/course-students/:courseId',
  progressController.getCourseStudentsProgress
);

module.exports = router;