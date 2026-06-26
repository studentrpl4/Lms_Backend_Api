const db = require('../config/db');


// CEK APAKAH TEACHER MEMILIKI MODULE TERSEBUT
const canManageModule = (moduleId, user, callback) => {
  if (user.role === 'admin') {
    return callback(null, true);
  }

  const sql = `
    SELECT modules.id
    FROM modules
    JOIN courses
      ON modules.course_id = courses.id
    WHERE modules.id = ?
      AND courses.teacher_id = ?
  `;

  db.query(sql, [moduleId, user.id], (err, result) => {
    if (err) {
      return callback(err);
    }

    callback(null, result.length > 0);
  });
};


// CEK APAKAH TEACHER MEMILIKI ASSIGNMENT TERSEBUT
const canManageAssignment = (assignmentId, user, callback) => {
  if (user.role === 'admin') {
    return callback(null, true);
  }

  const sql = `
    SELECT assignments.id
    FROM assignments
    JOIN modules
      ON assignments.module_id = modules.id
    JOIN courses
      ON modules.course_id = courses.id
    WHERE assignments.id = ?
      AND courses.teacher_id = ?
  `;

  db.query(sql, [assignmentId, user.id], (err, result) => {
    if (err) {
      return callback(err);
    }

    callback(null, result.length > 0);
  });
};


// ================= CREATE ASSIGNMENT =================
exports.createAssignment = (req, res) => {

  const {
    module_id,
    title,
    instructions,
    deadline
  } = req.body;

  if (!module_id || !title || !instructions || !deadline) {
    return res.status(400).json({
      message: 'module_id, title, instructions, dan deadline wajib diisi'
    });
  }

  canManageModule(module_id, req.user, (accessErr, allowed) => {
    if (accessErr) {
      return res.status(500).json(accessErr);
    }

    if (!allowed) {
      return res.status(403).json({
        message: 'Anda tidak memiliki akses ke module ini'
      });
    }

    const sql = `
      INSERT INTO assignments
      (module_id, title, instructions, deadline)
      VALUES (?, ?, ?, ?)
    `;

    db.query(
      sql,
      [module_id, title, instructions, deadline],
      (err, result) => {

        if (err) {
          return res.status(500).json(err);
        }

        res.status(201).json({
          message: 'Assignment berhasil dibuat',
          assignment_id: result.insertId
        });
      }
    );
  });
};


// ================= GET ALL ASSIGNMENTS =================
exports.getAssignments = (req, res) => {

  const sql = `
    SELECT
      assignments.*,
      modules.title AS module_title,
      courses.title AS course_title
    FROM assignments
    JOIN modules
      ON assignments.module_id = modules.id
    JOIN courses
      ON modules.course_id = courses.id
    ORDER BY assignments.deadline ASC
  `;

  db.query(sql, (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// ================= GET ASSIGNMENT BY ID =================
exports.getAssignmentById = (req, res) => {

  const { id } = req.params;

  const sql = `
    SELECT
      assignments.*,
      modules.title AS module_title,
      courses.title AS course_title
    FROM assignments
    JOIN modules
      ON assignments.module_id = modules.id
    JOIN courses
      ON modules.course_id = courses.id
    WHERE assignments.id = ?
  `;

  db.query(sql, [id], (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    if (result.length === 0) {
      return res.status(404).json({
        message: 'Assignment tidak ditemukan'
      });
    }

    res.json(result[0]);
  });
};


// ================= GET ASSIGNMENTS BY MODULE =================
exports.getAssignmentsByModule = (req, res) => {

  const { module_id } = req.params;

  const sql = `
    SELECT
      assignments.*,
      modules.title AS module_title,
      courses.title AS course_title
    FROM assignments
    JOIN modules
      ON assignments.module_id = modules.id
    JOIN courses
      ON modules.course_id = courses.id
    WHERE assignments.module_id = ?
    ORDER BY assignments.deadline ASC
  `;

  db.query(sql, [module_id], (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
};


// ================= UPDATE ASSIGNMENT =================
exports.updateAssignment = (req, res) => {

  const { id } = req.params;

  const {
    module_id,
    title,
    instructions,
    deadline
  } = req.body;

  if (!module_id || !title || !instructions || !deadline) {
    return res.status(400).json({
      message: 'module_id, title, instructions, dan deadline wajib diisi'
    });
  }

  canManageAssignment(id, req.user, (assignmentErr, allowedAssignment) => {
    if (assignmentErr) {
      return res.status(500).json(assignmentErr);
    }

    if (!allowedAssignment) {
      return res.status(403).json({
        message: 'Anda tidak memiliki akses untuk mengubah assignment ini'
      });
    }

    canManageModule(module_id, req.user, (moduleErr, allowedModule) => {
      if (moduleErr) {
        return res.status(500).json(moduleErr);
      }

      if (!allowedModule) {
        return res.status(403).json({
          message: 'Anda tidak memiliki akses ke module tujuan'
        });
      }

      const sql = `
        UPDATE assignments
        SET
          module_id = ?,
          title = ?,
          instructions = ?,
          deadline = ?
        WHERE id = ?
      `;

      db.query(
        sql,
        [module_id, title, instructions, deadline, id],
        (err, result) => {

          if (err) {
            return res.status(500).json(err);
          }

          if (result.affectedRows === 0) {
            return res.status(404).json({
              message: 'Assignment tidak ditemukan'
            });
          }

          res.json({
            message: 'Assignment berhasil diupdate'
          });
        }
      );
    });
  });
};


// ================= DELETE ASSIGNMENT =================
exports.deleteAssignment = (req, res) => {

  const { id } = req.params;

  canManageAssignment(id, req.user, (accessErr, allowed) => {
    if (accessErr) {
      return res.status(500).json(accessErr);
    }

    if (!allowed) {
      return res.status(403).json({
        message: 'Anda tidak memiliki akses untuk menghapus assignment ini'
      });
    }

    db.query(
      'DELETE FROM assignments WHERE id = ?',
      [id],
      (err, result) => {

        if (err) {
          return res.status(500).json(err);
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: 'Assignment tidak ditemukan'
          });
        }

        res.json({
          message: 'Assignment berhasil dihapus'
        });
      }
    );
  });
};
