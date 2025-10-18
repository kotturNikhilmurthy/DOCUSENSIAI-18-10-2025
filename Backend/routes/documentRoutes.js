import express from 'express';
import {
  getDocuments,
  getDocumentById,
  updateDocumentStatus,
  saveCorrections,
  deleteDocument,
  exportDocument,
  getAuditTrail,
} from '../controllers/documentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Document routes
router.route('/')
  .get(getDocuments);

router.route('/:id')
  .get(getDocumentById)
  .delete(deleteDocument);

router.put('/:id/status', updateDocumentStatus);
router.post('/:id/corrections', saveCorrections);
router.get('/:id/export', exportDocument);
router.get('/:id/audit', getAuditTrail);

export default router;
