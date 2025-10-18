import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    filename: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      enum: ['pdf', 'jpg', 'jpeg', 'png'],
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    filePath: {
      type: String,
      required: true,
    },
    documentType: {
      type: String,
      enum: ['Invoice', 'Payslip', 'Purchase Order', 'Receipt', 'Employee Form', 'Other'],
      default: 'Other',
    },
    status: {
      type: String,
      enum: ['processing', 'processed', 'pending', 'review', 'approved', 'rejected'],
      default: 'processing',
    },
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    extractedText: {
      type: String,
      default: '',
    },
    extractedFields: {
      employeeInfo: {
        name: { value: String, confidence: Number },
        employeeId: { value: String, confidence: Number },
        email: { value: String, confidence: Number },
        department: { value: String, confidence: Number },
        designation: { value: String, confidence: Number },
      },
      financeData: {
        invoiceNumber: { value: String, confidence: Number },
        amount: { value: String, confidence: Number },
        currency: { value: String, confidence: Number },
        date: { value: String, confidence: Number },
        dueDate: { value: String, confidence: Number },
        vendor: { value: String, confidence: Number },
        taxAmount: { value: String, confidence: Number },
        totalAmount: { value: String, confidence: Number },
      },
      metadata: {
        type: Object,
        default: {},
      },
    },
    validationReport: {
      isValid: {
        type: Boolean,
        default: false,
      },
      errors: [
        {
          field: String,
          message: String,
          severity: {
            type: String,
            enum: ['low', 'medium', 'high'],
          },
        },
      ],
      warnings: [String],
      validatedAt: Date,
    },
    processingTime: {
      type: Number,
      default: 0,
    },
    thumbnail: {
      type: String,
      default: null,
    },
    corrections: [
      {
        field: String,
        originalValue: String,
        correctedValue: String,
        correctedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        correctedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    auditTrail: [
      {
        action: String,
        performedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
        details: Object,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
documentSchema.index({ userId: 1, status: 1 });
documentSchema.index({ documentType: 1 });
documentSchema.index({ createdAt: -1 });

const Document = mongoose.model('Document', documentSchema);

export default Document;
