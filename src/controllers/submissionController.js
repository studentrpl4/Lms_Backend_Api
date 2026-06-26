const db = require('../config/db');


// ================= CREATE SUBMISSION / PENGERJAAN SISWA =================
exports.createSubmission = (req, res) => {

  const {
    assignment_id,
    file_url,
    note
  } = req.body;

  if (!assignment_id || (!file_url && !note)) {
    return res.status(400).json({
      message: 'assignment_id wajib diisi, lalu isi file_url atau note'
    });
  }

  const checkAssignmentSql = `
    SELECT id, deadline
    FROM assignments
    WHERE id = ?
  `;

  db.query(checkAssignmentSql, [assignment_id], (assignmentErr, assignmentResult) => {

    if (assignmentErr) {
      return res.status(500).json(assignmentErr);
    }

    if (assignmentResult.length === 0) {
      return res.status(404).json({
        message: 'Assignment tidak ditemukan'
      });
    }

    if (new Date(assignmentResult[0].deadline) < new Date()) {
      return res.status(400).json({
        message: 'Deadline assignment sudah lewat'
      });
    }

    const checkSubmissionSql = `
      SELECT id
      FROM submissions
      WHERE assignment_id = ?
        AND student_id = ?
    `;

    db.query(checkSubmissionSql, [assignment_id, req.user.id], (submissionErr, submissionResult) => {

      if (submissionErr) {
        return res.status(500).json(submissionErr);
      }

      if (submissionResult.length > 0) {
        return res.status(409).json({
          message: 'Anda sudah mengumpulkan assignment ini'
        });
      }

      const insertSql = `
        INSERT INTO submissions
        (assignment_id, student_id, file_url, note)
        VALUES (?, ?, ?, ?)
      `;

      db.query(
        insertSql,
        [assignment_id, req.user.id, file_url, note],
        (err, result) => {

          if (err) {
            return res.status(500).json(err);
          }

          res.status(201).json({
            message: 'Pengerjaan assignment berhasil dikumpulkan',
            submission_id: result.insertId
          });
        }
      );
    });
  });
};


// ================= GET ALL SUBMISSIONS =================
exports.getSubmissions = (req, res) => {

  let sql = `
    SELECT
      submissions.*,
      assignments.title AS assignment_title,
      assignments.deadline,
      users.full_name AS student_name,
      modules.title AS module_title,
      courses.title AS course_title
    FROM submissions
    JOIN assignments
      ON submissions.assignment_id = assignments.id
    JOIN users
      ON submissions.student_id = users.id
    JOIN modules
      ON assignments.module_id = modules.id
    JOIN courses
      ON modules.course_id = courses.id
  `;

  const params = [];

  if (req.user.role === 'teacher') {
    sql += ' WHERE courses.teacher_id = ?';
    params.push(req.user.id);
  }

  sql += ' ORDER BY submissions.submitted_at DESC';

  db.query(sql, params, (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// ================= GET MY SUBMISSIONS =================
exports.getMySubmissions = (req, res) => {

  const sql = `
    SELECT
      submissions.*,
      assignments.title AS assignment_title,
      assignments.deadline,
      modules.title AS module_title,
      courses.title AS course_title
    FROM submissions
    JOIN assignments
      ON submissions.assignment_id = assignments.id
    JOIN modules
      ON assignments.module_id = modules.id
    JOIN courses
      ON modules.course_id = courses.id
    WHERE submissions.student_id = ?
    ORDER BY submissions.submitted_at DESC
  `;

  db.query(sql, [req.user.id], (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// ================= GET SUBMISSIONS BY ASSIGNMENT =================
exports.getSubmissionsByAssignment = (req, res) => {

  const { assignment_id } = req.params;

  let sql = `
    SELECT
      submissions.*,
      assignments.title AS assignment_title,
      assignments.deadline,
      users.full_name AS student_name,
      users.email AS student_email
    FROM submissions
    JOIN assignments
      ON submissions.assignment_id = assignments.id
    JOIN users
      ON submissions.student_id = users.id
    JOIN modules
      ON assignments.module_id = modules.id
    JOIN courses
      ON modules.course_id = courses.id
    WHERE submissions.assignment_id = ?
  `;

  const params = [assignment_id];

  if (req.user.role === 'teacher') {
    sql += ' AND courses.teacher_id = ?';
    params.push(req.user.id);
  }

  sql += ' ORDER BY submissions.submitted_at DESC';

  db.query(sql, params, (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// ================= GET SUBMISSION BY ID =================
exports.getSubmissionById = (req, res) => {

  const { id } = req.params;

  let sql = `
    SELECT
      submissions.*,
      assignments.title AS assignment_title,
      assignments.deadline,
      users.full_name AS student_name,
      modules.title AS module_title,
      courses.title AS course_title,
      courses.teacher_id
    FROM submissions
    JOIN assignments
      ON submissions.assignment_id = assignments.id
    JOIN users
      ON submissions.student_id = users.id
    JOIN modules
      ON assignments.module_id = modules.id
    JOIN courses
      ON modules.course_id = courses.id
    WHERE submissions.id = ?
  `;

  const params = [id];

  if (req.user.role === 'student') {
    sql += ' AND submissions.student_id = ?';
    params.push(req.user.id);
  }

  if (req.user.role === 'teacher') {
    sql += ' AND courses.teacher_id = ?';
    params.push(req.user.id);
  }

  db.query(sql, params, (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    if (result.length === 0) {
      return res.status(404).json({
        message: 'Submission tidak ditemukan'
      });
    }

    res.json(result[0]);
  });
};


// ================= UPDATE SUBMISSION OLEH SISWA =================
exports.updateSubmission = (req, res) => {

  const { id } = req.params;

  const {
    file_url,
    note
  } = req.body;

  if (!file_url && !note) {
    return res.status(400).json({
      message: 'Isi file_url atau note untuk mengubah pengerjaan'
    });
  }

  const checkSql = `
    SELECT
      submissions.id,
      submissions.score,
      assignments.deadline
    FROM submissions
    JOIN assignments
      ON submissions.assignment_id = assignments.id
    WHERE submissions.id = ?
      AND submissions.student_id = ?
  `;

  db.query(checkSql, [id, req.user.id], (checkErr, checkResult) => {

    if (checkErr) {
      return res.status(500).json(checkErr);
    }

    if (checkResult.length === 0) {
      return res.status(404).json({
        message: 'Submission tidak ditemukan'
      });
    }

    if (checkResult[0].score !== null) {
      return res.status(400).json({
        message: 'Submission yang sudah dinilai tidak dapat diubah'
      });
    }

    if (new Date(checkResult[0].deadline) < new Date()) {
      return res.status(400).json({
        message: 'Deadline assignment sudah lewat, submission tidak dapat diubah'
      });
    }

    const updateSql = `
      UPDATE submissions
      SET
        file_url = ?,
        note = ?
      WHERE id = ?
        AND student_id = ?
    `;

    db.query(
      updateSql,
      [file_url, note, id, req.user.id],
      (err, result) => {

        if (err) {
          return res.status(500).json(err);
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: 'Submission tidak ditemukan'
          });
        }

        res.json({
          message: 'Submission berhasil diupdate'
        });
      }
    );
  });
};


// ================= NILAI SUBMISSION OLEH TEACHER / ADMIN =================
exports.gradeSubmission = (req, res) => {

  const { id } = req.params;
  const { score } = req.body;

  if (score === undefined || score === null || score === '') {
    return res.status(400).json({
      message: 'score wajib diisi'
    });
  }

  if (Number(score) < 0 || Number(score) > 100) {
    return res.status(400).json({
      message: 'score harus berada di antara 0 sampai 100'
    });
  }

  let checkSql = `
    SELECT
      submissions.id,
      courses.teacher_id
    FROM submissions
    JOIN assignments
      ON submissions.assignment_id = assignments.id
    JOIN modules
      ON assignments.module_id = modules.id
    JOIN courses
      ON modules.course_id = courses.id
    WHERE submissions.id = ?
  `;

  const checkParams = [id];

  if (req.user.role === 'teacher') {
    checkSql += ' AND courses.teacher_id = ?';
    checkParams.push(req.user.id);
  }

  db.query(checkSql, checkParams, (checkErr, checkResult) => {

    if (checkErr) {
      return res.status(500).json(checkErr);
    }

    if (checkResult.length === 0) {
      return res.status(404).json({
        message: 'Submission tidak ditemukan atau Anda tidak memiliki akses'
      });
    }

    db.query(
      'UPDATE submissions SET score = ? WHERE id = ?',
      [score, id],
      (err, result) => {

        if (err) {
          return res.status(500).json(err);
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: 'Submission tidak ditemukan'
          });
        }

        res.json({
          message: 'Submission berhasil dinilai'
        });
      }
    );
  });
};


// ================= DELETE SUBMISSION =================
exports.deleteSubmission = (req, res) => {

  const { id } = req.params;

  let checkSql = `
    SELECT
      submissions.id,
      submissions.student_id,
      submissions.score,
      courses.teacher_id
    FROM submissions
    JOIN assignments
      ON submissions.assignment_id = assignments.id
    JOIN modules
      ON assignments.module_id = modules.id
    JOIN courses
      ON modules.course_id = courses.id
    WHERE submissions.id = ?
  `;

  db.query(checkSql, [id], (checkErr, checkResult) => {

    if (checkErr) {
      return res.status(500).json(checkErr);
    }

    if (checkResult.length === 0) {
      return res.status(404).json({
        message: 'Submission tidak ditemukan'
      });
    }

    const submission = checkResult[0];

    if (req.user.role === 'student') {
      if (submission.student_id !== req.user.id) {
        return res.status(403).json({
          message: 'Anda hanya dapat menghapus submission milik sendiri'
        });
      }

      if (submission.score !== null) {
        return res.status(400).json({
          message: 'Submission yang sudah dinilai tidak dapat dihapus'
        });
      }
    }

    if (req.user.role === 'teacher' && submission.teacher_id !== req.user.id) {
      return res.status(403).json({
        message: 'Anda tidak memiliki akses untuk menghapus submission ini'
      });
    }

    db.query(
      'DELETE FROM submissions WHERE id = ?',
      [id],
      (err, result) => {

        if (err) {
          return res.status(500).json(err);
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: 'Submission tidak ditemukan'
          });
        }

        res.json({
          message: 'Submission berhasil dihapus'
        });
      }
    );
  });
};
