const db = require('../config/db');
const bcrypt = require('bcrypt');
const { generateToken } = require('../utils/jwt');
const { log } = require('../utils/auditLogger');


// ================= REGISTER =================
exports.register = (req, res) => {
  const { full_name, email, password, role } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({ message: 'Semua field wajib diisi' });
  }

  // cek email
  db.query('SELECT * FROM users WHERE email=?', [email], async (err, result) => {
    if (result.length > 0) {
      return res.status(400).json({ message: 'Email sudah digunakan' });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
      INSERT INTO users (full_name, email, password, role)
      VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [full_name, email, hashedPassword, role || 'student'], (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      log({
        user_id: result.insertId,
        action: 'CREATE',
        entity: 'auth',
        entity_id: result.insertId,
        description: `User baru terdaftar dengan nama ${full_name} dan role ${(role || 'student')}`,
        req: req
      });

      res.json({ message: 'Register berhasil' });
    });
  });
};


// ================= LOGIN =================
exports.login = (req, res) => {
  const { email, password } = req.body;

  db.query('SELECT * FROM users WHERE email=?', [email], async (err, result) => {
    if (result.length === 0) {
      return res.status(400).json({ message: 'Email tidak ditemukan' });
    }

    const user = result[0];

    // cek password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: 'Password salah' });
    }

    // generate token
    const token = generateToken(user);

    log({
      user_id: user.id,
      action: 'LOGIN',
      entity: 'auth',
      entity_id: user.id,
      description: `User ${user.full_name} (${user.role}) berhasil login`,
      req: req
    });

    res.json({
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      }
    });
  });
};


// ================= PROFILE =================
exports.profile = (req, res) => {

  log({
    user_id: req.user.id,
    action: 'READ',
    entity: 'auth',
    entity_id: req.user.id,
    description: `User ${req.user.full_name} mengakses halaman profil`,
    req: req
  });

  res.json({
    message: 'Berhasil akses profile',
    user: req.user
  });
};


// ================= UPDATE PROFILE =================
exports.updateProfile = (req, res) => {

  const {
    full_name,
    phone,
    address
  } = req.body;

  const sql = `
    UPDATE users
    SET
      full_name=?,
      phone=?,
      address=?
    WHERE id=?
  `;

  db.query(
    sql,
    [
      full_name,
      phone,
      address,
      req.user.id
    ],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      log({
        user_id: req.user.id,
        action: 'UPDATE',
        entity: 'auth',
        entity_id: req.user.id,
        description: `User ${req.user.full_name} memperbarui profil`,
        req: req
      });

      res.json({
        message: 'Profile berhasil diupdate'
      });
    }
  );
};


// ================= DELETE USER =================
exports.deleteUser = (req, res) => {

  const { id } = req.params;

  db.query(
    'DELETE FROM users WHERE id=?',
    [id],
    (err, result) => {

      if (err) {
        return res.status(500).json(err);
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: 'User tidak ditemukan'
        });
      }

      log({
        user_id: req.user.id,
        action: 'DELETE',
        entity: 'user',
        entity_id: Number(id),
        description: `User ${req.user.full_name} (admin) menghapus user dengan ID ${id}`,
        req: req
      });

      res.json({
        message: 'User berhasil dihapus'
      });
    }
  );
};