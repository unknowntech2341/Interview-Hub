import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../utils/responseHandler.js';

// Protect routes - Verify JWT Token
export const protect = async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } 
  // Fallback check for cookies if used
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  // Make sure token exists
  if (!token) {
    return next(new AppError('Not authorized to access this route. Token missing.', 401));
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_interviewhub_jwt_key_9988');

    // Fetch user and attach to request
    req.user = await User.findById(decoded.id);
    
    if (!req.user) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    next();
  } catch (error) {
    return next(new AppError('Not authorized to access this route. Invalid token.', 401));
  }
};

// Grant access to specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('User authentication details not found in request context.', 500));
    }
    
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `User role '${req.user.role}' is not authorized to access this resource`,
          403
        )
      );
    }
    next();
  };
};
