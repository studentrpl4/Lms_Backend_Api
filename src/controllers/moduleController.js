const db = require('../config/db');


// ================= CREATE MODULE =================
exports.createModule = (req, res) => {

  const {
    course_id,
    title,
    description,
    video_url,
    pdf_file,
    order_number
  } = req.body;

  // VALIDASI
  if (
    !course_id ||
    !title ||
    !description ||
    !order_number
  ) {
    return res.status(400).json({
      message: 'Semua field wajib diisi'
    });
  }

  const sql = `
    INSERT INTO modules
    (
      course_id,
      title,
      description,
      video_url,
      pdf_file,
      order_number
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      course_id,
      title,
      description,
      video_url,
      pdf_file,
      order_number
    ],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.status(201).json({
        message: 'Module berhasil dibuat'
      });
    }
  );
};


// ================= GET ALL MODULES =================
exports.getModules = (req, res) => {

  const sql = `
    SELECT
      modules.*,
      courses.title AS course_title
    FROM modules
    JOIN courses
      ON modules.course_id = courses.id
    ORDER BY order_number ASC
  `;

  db.query(sql, (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// ================= GET MODULE BY ID =================
exports.getModuleById = (req, res) => {

  const { id } = req.params;

  const sql = `
    SELECT
      modules.*,
      courses.title AS course_title
    FROM modules
    JOIN courses
      ON modules.course_id = courses.id
    WHERE modules.id=?
  `;

  db.query(
    sql,
    [id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      if (result.length === 0) {
        return res.status(404).json({
          message: 'Module tidak ditemukan'
        });
      }

      res.json(result[0]);
    }
  );
};


// ================= UPDATE MODULE =================
exports.updateModule = (req, res) => {

  const { id } = req.params;

  const {
    title,
    description,
    video_url,
    pdf_file,
    order_number
  } = req.body;

  const sql = `
    UPDATE modules
    SET
      title=?,
      description=?,
      video_url=?,
      pdf_file=?,
      order_number=?
    WHERE id=?
  `;

  db.query(
    sql,
    [
      title,
      description,
      video_url,
      pdf_file,
      order_number,
      id
    ],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: 'Module berhasil diupdate'
      });
    }
  );
};


// ================= DELETE MODULE =================
exports.deleteModule = (req, res) => {

  const { id } = req.params;

  db.query(
    'DELETE FROM modules WHERE id=?',
    [id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: 'Module berhasil dihapus'
      });
    }
  );
};


