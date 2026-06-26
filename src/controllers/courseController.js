const db = require('../config/db');


// ================= CREATE COURSE =================
exports.createCourse = (req, res) => {

  const {
    title,
    description,
    category_id,
    level
  } = req.body;

  if (!title || !description || !category_id || !level) {
    return res.status(400).json({
      message: 'Semua field wajib diisi'
    });
  }

  const sql = `
    INSERT INTO courses
    (title, description, category_id, level, teacher_id)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      title,
      description,
      category_id,
      level,
      req.user.id
    ],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.status(201).json({
        message: 'Course be rhasil dibuat'
      });
    }
  );
};


// ================= GET ALL COURSES =================
exports.getCourses = (req, res) => {

  const sql = `
    SELECT
      courses.*,
      users.full_name AS teacher_name
    FROM courses
    JOIN users ON courses.teacher_id = users.id
  `;

  db.query(sql, (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// ================= GET COURSE BY ID =================
exports.getCourseById = (req, res) => {

  const { id } = req.params;

  db.query(
    'SELECT * FROM courses WHERE id=?',
    [id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      if (result.length === 0) {
        return res.status(404).json({
          message: 'Course tidak ditemukan'
        });
      }

      res.json(result[0]);
    }
  );
};


// ================= UPDATE COURSE =================
exports.updateCourse = (req, res) => {

  const { id } = req.params;

  const {
    title,
    description,
    level
  } = req.body;

  const sql = `
    UPDATE courses
    SET
      title=?,
      description=?,
      level=?
    WHERE id=?
  `;

  db.query(
    sql,
    [
      title,
      description,
      level,
      id
    ],
    (err) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: 'Course berhasil diupdate'
      });
    }
  );
};


// ================= DELETE COURSE =================
exports.deleteCourse = (req, res) => {

  const { id } = req.params;

  db.query(
    'DELETE FROM courses WHERE id=?',
    [id],
    (err) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: 'Course berhasil dihapus'
      });
    }
  );
};