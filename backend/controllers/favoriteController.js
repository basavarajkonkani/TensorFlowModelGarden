const User = require('../models/User');
const Model = require('../models/Model');

// Get user's favorite models
const getFavorites = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find user and populate favorites with model details
    const user = await User.findById(userId).populate('favorites');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: {
        favorites: user.favorites
      }
    });
  } catch (error) {
    console.error('Error fetching favorites:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to fetch favorites',
        code: 'FETCH_FAVORITES_ERROR'
      }
    });
  }
};

// Add model to user's favorites
const addFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const { modelId } = req.params;

    // Validate that the model exists
    const model = await Model.findById(modelId);
    if (!model) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Model not found',
          code: 'MODEL_NOT_FOUND'
        }
      });
    }

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        }
      });
    }

    // Check for duplicates
    if (user.favorites.includes(modelId)) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Model already in favorites',
          code: 'DUPLICATE_FAVORITE'
        }
      });
    }

    // Add model to favorites
    user.favorites.push(modelId);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Model added to favorites',
      data: {
        favorites: user.favorites
      }
    });
  } catch (error) {
    console.error('Error adding favorite:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to add favorite',
        code: 'ADD_FAVORITE_ERROR'
      }
    });
  }
};

// Remove model from user's favorites
const removeFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const { modelId } = req.params;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'User not found',
          code: 'USER_NOT_FOUND'
        }
      });
    }

    // Check if model is in favorites
    const favoriteIndex = user.favorites.indexOf(modelId);
    if (favoriteIndex === -1) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Model not in favorites',
          code: 'FAVORITE_NOT_FOUND'
        }
      });
    }

    // Remove model from favorites
    user.favorites.splice(favoriteIndex, 1);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Model removed from favorites',
      data: {
        favorites: user.favorites
      }
    });
  } catch (error) {
    console.error('Error removing favorite:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to remove favorite',
        code: 'REMOVE_FAVORITE_ERROR'
      }
    });
  }
};

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite
};
