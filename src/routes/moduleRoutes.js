const express = require('express');

const router = express.Router();

const moduleController = require('../controllers/moduleController');

const {
  verifyToken,
  checkRole
} = require('../middleware/authMiddleware');


// CREATE MODULE
router.post(
  '/',
  verifyToken,
  checkRole('admin', 'teacher'),
  moduleController.createModule
);


// GET ALL MODULES
router.get(
  '/',
  moduleController.getModules
);


// GET MODULE BY ID
router.get(
  '/:id',
  moduleController.getModuleById
);


// UPDATE MODULE
router.put(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  moduleController.updateModule
);


// DELETE MODULE
router.delete(
  '/:id',
  verifyToken,
  checkRole('admin'),
  moduleController.deleteModule
);

module.exports = router;