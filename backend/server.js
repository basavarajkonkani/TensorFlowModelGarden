require('dotenv').config();
const express = require('express');
const cors = require('cors');
const compression = require('compression');
const connectDB = require('./config/db');

const app = express();

// Connect to database
connectDB();

// Middleware
// Enable gzip compression for all responses
app.use(compression());

// Body parser - parse JSON request bodies
app.use(express.json());

// CORS configuration - allow requests from specified origins
const allowedOrigins = process.env.CORS_ORIGIN 
  ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
  : ['http://localhost:5173', 'http://localhost:3000'];

app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true
}));

// Basic health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'TensorFlow Model Garden API is running' });
});

// Routes
// Authentication routes
app.use('/api/auth', require('./routes/authRoutes'));

// Model routes - public and admin
app.use('/api/models', require('./routes/modelRoutes'));
app.use('/api/admin/models', require('./routes/modelRoutes'));

// Favorites routes
app.use('/api/favorites', require('./routes/favoriteRoutes'));

// AI Assistant routes
app.use('/api/ai', require('./routes/aiRoutes'));

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(statusCode).json({
    success: false,
    error: {
      message: message,
      code: err.code || 'INTERNAL_ERROR',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
});

// Handle 404 - Route not found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: 'Route not found',
      code: 'NOT_FOUND'
    }
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});
