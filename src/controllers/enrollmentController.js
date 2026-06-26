const db = require('../config/db');


// ================= ENROLL TO COURSE =================
exports.enrollCourse = (req, res) => {

  const { course_id } = req.body;

  if (!course_id) {
    return res.status(400).json({
      message: 'Course ID wajib diisi'
    });
  }

  // Cek apakah course tersedia
  db.query(
    'SELECT id FROM courses WHERE id=?',
    [course_id],
    (err, courseResult) => {

      if (err) {
        return res.status(500).json(err);
      }

      if (courseResult.length === 0) {
        return res.status(404).json({
          message: 'Course tidak ditemukan'
        });
      }

      // Cek apakah user sudah terdaftar di course ini
      db.query(
        'SELECT id FROM enrollments WHERE student_id=? AND course_id=?',
        [req.user.id, course_id],
        (err, existingEnrollment) => {

          if (err) {
            return res.status(500).json(err);
          }

          if (existingEnrollment.length > 0) {
            return res.status(409).json({
              message: 'Anda sudah terdaftar di course ini'
            });
          }

          // Insert enrollment baru
          const sql = `
            INSERT INTO enrollments
            (student_id, course_id, enrolled_at)
            VALUES (?, ?, NOW())
          `;

          db.query(
            sql,
            [req.user.id, course_id],
            (err) => {

              if (err) {
                return res.status(500).json(err);
              }

              res.status(201).json({
                message: 'Berhasil mendaftar ke course'
              });
            }
          );
        }
      );
    }
  );
};


// ================= GET ALL ENROLLMENTS =================
exports.getEnrollments = (req, res) => {

  const sql = `
    SELECT
      enrollments.*,
      users.full_name AS student_name,
      users.email AS student_email,
      courses.title AS course_title
    FROM enrollments
    JOIN users ON enrollments.student_id = users.id
    JOIN courses ON enrollments.course_id = courses.id
  `;

  db.query(sql, (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// ================= GET ENROLLMENTS BY COURSE ID =================
exports.getEnrollmentsByCourse = (req, res) => {

  const { courseId } = req.params;

  const sql = `
    SELECT
      enrollments.*,
      users.full_name AS student_name,
      users.email AS student_email
    FROM enrollments
    JOIN users ON enrollments.student_id = users.id
    WHERE enrollments.course_id = ?
  `;

  db.query(
    sql,
    [courseId],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(result);
    }
  );
};


// ================= GET ENROLLMENTS BY USER (MY COURSES) =================
exports.getMyEnrollments = (req, res) => {

  const sql = `
    SELECT
      enrollments.*,
      courses.title AS course_title,
      courses.description AS course_description,
      courses.level AS course_level,
      users.full_name AS teacher_name
    FROM enrollments
    JOIN courses ON enrollments.course_id = courses.id
    JOIN users ON courses.teacher_id = users.id
    WHERE enrollments.student_id = ?
  `;

  db.query(
    sql,
    [req.user.id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(result);
    }
  );
};


// ================= GET ENROLLMENT BY ID =================
exports.getEnrollmentById = (req, res) => {

  const { id } = req.params;

  const sql = `
    SELECT
      enrollments.*,
      users.full_name AS student_name,
      users.email AS student_email,
      courses.title AS course_title
    FROM enrollments
    JOIN users ON enrollments.student_id = users.id
    JOIN courses ON enrollments.course_id = courses.id
    WHERE enrollments.id = ?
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
          message: 'Enrollment tidak ditemukan'
        });
      }

      res.json(result[0]);
    }
  );
};


// ================= UPDATE ENROLLMENT STATUS =================
exports.updateEnrollmentStatus = (req, res) => {

  const { id } = req.params;

  const { status } = req.body;

  if (!status) {
    return res.status(400).json({
      message: 'Status wajib diisi'
    });
  }

  const validStatuses = ['active', 'completed', 'dropped'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      message: 'Status harus berupa: active, completed, atau dropped'
    });
  }

  const sql = `
    UPDATE enrollments
    SET status=?
    WHERE id=?
  `;

  db.query(
    sql,
    [status, id],
    (err) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: 'Status enrollment berhasil diupdate'
      });
    }
  );
};


// ================= DELETE ENROLLMENT (UNENROLL) =================
exports.deleteEnrollment = (req, res) => {

  const { id } = req.params;

  db.query(
    'DELETE FROM enrollments WHERE id=?',
    [id],
    (err) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: 'Enrollment berhasil dihapus'
      });
    }
  );
};