const db = require('../config/db');


// SUBMIT QUIZ
exports.submitQuiz = (req, res) => {
  const { quiz_id } = req.params;
  const student_id = req.user.id;

  const { answers } = req.body;

  if (!answers || !Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({
      message: 'Answers wajib diisi dalam bentuk array'
    });
  }

  const checkResultSql = `
    SELECT *
    FROM quiz_results
    WHERE quiz_id = ? AND student_id = ?
  `;

  db.query(checkResultSql, [quiz_id, student_id], (err, existingResult) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (existingResult.length > 0) {
      return res.status(400).json({
        message: 'Kamu sudah mengerjakan quiz ini'
      });
    }

    const questionSql = `
      SELECT id, correct_answer
      FROM quiz_questions
      WHERE quiz_id = ?
    `;

    db.query(questionSql, [quiz_id], (err, questions) => {
      if (err) {
        return res.status(500).json(err);
      }

      if (questions.length === 0) {
        return res.status(404).json({
          message: 'Quiz belum memiliki pertanyaan'
        });
      }

      let correctCount = 0;

      questions.forEach((question) => {
        const studentAnswer = answers.find(
          (answer) => Number(answer.question_id) === Number(question.id)
        );

        if (
          studentAnswer &&
          studentAnswer.answer &&
          studentAnswer.answer.toUpperCase() === question.correct_answer
        ) {
          correctCount++;
        }
      });

      const totalQuestions = questions.length;
      const score = (correctCount / totalQuestions) * 100;

      const insertResultSql = `
        INSERT INTO quiz_results
        (
          quiz_id,
          student_id,
          score
        )
        VALUES (?, ?, ?)
      `;

      db.query(
        insertResultSql,
        [quiz_id, student_id, score],
        (err, result) => {
          if (err) {
            return res.status(500).json(err);
          }

          res.status(201).json({
            message: 'Quiz berhasil dikumpulkan',
            result_id: result.insertId,
            total_questions: totalQuestions,
            correct_answers: correctCount,
            score: Number(score.toFixed(2))
          });
        }
      );
    });
  });
};


// GET ALL QUIZ RESULTS
exports.getQuizResults = (req, res) => {
  const sql = `
    SELECT
      quiz_results.*,
      quizzes.title AS quiz_title,
      users.full_name AS student_name,
      users.email AS student_email
    FROM quiz_results
    JOIN quizzes ON quiz_results.quiz_id = quizzes.id
    JOIN users ON quiz_results.student_id = users.id
    ORDER BY quiz_results.submitted_at DESC
  `;

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// GET MY QUIZ RESULTS
exports.getMyQuizResults = (req, res) => {
  const student_id = req.user.id;

  const sql = `
    SELECT
      quiz_results.*,
      quizzes.title AS quiz_title,
      modules.title AS module_title,
      courses.title AS course_title
    FROM quiz_results
    JOIN quizzes ON quiz_results.quiz_id = quizzes.id
    JOIN modules ON quizzes.module_id = modules.id
    JOIN courses ON modules.course_id = courses.id
    WHERE quiz_results.student_id = ?
    ORDER BY quiz_results.submitted_at DESC
  `;

  db.query(sql, [student_id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// GET RESULTS BY QUIZ
exports.getResultsByQuiz = (req, res) => {
  const { quiz_id } = req.params;

  const sql = `
    SELECT
      quiz_results.*,
      quizzes.title AS quiz_title,
      users.full_name AS student_name,
      users.email AS student_email
    FROM quiz_results
    JOIN quizzes ON quiz_results.quiz_id = quizzes.id
    JOIN users ON quiz_results.student_id = users.id
    WHERE quiz_results.quiz_id = ?
    ORDER BY quiz_results.submitted_at DESC
  `;

  db.query(sql, [quiz_id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// GET RESULT BY ID
exports.getResultById = (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT
      quiz_results.*,
      quizzes.title AS quiz_title,
      users.full_name AS student_name,
      users.email AS student_email
    FROM quiz_results
    JOIN quizzes ON quiz_results.quiz_id = quizzes.id
    JOIN users ON quiz_results.student_id = users.id
    WHERE quiz_results.id = ?
  `;

  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (result.length === 0) {
      return res.status(404).json({
        message: 'Hasil quiz tidak ditemukan'
      });
    }

    if (
      req.user.role === 'student' &&
      Number(result[0].student_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        message: 'Kamu tidak punya akses ke hasil quiz ini'
      });
    }

    res.json(result[0]);
  });
};


// DELETE RESULT
exports.deleteResult = (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM quiz_results WHERE id = ?', [id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Hasil quiz tidak ditemukan'
      });
    }

    res.json({
      message: 'Hasil quiz berhasil dihapus'
    });
  });
};