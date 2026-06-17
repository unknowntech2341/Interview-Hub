import Notification from '../models/Notification.js';
import { sendSuccess } from '../utils/responseHandler.js';

// @desc    Get current user notifications
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .populate('relatedPost', 'title company')
      .sort({ createdAt: -1 })
      .limit(50); // Cap at latest 50 notifications

    sendSuccess(res, 'Notifications retrieved successfully', notifications);
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all user notifications as read
// @route   PUT /api/notifications/read
// @access  Private
export const markNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    sendSuccess(res, 'All notifications marked as read');
  } catch (error) {
    next(error);
  }
};
