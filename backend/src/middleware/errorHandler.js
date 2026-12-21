const errorHandler = (err, req, res, next) => {
    console.error('Unhandled error:', err);
  
    // Mongoose validation error
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
  
    // Mongoose duplicate key error
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Duplicate field value' });
    }
  
    // Invalid ObjectId
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid ID format' });
    }
  
    const status = err.statusCode || 500;
    return res.status(status).json({
      message: err.message || 'Internal server error',
    });
  };
  
  module.exports = { errorHandler };