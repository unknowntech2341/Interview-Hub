import crypto from 'crypto';
import User from '../models/User.js';
import { AppError, sendSuccess, sendError } from '../utils/responseHandler.js';
import { sendWelcomeEmail, sendResetPasswordEmail } from '../utils/emailSender.js';
import jwt from 'jsonwebtoken';

// Helper to generate and return token response
const generateTokenResponse = (user, statusCode, res, message) => {
  const token = jwt.sign(
    { id: user._id }, 
    process.env.JWT_SECRET || 'super_secret_interviewhub_jwt_key_9988', 
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );

  const userData = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    bio: user.bio,
    bookmarks: user.bookmarks
  };

  return res.status(statusCode).json({
    success: true,
    message,
    token,
    user: userData
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return next(new AppError('Please enter all required fields (name, email, password)', 400));
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return next(new AppError('A user with this email already exists', 400));
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password
    });

    // Send Welcome Email in background
    sendWelcomeEmail(user.email, user.name);

    generateTokenResponse(user, 217, res, 'User registered successfully'); // 217 or 201 Created
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Please provide email and password', 400));
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(new AppError('Invalid credentials', 401));
    }

    // Check password match
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid credentials', 401));
    }

    generateTokenResponse(user, 200, res, 'Login successful');
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user / clear token
// @route   POST /api/auth/logout
// @access  Public
export const logout = async (req, res, next) => {
  try {
    sendSuccess(res, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot Password - Request reset link
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return next(new AppError('Please provide an email address', 400));
    }

    const user = await User.findOne({ email });
    if (!user) {
      return next(new AppError('There is no user registered with that email address', 404));
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');

    // Hash token and set user fields
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Token expires in 10 minutes
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    await user.save({ validateBeforeSave: false });

    // Create reset URL
    const frontendUrl = req.headers.referer || 'http://localhost:5173/';
    const resetUrl = `${frontendUrl}reset-password?token=${resetToken}`;

    // Send email
    const emailResult = await sendResetPasswordEmail(user.email, resetUrl);

    if (emailResult === null) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      return next(new AppError('Email could not be sent. Please try again later.', 500));
    }

    sendSuccess(res, 'Password reset email sent successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return next(new AppError('Please provide reset token and new password', 400));
    }

    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return next(new AppError('Invalid or expired reset token', 400));
    }

    // Set new password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    sendSuccess(res, 'Password reset successful. Please log in with your new password.', {}, 200);
  } catch (error) {
    next(error);
  }
};
