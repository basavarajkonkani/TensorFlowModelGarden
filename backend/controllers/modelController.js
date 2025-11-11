const Model = require('../models/Model');

// @desc    Get all models with filters, search, and pagination
// @route   GET /api/models
// @access  Public
const getAllModels = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;

    // Build query object
    const query = {};

    // Add category filter if provided
    if (category && category !== 'all') {
      query.category = category;
    }

    // Add text search if provided
    if (search && search.trim()) {
      query.$text = { $search: search.trim() };
    }

    // Calculate pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Execute query with pagination
    const models = await Model.find(query)
      .sort(search ? { score: { $meta: 'textScore' } } : { created_at: -1 })
      .skip(skip)
      .limit(limitNum)
      .select('-__v');

    // Get total count for pagination
    const total = await Model.countDocuments(query);

    // Return success response
    res.status(200).json({
      success: true,
      data: {
        models,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('Get all models error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error retrieving models',
        code: 'FETCH_ERROR'
      }
    });
  }
};

// @desc    Get single model by ID
// @route   GET /api/models/:id
// @access  Public
const getModelById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Invalid model ID format',
          code: 'INVALID_ID'
        }
      });
    }

    // Find model by ID
    const model = await Model.findById(id).select('-__v');

    // Check if model exists
    if (!model) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Model not found',
          code: 'NOT_FOUND'
        }
      });
    }

    // Return success response
    res.status(200).json({
      success: true,
      data: {
        model
      }
    });
  } catch (error) {
    console.error('Get model by ID error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error retrieving model',
        code: 'FETCH_ERROR'
      }
    });
  }
};

// @desc    Create new model (admin only)
// @route   POST /api/admin/models
// @access  Private/Admin
const createModel = async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      framework,
      tags,
      github_url,
      paper_link,
      tensorboard_url,
      demo_available,
      architecture_image
    } = req.body;

    // Validate required fields
    if (!name || !category || !description || !framework) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Please provide all required fields: name, category, description, framework',
          code: 'MISSING_FIELDS'
        }
      });
    }

    // Validate category enum
    const validCategories = ['official', 'research', 'community'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Category must be one of: official, research, community',
          code: 'INVALID_CATEGORY'
        }
      });
    }

    // Check if model with same name already exists
    const existingModel = await Model.findOne({ name });
    if (existingModel) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Model with this name already exists',
          code: 'MODEL_EXISTS'
        }
      });
    }

    // Create model data object
    const modelData = {
      name,
      category,
      description,
      framework,
      tags: tags || [],
      github_url: github_url || null,
      paper_link: paper_link || null,
      tensorboard_url: tensorboard_url || null,
      demo_available: demo_available || false,
      architecture_image: architecture_image || null,
      added_by: req.user.email || 'admin'
    };

    // Create new model
    const model = await Model.create(modelData);

    // Return success response
    res.status(201).json({
      success: true,
      message: 'Model created successfully',
      data: {
        model
      }
    });
  } catch (error) {
    console.error('Create model error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        error: {
          message: messages.join(', '),
          code: 'VALIDATION_ERROR'
        }
      });
    }

    res.status(500).json({
      success: false,
      error: {
        message: 'Error creating model',
        code: 'CREATE_ERROR'
      }
    });
  }
};

module.exports = {
  getAllModels,
  getModelById,
  createModel
};
