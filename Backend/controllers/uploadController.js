import asyncHandler from 'express-async-handler';
import path from 'path';
import fs from 'fs/promises';
import Document from '../models/Document.js';
import { processDocument } from '../utils/ocrProcessor.js';
import { parseDocument } from '../utils/parser.js';
import { validateDocument } from '../utils/validator.js';

/**
 * @desc    Upload and process document
 * @route   POST /api/upload
 * @access  Private
 */
export const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload a file');
  }

  const startTime = Date.now();

  try {
    const file = req.file;
    const fileType = path.extname(file.originalname).substring(1).toLowerCase();
    
    console.log('📤 Upload Details:');
    console.log(`   Original Name: ${file.originalname}`);
    console.log(`   Saved Filename: ${file.filename}`);
    console.log(`   File Type: ${fileType}`);
    console.log(`   File Size: ${file.size} bytes`);
    console.log(`   File Path: ${file.path}`);
    console.log(`   Mimetype: ${file.mimetype}`);

    // Create initial document record
    const document = await Document.create({
      userId: req.user._id,
      filename: file.filename,
      originalName: file.originalname,
      fileType,
      fileSize: file.size,
      filePath: file.path,
      status: 'processing',
    });

    // Add audit trail entry
    document.auditTrail.push({
      action: 'Document uploaded',
      performedBy: req.user._id,
      details: {
        originalName: file.originalname,
        fileSize: file.size,
      },
    });

    await document.save();

    // Process document in background (you can use a queue system for production)
    processDocumentAsync(document._id, file.path, fileType);

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully and is being processed',
      data: {
        id: document._id,
        filename: file.originalname,
        status: 'processing',
      },
    });
  } catch (error) {
    // Clean up uploaded file if processing fails
    if (req.file && req.file.path) {
      await fs.unlink(req.file.path).catch(() => {});
    }
    throw error;
  }
});

/**
 * Process document asynchronously
 */
const processDocumentAsync = async (documentId, filePath, fileType) => {
  try {
    console.log(`🔄 Processing document ${documentId}`);
    console.log(`📁 File path: ${filePath}`);
    console.log(`📋 File type: ${fileType}`);
    
    const document = await Document.findById(documentId);
    if (!document) {
      console.log(`❌ Document ${documentId} not found in database`);
      return;
    }

    // Step 1: OCR Processing
    console.log(`🔍 Starting OCR processing for ${fileType} file...`);
    const ocrResult = await processDocument(filePath, fileType);

    if (!ocrResult.success) {
      document.status = 'review';
      document.validationReport = {
        isValid: false,
        errors: [{ field: 'ocr', message: ocrResult.error, severity: 'high' }],
      };
      await document.save();
      return;
    }

    document.extractedText = ocrResult.text;
    document.processingTime = ocrResult.processingTime;

    // Step 2: Parse extracted data
    const parsedData = parseDocument(ocrResult.text, ocrResult.confidence);

    document.documentType = parsedData.documentType;
    document.confidence = parsedData.confidence;
    document.extractedFields = {
      employeeInfo: parsedData.employeeInfo,
      financeData: parsedData.financeData,
    };

    // Step 3: Validate extracted data
    const validationResult = validateDocument(
      parsedData.documentType,
      document.extractedFields
    );

    document.validationReport = validationResult;

    // Step 4: Determine status based on confidence and validation
    // More lenient status assignment - mark as processed if confidence is decent
    if (document.confidence >= 75) {
      document.status = 'processed';
    } else if (document.confidence >= 60) {
      document.status = 'pending';
    } else {
      document.status = 'review';
    }
    
    // Override to review only if there are critical validation errors
    if (!validationResult.isValid && validationResult.errors.length > 3) {
      document.status = 'review';
    }

    // Add audit trail
    document.auditTrail.push({
      action: 'Document processed',
      performedBy: document.userId,
      details: {
        confidence: document.confidence,
        documentType: document.documentType,
        status: document.status,
      },
    });

    await document.save();

    console.log(`✅ Document ${documentId} processed successfully`);
  } catch (error) {
    console.error(`❌ Error processing document ${documentId}:`, error);
    
    // Update document with error status
    try {
      const document = await Document.findById(documentId);
      if (document) {
        document.status = 'review';
        document.validationReport = {
          isValid: false,
          errors: [{ 
            field: 'processing', 
            message: error.message, 
            severity: 'high' 
          }],
        };
        await document.save();
      }
    } catch (updateError) {
      console.error('Failed to update document status:', updateError);
    }
  }
};

/**
 * @desc    Upload multiple documents
 * @route   POST /api/upload/batch
 * @access  Private
 */
export const uploadBatchDocuments = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('Please upload at least one file');
  }

  const uploadedDocs = [];

  for (const file of req.files) {
    const fileType = path.extname(file.originalname).substring(1).toLowerCase();

    const document = await Document.create({
      userId: req.user._id,
      filename: file.filename,
      originalName: file.originalname,
      fileType,
      fileSize: file.size,
      filePath: file.path,
      status: 'processing',
    });

    uploadedDocs.push({
      id: document._id,
      filename: file.originalname,
      status: 'processing',
    });

    // Process in background
    processDocumentAsync(document._id, file.path, fileType);
  }

  res.status(201).json({
    success: true,
    message: `${uploadedDocs.length} documents uploaded and are being processed`,
    data: uploadedDocs,
  });
});

export default {
  uploadDocument,
  uploadBatchDocuments,
};
