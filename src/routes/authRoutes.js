const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');

const {
  verifyToken,
  checkRole
} = require('../middleware/authMiddleware');


// ================= PUBLIC =================

// REGISTER
router.post('/register', authController.register);

// LOGIN
router.post('/login', authController.login);


// ================= PROTECTED =================

// PROFILE
router.get(
  '/profile',
  verifyToken,
  authController.profile
);


// UPDATE PROFILE
router.put(
  '/profile',
  verifyToken,
  authController.updateProfile
);


// DELETE USER
router.delete(
  '/:id',
  verifyToken,
  checkRole('admin'),
  authController.deleteUser
);

module.exports = router;