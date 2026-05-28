import { Notification } from '../models/Notification.js';
import { MemoryStore } from '../utils/memoryStore.js';

// @desc    Get all notifications (latest first)
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res) => {
  try {
    let list = [];
    if (global.useMongo) {
      list = await Notification.find({}).sort({ createdAt: -1 });
    } else {
      list = MemoryStore.getNotifications();
    }
    return res.json(list);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving notifications', error: error.message });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markAsRead = async (req, res) => {
  const { id } = req.params;

  try {
    let notif = null;
    if (global.useMongo) {
      notif = await Notification.findByIdAndUpdate(id, { read: true }, { new: true });
    } else {
      notif = MemoryStore.markNotificationAsRead(id);
    }

    if (!notif) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    return res.json(notif);
  } catch (error) {
    return res.status(500).json({ message: 'Error marking notification', error: error.message });
  }
};

// @desc    Clear all notifications
// @route   DELETE /api/notifications
// @access  Private (Admin)
export const clearAllNotifications = async (req, res) => {
  try {
    if (global.useMongo) {
      await Notification.deleteMany({});
    } else {
      MemoryStore.clearNotifications();
    }
    return res.json({ message: 'All notifications cleared successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Error clearing notifications', error: error.message });
  }
};
