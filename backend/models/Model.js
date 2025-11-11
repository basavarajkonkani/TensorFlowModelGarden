const mongoose = require('mongoose');

const modelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Model name is required'],
    unique: true,
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['official', 'research', 'community'],
      message: 'Category must be one of: official, research, community'
    }
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  framework: {
    type: String,
    required: [true, 'Framework version is required'],
    trim: true
  },
  tags: {
    type: [String],
    default: [],
    index: true
  },
  github_url: {
    type: String,
    trim: true,
    default: null
  },
  paper_link: {
    type: String,
    trim: true,
    default: null
  },
  tensorboard_url: {
    type: String,
    trim: true,
    default: null
  },
  demo_available: {
    type: Boolean,
    default: false
  },
  architecture_image: {
    type: String,
    trim: true,
    default: null
  },
  added_by: {
    type: String,
    default: 'admin',
    trim: true
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

// Create text index on name, tags, and description for search functionality
modelSchema.index({ 
  name: 'text', 
  tags: 'text', 
  description: 'text' 
}, {
  weights: {
    name: 10,
    tags: 5,
    description: 1
  }
});

// Update the updated_at timestamp before saving
modelSchema.pre('save', function(next) {
  this.updated_at = Date.now();
  next();
});

const Model = mongoose.model('Model', modelSchema);

module.exports = Model;
