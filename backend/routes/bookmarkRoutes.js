import express from 'express';
import {
  getBookmarks,
  addBookmark,
  removeBookmark
} from '../controllers/bookmarkController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Secure all routes in this file

router.route('/')
  .get(getBookmarks)
  .post(addBookmark);

router.route('/:postId')
  .delete(removeBookmark);

export default router;
