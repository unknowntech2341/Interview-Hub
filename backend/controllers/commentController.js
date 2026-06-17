import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import Notification from '../models/Notification.js';
import { AppError, sendSuccess } from '../utils/responseHandler.js';

// @desc    Get comments for a specific post
// @route   GET /api/comments/post/:postId
// @access  Public
export const getCommentsByPost = async (req, res, next) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate('user', 'name avatar role')
      .populate('replies.user', 'name avatar role')
      .sort({ createdAt: -1 });

    sendSuccess(res, 'Comments retrieved successfully', comments);
  } catch (error) {
    next(error);
  }
};

// @desc    Add a comment or reply to a comment
// @route   POST /api/comments
// @access  Private
export const addComment = async (req, res, next) => {
  try {
    const { post: postId, text, commentId } = req.body;

    if (!text) {
      return next(new AppError('Please add some text', 400));
    }

    const post = await Post.findById(postId);
    if (!post) {
      return next(new AppError('Post not found', 404));
    }

    // Case 1: This is a reply to an existing comment
    if (commentId) {
      const parentComment = await Comment.findById(commentId);
      if (!parentComment) {
        return next(new AppError('Parent comment not found', 404));
      }

      const reply = {
        user: req.user._id,
        text
      };

      parentComment.replies.push(reply);
      await parentComment.save();

      // Retrieve the newly saved comment with populated reply user details
      const updatedComment = await Comment.findById(commentId)
        .populate('user', 'name avatar role')
        .populate('replies.user', 'name avatar role');

      // Create notification for comment owner (if reply is by someone else)
      if (parentComment.user.toString() !== req.user._id.toString()) {
        await Notification.create({
          user: parentComment.user,
          message: `${req.user.name} replied to your comment on "${post.title}"`,
          type: 'reply',
          relatedPost: post._id
        });
      }

      return sendSuccess(res, 'Reply added successfully', updatedComment, 217);
    } 
    // Case 2: This is a new main comment
    else {
      let comment = await Comment.create({
        user: req.user._id,
        post: postId,
        text
      });

      comment = await comment.populate('user', 'name avatar role');

      // Create notification for post owner (if comment is by someone else)
      if (post.author.toString() !== req.user._id.toString()) {
        await Notification.create({
          user: post.author,
          message: `${req.user.name} commented on your post "${post.title}"`,
          type: 'comment',
          relatedPost: post._id
        });
      }

      return sendSuccess(res, 'Comment added successfully', comment, 217);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private (Author/Mod/Admin only)
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return next(new AppError('Comment not found', 404));
    }

    const post = await Post.findById(comment.post);

    // Only allow deletion by comment owner, post owner, moderator or admin
    const isCommentOwner = comment.user.toString() === req.user._id.toString();
    const isPostOwner = post && post.author.toString() === req.user._id.toString();
    const isAdminOrMod = req.user.role === 'admin' || req.user.role === 'moderator';

    if (!isCommentOwner && !isPostOwner && !isAdminOrMod) {
      return next(new AppError('Not authorized to delete this comment', 403));
    }

    await comment.deleteOne();

    sendSuccess(res, 'Comment deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a nested reply
// @route   DELETE /api/comments/:commentId/reply/:replyId
// @access  Private (Author/Mod/Admin only)
export const deleteReply = async (req, res, next) => {
  try {
    const { commentId, replyId } = req.params;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return next(new AppError('Comment not found', 404));
    }

    const reply = comment.replies.id(replyId);
    if (!reply) {
      return next(new AppError('Reply not found', 404));
    }

    // Check permissions
    const isReplyOwner = reply.user.toString() === req.user._id.toString();
    const isCommentOwner = comment.user.toString() === req.user._id.toString();
    const isAdminOrMod = req.user.role === 'admin' || req.user.role === 'moderator';

    if (!isReplyOwner && !isCommentOwner && !isAdminOrMod) {
      return next(new AppError('Not authorized to delete this reply', 403));
    }

    reply.deleteOne(); // Mongoose subdoc delete
    await comment.save();

    const updatedComment = await Comment.findById(commentId)
      .populate('user', 'name avatar role')
      .populate('replies.user', 'name avatar role');

    sendSuccess(res, 'Reply deleted successfully', updatedComment);
  } catch (error) {
    next(error);
  }
};
