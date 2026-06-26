const express = require('express');

const router = express.Router();

const categoryController = require('../controllers/categoryController');

const {
  verifyToken,
  checkRole
} = require('../middleware/authMiddleware');


// CREATE
router.post(
  '/',
  verifyToken,
  checkRole('admin'),
  categoryController.createCategory
);


// GET ALL
router.get(
  '/',
  categoryController.getCategories
);


// GET BY ID
router.get(
  '/:id',
  categoryController.getCategoryById
);


// UPDATE
router.put(
  '/:id',
  verifyToken,
  checkRole('admin'),
  categoryController.updateCategory
);


// DELETE
router.delete(
  '/:id',
  verifyToken,
  checkRole('admin'),
  categoryController.deleteCategory
);

module.exports = router;