import express from 'express';
import {
  getCommentsByPost,
  addComment,
  deleteComment,
  deleteReply
} from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, addComment);

router.route('/:id')
  .delete(protect, deleteComment);

router.route('/post/:postId')
  .get(getCommentsByPost);

router.route('/:commentId/reply/:replyId')
  .delete(protect, deleteReply);

export default router;
