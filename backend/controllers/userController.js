import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { handleUpload } from '../middleware/uploadMiddleware.js';
import { AppError, sendSuccess } from '../utils/responseHandler.js';

// Helper to compute a user's contribution score dynamically
const getContributionScore = async (userId) => {
  // 10 pts for each experience posted
  const postsCount = await Post.countDocuments({ author: userId });
  
  // 2 pts for each comment made
  const commentsCount = await Comment.countDocuments({ user: userId });

  // 1 pt for each like received across their posts
  const posts = await Post.find({ author: userId });
  const likesReceived = posts.reduce((sum, post) => sum + (post.likes ? post.likes.length : 0), 0);

  return (postsCount * 10) + (commentsCount * 2) + likesReceived;
};

// @desc    Get user profile details, including posts, stats, and contribution score
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // Fetch user's posts
    const posts = await Post.find({ author: user._id }).sort({ createdAt: -1 });

    // Fetch user's comments
    const commentsCount = await Comment.countDocuments({ user: user._id });

    // Dynamic stats
    const contributionScore = await getContributionScore(user._id);
    const totalLikesReceived = posts.reduce((sum, post) => sum + (post.likes ? post.likes.length : 0), 0);

    const profileData = {
      user,
      stats: {
        totalPosts: posts.length,
        totalComments: commentsCount,
        likesReceived: totalLikesReceived,
        contributionScore
      },
      posts
    };

    sendSuccess(res, 'User profile retrieved successfully', profileData);
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile details (name, bio, avatar)
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const { name, bio } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;

    // Handle avatar file upload if present
    if (req.file) {
      const avatarUrl = await handleUpload(req.file.path, 'interviewhub_avatars');
      updateData.avatar = avatarUrl;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    sendSuccess(res, 'Profile updated successfully', updatedUser);
  } catch (error) {
    next(error);
  }
};

// @desc    Get top contributors leaderboard (Bonus Feature)
// @route   GET /api/users/leaderboard
// @access  Public
export const getLeaderboard = async (req, res, next) => {
  try {
    // Fetch all users
    const users = await User.find({}).select('name avatar role bio');
    
    // Build array of users with their contribution scores
    const leaderboard = await Promise.all(
      users.map(async (user) => {
        const score = await getContributionScore(user._id);
        const postsCount = await Post.countDocuments({ author: user._id });
        return {
          _id: user._id,
          name: user.name,
          avatar: user.avatar,
          role: user.role,
          bio: user.bio,
          score,
          postsCount
        };
      })
    );

    // Sort by contribution score descending
    leaderboard.sort((a, b) => b.score - a.score);

    // Return top 10
    sendSuccess(res, 'Leaderboard retrieved successfully', leaderboard.slice(0, 10));
  } catch (error) {
    next(error);
  }
};
