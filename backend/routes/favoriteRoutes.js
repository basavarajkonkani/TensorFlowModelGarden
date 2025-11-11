const express = require('express');
const {
  getFavorites,
  addFavorite,
  removeFavorite
} = require('../controllers/favoriteController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/favorites
// @desc    Get user's favorite models
// @access  Private
router.get('/', protect, getFavorites);

// @route   POST /api/favorites/:modelId
// @desc    Add model to user's favorites
// @access  Private
router.post('/:modelId', protect, addFavorite);

// @route   DELETE /api/favorites/:modelId
// @desc    Remove model from user's favorites
// @access  Private
router.delete('/:modelId', protect, removeFavorite);

module.exports = router;
