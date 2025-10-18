/**
 * Custom error handler middleware
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  res.status(statusCode);

  const errorResponse = {
    message: err.message,
    success: false,
  };

  // Add stack trace in development mode
  if (process.env.NODE_ENV === 'development') {
    errorResponse.stack = err.stack;
  }

  // Handle specific error types
  if (err.name === 'ValidationError') {
    errorResponse.message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
    res.status(400);
  }

  if (err.name === 'CastError') {
    errorResponse.message = 'Resource not found';
    res.status(404);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    errorResponse.message = `${field} already exists`;
    res.status(400);
  }

  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  res.json(errorResponse);
};

/**
 * Handle 404 - Not Found
 */
export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export default { errorHandler, notFound };
