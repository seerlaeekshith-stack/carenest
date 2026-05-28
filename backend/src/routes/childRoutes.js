import express from 'express';
import {
  getChildren,
  getChildById,
  createChild,
  updateChild,
  deleteChild,
  administerMedicine,
  updateVaccination
} from '../controllers/childController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getChildren)
  .post(protect, authorize('admin', 'staff'), createChild);

router.route('/:id')
  .get(protect, getChildById)
  .put(protect, authorize('admin', 'staff', 'parent'), updateChild)
  .delete(protect, authorize('admin'), deleteChild);

router.post('/:id/medicines/:medId/log', protect, authorize('staff'), administerMedicine);
router.post('/:id/vaccinations/:vacIndex', protect, authorize('admin', 'staff'), updateVaccination);

export default router;
