/**
 * Error Handling Middleware
 */

/**
 * Custom Error Class
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Async Handler - Wraps async route handlers to catch errors
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Not Found Handler - 404 errors
 */
export const notFound = (req, res, next) => {
  const error = new AppError(
    `Route not found: ${req.method} ${req.originalUrl}`,
    404
  );
  next(error);
};

/**
 * Global Error Handler
 */
export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  // Log error for debugging
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', {
      message: err.message,
      stack: err.stack,
      statusCode: error.statusCode,
      errors: err.errors
    });
  } else {
    console.error('Error:', {
      message: err.message,
      statusCode: error.statusCode
    });
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    error.message = 'Resource not found';
    error.statusCode = 404;
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    error.message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
    error.statusCode = 400;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message
    }));
    error.message = 'Validation failed';
    error.statusCode = 400;
    error.errors = errors;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error.message = 'Invalid token';
    error.statusCode = 401;
  }

  if (err.name === 'TokenExpiredError') {
    error.message = 'Token expired';
    error.statusCode = 401;
  }

  // Multer file upload errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      error.message = 'File too large';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      error.message = 'Too many files';
    } else {
      error.message = 'File upload error';
    }
    error.statusCode = 400;
  }

  // Response
  const response = {
    success: false,
    message: error.message || 'Internal server error',
    statusCode: error.statusCode
  };

  // Add errors array if exists
  if (error.errors) {
    response.errors = error.errors;
  }

  // Add stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(error.statusCode).json(response);
};

/**
 * Database Connection Error Handler
 */
export const handleDatabaseError = (err) => {
  console.error('Database connection error:', err.message);
  
  if (err.name === 'MongoServerError') {
    if (err.code === 8000) {
      console.error('Authentication failed. Check database credentials.');
    } else if (err.code === 13) {
      console.error('Authorization failed. Check database user permissions.');
    }
  }
  
  if (err.name === 'MongoNetworkError') {
    console.error('Network error. Check database connection string and network.');
  }
  
  // Don't expose database errors in production
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
};

/**
 * Unhandled Promise Rejection Handler
 */
export const handleUnhandledRejection = (server) => {
  process.on('unhandledRejection', (err) => {
    console.error('Unhandled Promise Rejection:', err.message);
    console.error('Shutting down server...');
    
    server.close(() => {
      process.exit(1);
    });
  });
};

/**
 * Uncaught Exception Handler
 */
export const handleUncaughtException = () => {
  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err.message);
    console.error('Shutting down...');
    process.exit(1);
  });
};

export default {
  AppError,
  asyncHandler,
  notFound,
  errorHandler,
  handleDatabaseError,
  handleUnhandledRejection,
  handleUncaughtException
};
