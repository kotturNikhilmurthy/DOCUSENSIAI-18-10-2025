import express from 'express';
import {
  uploadDocument,
  uploadBatchDocuments,
} from '../controllers/uploadController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Single file upload
router.post('/', protect, upload.single('document'), uploadDocument);

// Batch upload
router.post('/batch', protect, upload.array('documents', 10), uploadBatchDocuments);

export default router;
