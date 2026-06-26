const express = require('express');

const router = express.Router();

const assignmentController = require('../controllers/assignmentController');

const {
  verifyToken,
  checkRole
} = require('../middleware/authMiddleware');


// CREATE ASSIGNMENT
router.post(
  '/',
  verifyToken,
  checkRole('admin', 'teacher'),
  assignmentController.createAssignment
);


// GET ALL ASSIGNMENTS
router.get(
  '/',
  assignmentController.getAssignments
);


// GET ASSIGNMENTS BY MODULE
router.get(
  '/module/:module_id',
  assignmentController.getAssignmentsByModule
);


// GET ASSIGNMENT BY ID
router.get(
  '/:id',
  assignmentController.getAssignmentById
);


// UPDATE ASSIGNMENT
router.put(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  assignmentController.updateAssignment
);


// DELETE ASSIGNMENT
router.delete(
  '/:id',
  verifyToken,
  checkRole('admin', 'teacher'),
  assignmentController.deleteAssignment
);

module.exports = router;
