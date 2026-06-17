import express from 'express';
import {
  getAllUsers,
  deleteUser,
  updateUserRole,
  getPlatformStats
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Secure all routes in this file

// Stats can be accessed by both admin and moderator
router.get('/stats', authorize('admin', 'moderator'), getPlatformStats);

// User management is Admin only
router.route('/users')
  .get(authorize('admin'), getAllUsers);

router.route('/users/:id')
  .delete(authorize('admin'), deleteUser);

router.route('/promote/:id')
  .patch(authorize('admin'), updateUserRole);

export default router;
