const db = require('../config/db');


// ================= GET PROGRESS SEMUA COURSE SEORANG STUDENT =================
// GET /api/progress/my-courses?student_id=11
exports.getStudentCoursesProgress = (req, res) => {

  const studentId = req.query.student_id;

  if (!studentId) {
    return res.status(400).json({
      message: 'student_id wajib diisi via query params'
    });
  }

  const sql = `
    SELECT
      enrollments.id AS enrollment_id,
      enrollments.status AS enrollment_status,
      enrollments.enrolled_at,
      courses.id AS course_id,
      courses.title AS course_title,
      courses.description AS course_description,
      courses.level AS course_level,
      courses.thumbnail,
      users.full_name AS teacher_name,
      categories.name AS category_name,
      (
        SELECT COUNT(*)
        FROM modules
        JOIN quizzes ON quizzes.module_id = modules.id
        WHERE modules.course_id = courses.id
      ) AS total_quizzes,
      (
        SELECT COUNT(*)
        FROM modules
        JOIN assignments ON assignments.module_id = modules.id
        WHERE modules.course_id = courses.id
      ) AS total_assignments,
      (
        SELECT COUNT(*)
        FROM modules
        JOIN quizzes ON quizzes.module_id = modules.id
        JOIN quiz_results ON quiz_results.quiz_id = quizzes.id AND quiz_results.student_id = ?
        WHERE modules.course_id = courses.id
      ) AS completed_quizzes,
      (
        SELECT COUNT(*)
        FROM modules
        JOIN assignments ON assignments.module_id = modules.id
        JOIN submissions ON submissions.assignment_id = assignments.id AND submissions.student_id = ?
        WHERE modules.course_id = courses.id
      ) AS completed_submissions
    FROM enrollments
    JOIN courses ON enrollments.course_id = courses.id
    JOIN users ON courses.teacher_id = users.id
    JOIN categories ON courses.category_id = categories.id
    WHERE enrollments.student_id = ?
    ORDER BY enrollments.enrolled_at DESC
  `;

  db.query(sql, [studentId, studentId, studentId], (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    const data = result.map((row) => {
      const totalQuizzes = Number(row.total_quizzes) || 0;
      const totalAssignments = Number(row.total_assignments) || 0;
      const completedQuizzes = Number(row.completed_quizzes) || 0;
      const completedSubmissions = Number(row.completed_submissions) || 0;
      const totalTasks = totalQuizzes + totalAssignments;
      const completedTasks = completedQuizzes + completedSubmissions;
      const progressPercentage = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

      return {
        enrollment_id: row.enrollment_id,
        enrollment_status: row.enrollment_status,
        enrolled_at: row.enrolled_at,
        course_id: row.course_id,
        course_title: row.course_title,
        course_description: row.course_description,
        course_level: row.course_level,
        thumbnail: row.thumbnail,
        teacher_name: row.teacher_name,
        category_name: row.category_name,
        total_quizzes: totalQuizzes,
        total_assignments: totalAssignments,
        completed_quizzes: completedQuizzes,
        completed_submissions: completedSubmissions,
        total_tasks: totalTasks,
        completed_tasks: completedTasks,
        progress_percentage: progressPercentage
      };
    });

    res.json(data);
  });
};


// ================= GET DETAIL PROGRESS COURSE SEORANG STUDENT =================
// GET /api/progress/course/1?student_id=11
exports.getProgressByCourse = (req, res) => {

  const { courseId } = req.params;
  const studentId = req.query.student_id;

  if (!studentId) {
    return res.status(400).json({
      message: 'student_id wajib diisi via query params'
    });
  }

  // Cek apakah student terdaftar di course ini
  const checkSql = `
    SELECT id
    FROM enrollments
    WHERE student_id = ? AND course_id = ?
  `;

  db.query(checkSql, [studentId, courseId], (err, enrollment) => {

    if (err) {
      return res.status(500).json(err);
    }

    if (enrollment.length === 0) {
      return res.status(404).json({
        message: 'Student belum terdaftar di course ini'
      });
    }

    // Ambil semua submissions student di course ini
    const submissionSql = `
      SELECT
        s.id AS submission_id,
        a.id AS assignment_id,
        a.title AS assignment_title,
        a.deadline,
        a.instructions,
        m.title AS module_title,
        m.order_number,
        s.score,
        s.note,
        s.submitted_at
      FROM modules m
      JOIN assignments a ON a.module_id = m.id
      LEFT JOIN submissions s ON s.assignment_id = a.id AND s.student_id = ?
      WHERE m.course_id = ?
      ORDER BY m.order_number ASC, a.deadline ASC
    `;

    // Ambil semua quiz results student di course ini
    const quizSql = `
      SELECT
        qr.id AS result_id,
        q.id AS quiz_id,
        q.title AS quiz_title,
        m.title AS module_title,
        m.order_number,
        qr.score,
        qr.submitted_at
      FROM modules m
      JOIN quizzes q ON q.module_id = m.id
      LEFT JOIN quiz_results qr ON qr.quiz_id = q.id AND qr.student_id = ?
      WHERE m.course_id = ?
      ORDER BY m.order_number ASC
    `;

    db.query(submissionSql, [studentId, courseId], (subErr, submissions) => {

      if (subErr) {
        return res.status(500).json(subErr);
      }

      db.query(quizSql, [studentId, courseId], (quizErr, quizzes) => {

        if (quizErr) {
          return res.status(500).json(quizErr);
        }

        const totalAssignments = submissions.length;
        const completedSubmissions = submissions.filter(
          (s) => s.submission_id !== null
        ).length;

        const totalQuizzes = quizzes.length;
        const completedQuizzes = quizzes.filter(
          (q) => q.submitted_at !== null
        ).length;

        const totalTasks = totalAssignments + totalQuizzes;
        const completedTasks = completedSubmissions + completedQuizzes;
        const progressPercentage = totalTasks > 0
          ? Math.round((completedTasks / totalTasks) * 100)
          : 0;

        res.json({
          student_id: Number(studentId),
          course_id: Number(courseId),
          total_assignments: totalAssignments,
          completed_submissions: completedSubmissions,
          total_quizzes: totalQuizzes,
          completed_quizzes: completedQuizzes,
          total_tasks: totalTasks,
          completed_tasks: completedTasks,
          progress_percentage: progressPercentage,
          submissions: submissions.map((s) => ({
            submission_id: s.submission_id,
            assignment_id: s.assignment_id,
            assignment_title: s.assignment_title,
            instructions: s.instructions,
            deadline: s.deadline,
            module_title: s.module_title,
            score: s.score !== null ? Number(s.score) : null,
            note: s.note,
            submitted_at: s.submitted_at,
            status: s.submission_id ? 'submitted' : 'not_submitted'
          })),
          quizzes: quizzes.map((q) => ({
            result_id: q.result_id,
            quiz_id: q.quiz_id,
            quiz_title: q.quiz_title,
            module_title: q.module_title,
            score: q.score !== null ? Number(q.score) : null,
            submitted_at: q.submitted_at,
            status: q.submitted_at ? 'completed' : 'not_started'
          }))
        });
      });
    });
  });
};


// ================= GET PROGRESS STUDENT DI COURSE (DETAIL + RATA-RATA SKOR) =================
// GET /api/progress/course/1/student/11
exports.getStudentProgressByCourse = (req, res) => {

  const { courseId, studentId } = req.params;

  // Cek apakah student terdaftar di course ini
  const checkSql = `
    SELECT
      enrollments.id,
      enrollments.status,
      users.full_name,
      users.email
    FROM enrollments
    JOIN users ON enrollments.student_id = users.id
    WHERE enrollments.student_id = ? AND enrollments.course_id = ?
  `;

  db.query(checkSql, [studentId, courseId], (err, enrollment) => {

    if (err) {
      return res.status(500).json(err);
    }

    if (enrollment.length === 0) {
      return res.status(404).json({
        message: 'Student tidak terdaftar di course ini'
      });
    }

    const student = enrollment[0];

    const submissionSql = `
      SELECT
        s.score,
        s.submitted_at
      FROM modules m
      JOIN assignments a ON a.module_id = m.id
      JOIN submissions s ON s.assignment_id = a.id AND s.student_id = ?
      WHERE m.course_id = ?
        AND s.id IS NOT NULL
    `;

    const quizSql = `
      SELECT
        qr.score,
        qr.submitted_at
      FROM modules m
      JOIN quizzes q ON q.module_id = m.id
      JOIN quiz_results qr ON qr.quiz_id = q.id AND qr.student_id = ?
      WHERE m.course_id = ?
    `;

    const totalSql = `
      SELECT
        (
          SELECT COUNT(*)
          FROM modules m
          JOIN assignments a ON a.module_id = m.id
          WHERE m.course_id = ?
        ) AS total_assignments,
        (
          SELECT COUNT(*)
          FROM modules m
          JOIN quizzes q ON q.module_id = m.id
          WHERE m.course_id = ?
        ) AS total_quizzes,
        (
          SELECT COUNT(*)
          FROM modules m
          JOIN quizzes q ON q.module_id = m.id
          JOIN quiz_results qr ON qr.quiz_id = q.id AND qr.student_id = ?
          WHERE m.course_id = ?
        ) AS completed_quizzes,
        (
          SELECT COUNT(*)
          FROM modules m
          JOIN assignments a ON a.module_id = m.id
          JOIN submissions s ON s.assignment_id = a.id AND s.student_id = ?
          WHERE m.course_id = ?
            AND s.id IS NOT NULL
        ) AS completed_submissions
    `;

    db.query(totalSql, [courseId, courseId, studentId, courseId, studentId, courseId], (totalErr, totalResult) => {

      if (totalErr) {
        return res.status(500).json(totalErr);
      }

      const total = totalResult[0];
      const totalAssignments = Number(total.total_assignments) || 0;
      const totalQuizzes = Number(total.total_quizzes) || 0;
      const completedSubmissions = Number(total.completed_submissions) || 0;
      const completedQuizzes = Number(total.completed_quizzes) || 0;
      const totalTasks = totalAssignments + totalQuizzes;
      const completedTasks = completedSubmissions + completedQuizzes;
      const progressPercentage = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

      db.query(submissionSql, [studentId, courseId], (subErr, subScores) => {

        if (subErr) {
          return res.status(500).json(subErr);
        }

        db.query(quizSql, [studentId, courseId], (quizErr, quizScores) => {

          if (quizErr) {
            return res.status(500).json(quizErr);
          }

          const avgSubmissionScore = subScores.length > 0
            ? Number((subScores.reduce((a, b) => a + Number(b.score), 0) / subScores.length).toFixed(2))
            : null;

          const avgQuizScore = quizScores.length > 0
            ? Number((quizScores.reduce((a, b) => a + Number(b.score), 0) / quizScores.length).toFixed(2))
            : null;

          res.json({
            student_id: Number(studentId),
            student_name: student.full_name,
            student_email: student.email,
            enrollment_status: student.status,
            course_id: Number(courseId),
            total_assignments: totalAssignments,
            completed_submissions: completedSubmissions,
            total_quizzes: totalQuizzes,
            completed_quizzes: completedQuizzes,
            total_tasks: totalTasks,
            completed_tasks: completedTasks,
            progress_percentage: progressPercentage,
            average_submission_score: avgSubmissionScore,
            average_quiz_score: avgQuizScore
          });
        });
      });
    });
  });
};


// ================= GET ALL STUDENTS PROGRESS DI COURSE TERTENTU =================
// GET /api/progress/course-students/1
exports.getCourseStudentsProgress = (req, res) => {

  const { courseId } = req.params;

  const sql = `
    SELECT
      enrollments.id AS enrollment_id,
      enrollments.student_id,
      enrollments.status AS enrollment_status,
      enrollments.enrolled_at,
      users.full_name AS student_name,
      users.email AS student_email,
      (
        SELECT COUNT(*)
        FROM modules
        JOIN quizzes ON quizzes.module_id = modules.id
        WHERE modules.course_id = ?
      ) AS total_quizzes,
      (
        SELECT COUNT(*)
        FROM modules
        JOIN assignments ON assignments.module_id = modules.id
        WHERE modules.course_id = ?
      ) AS total_assignments,
      (
        SELECT COUNT(*)
        FROM modules
        JOIN quizzes ON quizzes.module_id = modules.id
        JOIN quiz_results ON quiz_results.quiz_id = quizzes.id
          AND quiz_results.student_id = enrollments.student_id
        WHERE modules.course_id = ?
      ) AS completed_quizzes,
      (
        SELECT COUNT(*)
        FROM modules
        JOIN assignments ON assignments.module_id = modules.id
        JOIN submissions ON submissions.assignment_id = assignments.id
          AND submissions.student_id = enrollments.student_id
        WHERE modules.course_id = ?
      ) AS completed_submissions
    FROM enrollments
    JOIN users ON enrollments.student_id = users.id
    WHERE enrollments.course_id = ?
    ORDER BY enrollments.enrolled_at DESC
  `;

  db.query(sql, [courseId, courseId, courseId, courseId, courseId], (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    const data = result.map((row) => {
      const totalQuizzes = Number(row.total_quizzes) || 0;
      const totalAssignments = Number(row.total_assignments) || 0;
      const completedQuizzes = Number(row.completed_quizzes) || 0;
      const completedSubmissions = Number(row.completed_submissions) || 0;
      const totalTasks = totalQuizzes + totalAssignments;
      const completedTasks = completedQuizzes + completedSubmissions;
      const progressPercentage = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

      return {
        enrollment_id: row.enrollment_id,
        student_id: row.student_id,
        student_name: row.student_name,
        student_email: row.student_email,
        enrollment_status: row.enrollment_status,
        enrolled_at: row.enrolled_at,
        total_quizzes: totalQuizzes,
        total_assignments: totalAssignments,
        completed_quizzes: completedQuizzes,
        completed_submissions: completedSubmissions,
        total_tasks: totalTasks,
        completed_tasks: completedTasks,
        progress_percentage: progressPercentage
      };
    });

    res.json(data);
  });
};