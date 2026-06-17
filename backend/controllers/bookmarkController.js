import Bookmark from '../models/Bookmark.js';
import User from '../models/User.js';
import { AppError, sendSuccess } from '../utils/responseHandler.js';

// @desc    Get all bookmarked posts of logged user
// @route   GET /api/bookmarks
// @access  Private
export const getBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate({
        path: 'post',
        populate: {
          path: 'author',
          select: 'name avatar role'
        }
      })
      .sort({ createdAt: -1 });

    // Filter out bookmarks where the post might have been deleted
    const validBookmarks = bookmarks.filter(b => b.post !== null);

    sendSuccess(res, 'Bookmarks retrieved successfully', validBookmarks);
  } catch (error) {
    next(error);
  }
};

// @desc    Add a post to bookmarks
// @route   POST /api/bookmarks
// @access  Private
export const addBookmark = async (req, res, next) => {
  try {
    const { post: postId } = req.body;

    if (!postId) {
      return next(new AppError('Please provide a post ID to bookmark', 400));
    }

    // Check if already bookmarked
    const existingBookmark = await Bookmark.findOne({ user: req.user._id, post: postId });
    if (existingBookmark) {
      return sendSuccess(res, 'Post already bookmarked', existingBookmark);
    }

    // Create bookmark
    const bookmark = await Bookmark.create({
      user: req.user._id,
      post: postId
    });

    // Also append to User bookmarks array (sync database)
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { bookmarks: postId }
    });

    sendSuccess(res, 'Bookmark added successfully', bookmark, 217);
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a post from bookmarks
// @route   DELETE /api/bookmarks/:postId
// @access  Private
export const removeBookmark = async (req, res, next) => {
  try {
    const { postId } = req.params;

    // Find and delete the bookmark
    const result = await Bookmark.findOneAndDelete({ user: req.user._id, post: postId });

    if (!result) {
      return next(new AppError('Bookmark not found', 404));
    }

    // Remove from User bookmarks array
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { bookmarks: postId }
    });

    sendSuccess(res, 'Bookmark removed successfully');
  } catch (error) {
    next(error);
  }
};
