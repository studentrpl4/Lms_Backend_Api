const db = require('../config/db');

// CREATE QUESTION / BULK QUESTION
exports.createQuestion = (req, res) => {
  const { quiz_id } = req.params;

  const { questions } = req.body;

  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({
      message: 'Questions wajib diisi dalam bentuk array'
    });
  }

  const allowedAnswer = ['A', 'B', 'C', 'D'];

  for (let i = 0; i < questions.length; i++) {
    const item = questions[i];

    if (
      !item.question ||
      !item.option_a ||
      !item.option_b ||
      !item.option_c ||
      !item.option_d ||
      !item.correct_answer
    ) {
      return res.status(400).json({
        message: `Semua field pertanyaan wajib diisi pada data ke-${i + 1}`
      });
    }

    if (!allowedAnswer.includes(item.correct_answer.toUpperCase())) {
      return res.status(400).json({
        message: `Correct answer pada data ke-${i + 1} hanya boleh A, B, C, atau D`
      });
    }
  }

  const checkQuizSql = `
    SELECT id
    FROM quizzes
    WHERE id = ?
  `;

  db.query(checkQuizSql, [quiz_id], (err, quizResult) => {
    if (err) {
      return res.status(500).json({
        message: 'Terjadi kesalahan saat mengecek quiz',
        error: err
      });
    }

    if (quizResult.length === 0) {
      return res.status(404).json({
        message: `Quiz dengan id ${quiz_id} tidak ditemukan`
      });
    }

    const values = questions.map((item) => [
      quiz_id,
      item.question,
      item.option_a,
      item.option_b,
      item.option_c,
      item.option_d,
      item.correct_answer.toUpperCase()
    ]);

    const insertSql = `
      INSERT INTO quiz_questions
      (
        quiz_id,
        question,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_answer
      )
      VALUES ?
    `;

    db.query(insertSql, [values], (err, result) => {
      if (err) {
        return res.status(500).json({
          message: 'Gagal menambahkan pertanyaan quiz',
          error: err
        });
      }

      res.status(201).json({
        message: 'Pertanyaan quiz berhasil ditambahkan',
        total_inserted: result.affectedRows
      });
    });
  });
};

// GET QUESTIONS BY QUIZ
exports.getQuestionsByQuiz = (req, res) => {
  const { quiz_id } = req.params;

  let sql;

  if (req.user.role === 'admin' || req.user.role === 'teacher') {
    sql = `
      SELECT *
      FROM quiz_questions
      WHERE quiz_id = ?
    `;
  } else {
    sql = `
      SELECT
        id,
        quiz_id,
        question,
        option_a,
        option_b,
        option_c,
        option_d
      FROM quiz_questions
      WHERE quiz_id = ?
    `;
  }

  db.query(sql, [quiz_id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// GET QUESTION BY ID
exports.getQuestionById = (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT *
    FROM quiz_questions
    WHERE id = ?
  `;

  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (result.length === 0) {
      return res.status(404).json({
        message: 'Pertanyaan tidak ditemukan'
      });
    }

    res.json(result[0]);
  });
};


// UPDATE QUESTION
exports.updateQuestion = (req, res) => {
  const { quiz_id, id } = req.params;

  const {
    question,
    option_a,
    option_b,
    option_c,
    option_d,
    correct_answer
  } = req.body;

  if (
    !question ||
    !option_a ||
    !option_b ||
    !option_c ||
    !option_d ||
    !correct_answer
  ) {
    return res.status(400).json({
      message: 'Semua field pertanyaan wajib diisi'
    });
  }

  const allowedAnswer = ['A', 'B', 'C', 'D'];

  if (!allowedAnswer.includes(correct_answer.toUpperCase())) {
    return res.status(400).json({
      message: 'Correct answer hanya boleh A, B, C, atau D'
    });
  }

  const sql = `
    UPDATE quiz_questions
    SET
      question = ?,
      option_a = ?,
      option_b = ?,
      option_c = ?,
      option_d = ?,
      correct_answer = ?
    WHERE id = ? AND quiz_id = ?
  `;

  db.query(
    sql,
    [
      question,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_answer.toUpperCase(),
      id,
      quiz_id
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: 'Gagal mengupdate pertanyaan quiz',
          error: err
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: 'Pertanyaan tidak ditemukan pada quiz tersebut'
        });
      }

      res.json({
        message: 'Pertanyaan quiz berhasil diupdate'
      });
    }
  );
};


// DELETE QUESTION
exports.deleteQuestion = (req, res) => {
  const { quiz_id, id } = req.params;

  const sql = `
    DELETE FROM quiz_questions
    WHERE id = ? AND quiz_id = ?
  `;

  db.query(sql, [id, quiz_id], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: 'Gagal menghapus pertanyaan quiz',
        error: err
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Pertanyaan tidak ditemukan pada quiz tersebut'
      });
    }

    res.json({
      message: 'Pertanyaan quiz berhasil dihapus'
    });
  });
};