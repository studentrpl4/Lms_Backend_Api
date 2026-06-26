const db = require('../config/db');

exports.getDashboard = async (req, res) => {
  try {

    const [[users]] = await db.promise().query(
      'SELECT COUNT(*) AS total_users FROM users'
    );

    const [[teachers]] = await db.promise().query(
      "SELECT COUNT(*) AS total_teachers FROM users WHERE role='teacher'"
    );

    const [[students]] = await db.promise().query(
      "SELECT COUNT(*) AS total_students FROM users WHERE role='student'"
    );

    const [[categories]] = await db.promise().query(
      'SELECT COUNT(*) AS total_categories FROM categories'
    );

    const [[courses]] = await db.promise().query(
      'SELECT COUNT(*) AS total_courses FROM courses'
    );

    const [[modules]] = await db.promise().query(
      'SELECT COUNT(*) AS total_modules FROM modules'
    );

    const [[assignments]] = await db.promise().query(
      'SELECT COUNT(*) AS total_assignments FROM assignments'
    );

    const [[submissions]] = await db.promise().query(
      'SELECT COUNT(*) AS total_submissions FROM submissions'
    );

    const [[quizzes]] = await db.promise().query(
      'SELECT COUNT(*) AS total_quizzes FROM quizzes'
    );

    const [[quizResults]] = await db.promise().query(
      'SELECT COUNT(*) AS total_quiz_results FROM quiz_results'
    );

    res.status(200).json({
      total_users: users.total_users,
      total_teachers: teachers.total_teachers,
      total_students: students.total_students,
      total_categories: categories.total_categories,
      total_courses: courses.total_courses,
      total_modules: modules.total_modules,
      total_assignments: assignments.total_assignments,
      total_submissions: submissions.total_submissions,
      total_quizzes: quizzes.total_quizzes,
      total_quiz_results: quizResults.total_quiz_results
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};