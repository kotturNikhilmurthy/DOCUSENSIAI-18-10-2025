import express from 'express';
import {
  getRules,
  getRuleById,
  createRule,
  updateRule,
  deleteRule,
  toggleRuleStatus,
  testRule,
  getRuleStats,
} from '../controllers/rulesController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.route('/')
  .get(getRules)
  .post(createRule);

router.get('/stats', getRuleStats);
router.post('/test', testRule);

router.route('/:id')
  .get(getRuleById)
  .put(updateRule)
  .delete(deleteRule);

router.patch('/:id/toggle', toggleRuleStatus);

export default router;
