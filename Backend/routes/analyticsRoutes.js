import express from 'express';
import {
  getAnalytics,
  getDashboardStats,
  getAdminAnalytics,
} from '../controllers/analyticsController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected routes
router.get('/', protect, getAnalytics);
router.get('/dashboard', protect, getDashboardStats);

// Admin only
router.get('/admin', protect, admin, getAdminAnalytics);

export default router;
