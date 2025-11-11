const express = require('express');
const {
  getAllModels,
  getModelById,
  createModel
} = require('../controllers/modelController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

const router = express.Router();

// @route   GET /api/models
// @desc    Get all models with optional filters (category, search) and pagination
// @access  Public
router.get('/', getAllModels);

// @route   GET /api/models/:id
// @desc    Get single model by ID
// @access  Public
router.get('/:id', getModelById);

// @route   POST /api/models (when mounted at /api/admin/models)
// @desc    Create new model (admin only)
// @access  Private/Admin
router.post('/', protect, adminOnly, createModel);

module.exports = router;
