const db = require('../config/db');


// ================= GET ALL AUDIT LOGS =================
// Admin: lihat semua log | Teacher: lihat log diri sendiri
exports.getAuditLogs = (req, res) => {

  let sql = `
    SELECT
      audit_logs.*,
      users.full_name,
      users.email,
      users.role
    FROM audit_logs
    LEFT JOIN users ON audit_logs.user_id = users.id
  `;

  const params = [];
  const conditions = [];

  // Teacher hanya bisa lihat log milik sendiri
  if (req.user.role === 'teacher') {
    conditions.push('audit_logs.user_id = ?');
    params.push(req.user.id);
  }

  // Filter: user_id
  if (req.query.user_id) {
    conditions.push('audit_logs.user_id = ?');
    params.push(req.query.user_id);
  }

  // Filter: action
  if (req.query.action) {
    conditions.push('audit_logs.action = ?');
    params.push(req.query.action);
  }

  // Filter: entity
  if (req.query.entity) {
    conditions.push('audit_logs.entity = ?');
    params.push(req.query.entity);
  }

  // Filter: role (filter berdasarkan role user di tabel users)
  if (req.query.role) {
    conditions.push('users.role = ?');
    params.push(req.query.role);
  }

  // Filter: tanggal awal
  if (req.query.date_from) {
    conditions.push('audit_logs.created_at >= ?');
    params.push(req.query.date_from);
  }

  // Filter: tanggal akhir
  if (req.query.date_to) {
    conditions.push('audit_logs.created_at <= ?');
    params.push(req.query.date_to);
  }

  // Filter: search (cari di description)
  if (req.query.search) {
    conditions.push('audit_logs.description LIKE ?');
    params.push(`%${req.query.search}%`);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY audit_logs.created_at DESC';

  // Pagination
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  // Hitung total
  let countSql = `
    SELECT COUNT(*) AS total
    FROM audit_logs
    LEFT JOIN users ON audit_logs.user_id = users.id
  `;

  if (conditions.length > 0) {
    countSql += ' WHERE ' + conditions.join(' AND ');
  }

  db.query(countSql, params, (countErr, countResult) => {

    if (countErr) {
      return res.status(500).json(countErr);
    }

    const total = countResult[0].total;

    // Query dengan limit & offset
    const paginatedSql = sql + ' LIMIT ? OFFSET ?';

    db.query(
      paginatedSql,
      [...params, limit, offset],
      (err, result) => {

        if (err) {
          return res.status(500).json(err);
        }

        res.json({
          total: total,
          page: page,
          limit: limit,
          total_pages: Math.ceil(total / limit),
          data: result
        });
      }
    );
  });
};


// ================= GET AUDIT LOG BY ID =================
exports.getAuditLogById = (req, res) => {

  const { id } = req.params;

  const sql = `
    SELECT
      audit_logs.*,
      users.full_name,
      users.email,
      users.role
    FROM audit_logs
    LEFT JOIN users ON audit_logs.user_id = users.id
    WHERE audit_logs.id = ?
  `;

  db.query(sql, [id], (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    if (result.length === 0) {
      return res.status(404).json({
        message: 'Audit log tidak ditemukan'
      });
    }

    res.json(result[0]);
  });
};


// ================= GET AUDIT LOGS BY USER ID =================
// Lihat semua log aktivitas user tertentu
exports.getAuditLogsByUser = (req, res) => {

  const { userId } = req.params;

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  const conditions = ['audit_logs.user_id = ?'];
  const params = [userId];

  // Filter: action
  if (req.query.action) {
    conditions.push('audit_logs.action = ?');
    params.push(req.query.action);
  }

  // Filter: entity
  if (req.query.entity) {
    conditions.push('audit_logs.entity = ?');
    params.push(req.query.entity);
  }

  // Filter: tanggal awal
  if (req.query.date_from) {
    conditions.push('audit_logs.created_at >= ?');
    params.push(req.query.date_from);
  }

  // Filter: tanggal akhir
  if (req.query.date_to) {
    conditions.push('audit_logs.created_at <= ?');
    params.push(req.query.date_to);
  }

  const whereClause = conditions.join(' AND ');

  let countSql = `
    SELECT COUNT(*) AS total
    FROM audit_logs
    WHERE ${whereClause}
  `;

  db.query(countSql, params, (countErr, countResult) => {

    if (countErr) {
      return res.status(500).json(countErr);
    }

    const total = countResult[0].total;

    const dataSql = `
      SELECT
        audit_logs.*,
        users.full_name,
        users.email,
        users.role
      FROM audit_logs
      LEFT JOIN users ON audit_logs.user_id = users.id
      WHERE ${whereClause}
      ORDER BY audit_logs.created_at DESC
      LIMIT ? OFFSET ?
    `;

    db.query(
      dataSql,
      [...params, limit, offset],
      (err, result) => {

        if (err) {
          return res.status(500).json(err);
        }

        res.json({
          user_id: Number(userId),
          total: total,
          page: page,
          limit: limit,
          total_pages: Math.ceil(total / limit),
          data: result
        });
      }
    );
  });
};


// ================= GET SUMMARY STATISTIK AUDIT =================
// Ringkasan statistik aktivitas (admin only)
exports.getAuditSummary = (req, res) => {

  const sql = `
    SELECT
      action,
      entity,
      COUNT(*) AS total
    FROM audit_logs
    GROUP BY action, entity
    ORDER BY total DESC
  `;

  db.query(sql, (err, result) => {

    if (err) {
      return res.status(500).json(err);
    }

    // Hitung total login hari ini
    const todaySql = `
      SELECT COUNT(*) AS total_today
      FROM audit_logs
      WHERE action = 'LOGIN'
        AND DATE(created_at) = CURDATE()
    `;

    db.query(todaySql, (todayErr, todayResult) => {

      if (todayErr) {
        return res.status(500).json(todayErr);
      }

      // Hitung total log per user
      const userSql = `
        SELECT
          u.id AS user_id,
          u.full_name,
          u.email,
          u.role,
          COUNT(a.id) AS total_activities,
          MAX(a.created_at) AS last_activity
        FROM audit_logs a
        JOIN users u ON a.user_id = u.id
        GROUP BY u.id, u.full_name, u.email, u.role
        ORDER BY total_activities DESC
      `;

      db.query(userSql, (userErr, userResult) => {

        if (userErr) {
          return res.status(500).json(userErr);
        }

        res.json({
          activity_breakdown: result,
          logins_today: todayResult[0].total_today,
          user_activity_summary: userResult
        });
      });
    });
  });
};