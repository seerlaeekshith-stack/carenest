import express from 'express';
import { processChatQuery, generateWellnessInsights } from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/chat', protect, processChatQuery);
router.get('/insights/:childId', protect, generateWellnessInsights);

export default router;
