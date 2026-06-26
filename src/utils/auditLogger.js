const db = require('../config/db');


/**
 * Fungsi untuk mencatat aktivitas pengguna ke tabel audit_logs
 *
 * @param {object} options
 * @param {number}  options.user_id     - ID user (null jika belum login)
 * @param {string}  options.action      - LOGIN, LOGOUT, CREATE, READ, UPDATE, DELETE
 * @param {string}  options.entity      - auth, course, module, assignment, submission, quiz, enrollment, user, dll
 * @param {number|null}  options.entity_id  - ID dari entity yang diakses/diubah (null jika tidak ada)
 * @param {string}  options.description - Deskripsi aktivitas dalam bahasa Indonesia
 * @param {object}  options.req         - Express request object (opsional, untuk ambil IP)
 */
const log = ({ user_id, action, entity, entity_id, description, req }) => {

  let ipAddress = null;

  if (req && req.ip) {
    ipAddress = req.ip;
  } else if (req && req.connection && req.connection.remoteAddress) {
    ipAddress = req.connection.remoteAddress;
  }

  const sql = `
    INSERT INTO audit_logs
    (user_id, action, entity, entity_id, description, ip_address)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [user_id, action, entity, entity_id, description, ipAddress],
    (err) => {

      if (err) {
        console.error('Audit log error:', err);
      }
    }
  );
};


module.exports = { log };