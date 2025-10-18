import asyncHandler from 'express-async-handler';
import Document from '../models/Document.js';
import fs from 'fs/promises';

/**
 * @desc    Get all documents for user
 * @route   GET /api/docs
 * @access  Private
 */
export const getDocuments = asyncHandler(async (req, res) => {
  const { status, type, page = 1, limit = 10, sort = '-createdAt' } = req.query;

  const query = { userId: req.user._id };

  // Apply filters
  if (status) {
    query.status = status;
  }

  if (type) {
    query.documentType = type;
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  // Execute query with pagination
  const documents = await Document.find(query)
    .sort(sort)
    .limit(limitNum)
    .skip(skip)
    .select('-extractedText -auditTrail');

  // Get total count
  const total = await Document.countDocuments(query);

  res.json({
    success: true,
    count: documents.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    data: documents.map(doc => ({
      id: doc._id,
      type: doc.documentType,
      vendor: doc.extractedFields?.financeData?.vendor?.value || 'N/A',
      date: doc.extractedFields?.financeData?.date?.value || doc.createdAt,
      confidence: doc.confidence,
      status: doc.status,
      thumbnail: doc.thumbnail || (doc.filename ? `${req.protocol}://${req.get('host')}/uploads/${doc.filename}` : null),
      originalName: doc.originalName,
      createdAt: doc.createdAt,
      fileUrl: doc.fileUrl || (doc.filename ? `${req.protocol}://${req.get('host')}/uploads/${doc.filename}` : null),
    })),
  });
});

/**
 * @desc    Get document by ID
 * @route   GET /api/docs/:id
 * @access  Private
 */
export const getDocumentById = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id)
    .populate('userId', 'name email')
    .populate('corrections.correctedBy', 'name');

  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  // Check if user owns the document or is admin
  if (document.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to access this document');
  }

  // Generate file URL for frontend access
  const fileUrl = document.fileUrl || 
                  (document.filename ? `${req.protocol}://${req.get('host')}/uploads/${document.filename}` : null);

  res.json({
    success: true,
    data: {
      id: document._id,
      type: document.documentType,
      status: document.status,
      confidence: document.confidence,
      filename: document.originalName,
      fileSize: document.fileSize ? `${(document.fileSize / 1024).toFixed(2)} KB` : 'N/A',
      fileUrl: fileUrl,
      extractedFields: {
        employeeData: document.extractedFields?.employeeInfo || {},
        financeData: document.extractedFields?.financeData || {},
      },
      validationReport: document.validationReport || { isValid: true, errors: [] },
      corrections: document.corrections || [],
      createdAt: document.createdAt,
      processedAt: document.updatedAt,
      updatedAt: document.updatedAt,
    },
  });
});

/**
 * @desc    Update document status
 * @route   PUT /api/docs/:id/status
 * @access  Private
 */
export const updateDocumentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const document = await Document.findById(req.params.id);

  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  if (document.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  document.status = status;
  
  document.auditTrail.push({
    action: `Status changed to ${status}`,
    performedBy: req.user._id,
    details: { oldStatus: document.status, newStatus: status },
  });

  await document.save();

  res.json({
    success: true,
    message: 'Status updated successfully',
    data: document,
  });
});

/**
 * @desc    Save field corrections
 * @route   POST /api/docs/:id/corrections
 * @access  Private
 */
export const saveCorrections = asyncHandler(async (req, res) => {
  const { corrections } = req.body;

  const document = await Document.findById(req.params.id);

  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  if (document.userId.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }

  // Add corrections to document
  corrections.forEach((correction) => {
    document.corrections.push({
      field: correction.field,
      originalValue: correction.originalValue,
      correctedValue: correction.correctedValue,
      correctedBy: req.user._id,
    });
  });

  document.auditTrail.push({
    action: 'Corrections applied',
    performedBy: req.user._id,
    details: { count: corrections.length },
  });

  await document.save();

  res.json({
    success: true,
    message: 'Corrections saved successfully',
    data: document,
  });
});

/**
 * @desc    Delete document
 * @route   DELETE /api/docs/:id
 * @access  Private
 */
export const deleteDocument = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);

  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  if (document.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  // Delete file from filesystem
  try {
    await fs.unlink(document.filePath);
  } catch (error) {
    console.error('Error deleting file:', error);
  }

  await document.deleteOne();

  res.json({
    success: true,
    message: 'Document deleted successfully',
  });
});

/**
 * @desc    Export document data
 * @route   GET /api/docs/:id/export
 * @access  Private
 */
export const exportDocument = asyncHandler(async (req, res) => {
  const { format = 'csv' } = req.query;
  
  const document = await Document.findById(req.params.id);

  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  if (document.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  if (format === 'csv') {
    // Prepare data for CSV
    const data = [];
    
    if (document.extractedFields.employeeInfo) {
      Object.entries(document.extractedFields.employeeInfo).forEach(([key, value]) => {
        if (value && value.value) {
          data.push({
            Category: 'Employee Info',
            Field: key,
            Value: value.value,
            Confidence: `${value.confidence}%`,
          });
        }
      });
    }

    if (document.extractedFields.financeData) {
      Object.entries(document.extractedFields.financeData).forEach(([key, value]) => {
        if (value && value.value) {
          data.push({
            Category: 'Finance Data',
            Field: key,
            Value: value.value,
            Confidence: `${value.confidence}%`,
          });
        }
      });
    }

    // Convert to CSV manually
    const headers = ['Category', 'Field', 'Value', 'Confidence'];
    const csvRows = [headers.join(',')];
    
    data.forEach(row => {
      const values = [
        row.Category,
        row.Field,
        `"${row.Value}"`, // Quote values to handle commas
        row.Confidence
      ];
      csvRows.push(values.join(','));
    });
    
    const csv = csvRows.join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${document.originalName}.csv"`);
    res.send(csv);
  } else {
    // JSON export
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${document.originalName}.json"`);
    res.json({
      document: document.originalName,
      type: document.documentType,
      extractedFields: document.extractedFields,
      validationReport: document.validationReport,
      exportedAt: new Date(),
    });
  }
});

/**
 * @desc    Get audit trail for document
 * @route   GET /api/docs/:id/audit
 * @access  Private
 */
export const getAuditTrail = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id)
    .populate('auditTrail.performedBy', 'name email');

  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  if (document.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  res.json({
    success: true,
    data: document.auditTrail,
  });
});

export default {
  getDocuments,
  getDocumentById,
  updateDocumentStatus,
  saveCorrections,
  deleteDocument,
  exportDocument,
  getAuditTrail,
};
