import express from 'express';
import { getRemarksForChild, createOrUpdateRemark } from '../controllers/healthController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/remarks/:childId', protect, getRemarksForChild);
router.post('/remarks', protect, authorize('admin', 'staff'), createOrUpdateRemark);

export default router;
