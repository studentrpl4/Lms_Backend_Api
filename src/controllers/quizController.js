const db = require('../config/db');


// CREATE QUIZ
exports.createQuiz = (req, res) => {
  const { module_id, title, description } = req.body;

  if (!module_id || !title) {
    return res.status(400).json({
      message: 'Module ID dan title wajib diisi'
    });
  }

  const sql = `
    INSERT INTO quizzes (module_id, title, description)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [module_id, title, description], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.status(201).json({
      message: 'Quiz berhasil dibuat',
      quiz_id: result.insertId
    });
  });
};


// GET ALL QUIZZES
exports.getQuizzes = (req, res) => {
  const sql = `
    SELECT
      quizzes.*,
      modules.title AS module_title,
      courses.title AS course_title
    FROM quizzes
    JOIN modules ON quizzes.module_id = modules.id
    JOIN courses ON modules.course_id = courses.id
    ORDER BY quizzes.created_at DESC
  `;

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// GET QUIZZES BY MODULE
exports.getQuizzesByModule = (req, res) => {
  const { module_id } = req.params;

  const sql = `
    SELECT
      quizzes.*,
      modules.title AS module_title
    FROM quizzes
    JOIN modules ON quizzes.module_id = modules.id
    WHERE quizzes.module_id = ?
    ORDER BY quizzes.created_at DESC
  `;

  db.query(sql, [module_id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// GET QUIZ BY ID
exports.getQuizById = (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT
      quizzes.*,
      modules.title AS module_title,
      courses.title AS course_title
    FROM quizzes
    JOIN modules ON quizzes.module_id = modules.id
    JOIN courses ON modules.course_id = courses.id
    WHERE quizzes.id = ?
  `;

  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (result.length === 0) {
      return res.status(404).json({
        message: 'Quiz tidak ditemukan'
      });
    }

    res.json(result[0]);
  });
};


// UPDATE QUIZ
exports.updateQuiz = (req, res) => {
  const { id } = req.params;
  const { module_id, title, description } = req.body;

  if (!module_id || !title) {
    return res.status(400).json({
      message: 'Module ID dan title wajib diisi'
    });
  }

  const sql = `
    UPDATE quizzes
    SET module_id = ?, title = ?, description = ?
    WHERE id = ?
  `;

  db.query(sql, [module_id, title, description, id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Quiz tidak ditemukan'
      });
    }

    res.json({
      message: 'Quiz berhasil diupdate'
    });
  });
};


// DELETE QUIZ
exports.deleteQuiz = (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM quizzes WHERE id = ?', [id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Quiz tidak ditemukan'
      });
    }

    res.json({
      message: 'Quiz berhasil dihapus'
    });
  });
};