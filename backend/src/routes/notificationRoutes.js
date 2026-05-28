import express from 'express';
import { getNotifications, markAsRead, clearAllNotifications } from '../controllers/notificationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getNotifications)
  .delete(protect, authorize('admin'), clearAllNotifications);

router.put('/:id/read', protect, markAsRead);

export default router;
