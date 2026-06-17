import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { AppError, sendSuccess } from '../utils/responseHandler.js';

// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Private (Admin only)
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    sendSuccess(res, 'Users retrieved successfully', users);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user account
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // Prevent deleting self
    if (user._id.toString() === req.user._id.toString()) {
      return next(new AppError('You cannot delete your own admin account', 400));
    }

    // Delete all posts and comments by this user
    await Post.deleteMany({ author: user._id });
    await Comment.deleteMany({ user: user._id });
    
    await user.deleteOne();

    sendSuccess(res, 'User and their posts/comments deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Promote/demote user roles
// @route   PATCH /api/admin/promote/:id
// @access  Private (Admin only)
export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!role || !['student', 'moderator', 'admin'].includes(role)) {
      return next(new AppError('Please provide a valid role (student, moderator, admin)', 400));
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // Prevent demoting self
    if (user._id.toString() === req.user._id.toString() && role !== 'admin') {
      return next(new AppError('You cannot change your own admin role', 400));
    }

    user.role = role;
    await user.save();

    sendSuccess(res, `User role successfully updated to ${role}`, user);
  } catch (error) {
    next(error);
  }
};

// @desc    Get global platform stats for dashboard graphs
// @route   GET /api/admin/stats
// @access  Private (Admin & Moderator only)
export const getPlatformStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPosts = await Post.countDocuments();
    const totalComments = await Comment.countDocuments();

    // 1. Difficulty distribution
    const difficultyStats = await Post.aggregate([
      {
        $group: {
          _id: '$difficulty',
          count: { $sum: 1 }
        }
      }
    ]);

    // 2. Selection percentage
    const outcomeStats = await Post.aggregate([
      {
        $group: {
          _id: '$outcome',
          count: { $sum: 1 }
        }
      }
    ]);

    // 3. Posts per company (Top 10)
    const companyStats = await Post.aggregate([
      {
        $group: {
          _id: '$company',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // 4. Popular tags (Top 10)
    const tagStats = await Post.aggregate([
      { $unwind: '$tags' },
      {
        $group: {
          _id: '$tags',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // 5. Monthly growth (posts count created per month over the last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const monthlyStats = await Post.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: {
          '_id.year': 1,
          '_id.month': 1
        }
      }
    ]);

    // Format monthly data for client
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedMonthly = monthlyStats.map(stat => {
      const monthLabel = `${monthNames[stat._id.month - 1]} ${stat._id.year}`;
      return {
        month: monthLabel,
        count: stat.count
      };
    });

    sendSuccess(res, 'Platform statistics calculated successfully', {
      summary: {
        totalUsers,
        totalPosts,
        totalComments
      },
      difficulty: difficultyStats.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, { easy: 0, medium: 0, hard: 0 }),
      outcome: outcomeStats.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, { selected: 0, 'not-selected': 0 }),
      companies: companyStats.map(c => ({ name: c._id, count: c.count })),
      tags: tagStats.map(t => ({ name: t._id, count: t.count })),
      monthlyGrowth: formattedMonthly
    });
  } catch (error) {
    next(error);
  }
};
