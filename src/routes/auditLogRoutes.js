const express = require('express');

const router = express.Router();

const auditLogController = require('../controllers/auditLogController');

const {
  verifyToken,
  checkRole
} = require('../middleware/authMiddleware');


// GET ALL AUDIT LOGS (admin: semua, teacher: milik sendiri)
router.get(
  '/',
  verifyToken,
  checkRole('admin', 'teacher'),
  auditLogController.getAuditLogs
);


// GET SUMMARY STATISTIK AUDIT (admin only)
// HARUS diatas /:id agar tidak tertangkap sebagai parameter
router.get(
  '/summary/stats',
  verifyToken,
  checkRole('admin'),
  auditLogController.getAuditSummary
);


// GET AUDIT LOGS BY USER ID (admin, teacher)
router.get(
  '/user/:userId',
  verifyToken,
  checkRole('admin', 'teacher'),
  auditLogController.getAuditLogsByUser
);


// GET AUDIT LOG BY ID (admin only)
router.get(
  '/:id',
  verifyToken,
  checkRole('admin'),
  auditLogController.getAuditLogById
);

module.exports = router;