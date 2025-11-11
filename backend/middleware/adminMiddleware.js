// @desc    Check if user has admin role
// @note    This middleware should be used after the protect middleware
const adminOnly = (req, res, next) => {
  // Check if user exists (should be attached by protect middleware)
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        message: 'Not authorized to access this route',
        code: 'UNAUTHORIZED'
      }
    });
  }

  // Check if user has admin role
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: {
        message: 'Access denied. Admin privileges required',
        code: 'FORBIDDEN'
      }
    });
  }

  // User is admin, proceed to next middleware/controller
  next();
};

module.exports = { adminOnly };
