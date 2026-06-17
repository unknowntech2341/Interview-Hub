import express from 'express';
import {
  getNotifications,
  markNotificationsRead
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Secure all routes in this file

router.get('/', getNotifications);
router.put('/read', markNotificationsRead);

export default router;
