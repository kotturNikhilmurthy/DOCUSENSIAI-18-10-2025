import mongoose from 'mongoose';

const ruleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Rule name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    documentType: {
      type: String,
      enum: ['Invoice', 'Payslip', 'Purchase Order', 'Receipt', 'Employee Form', 'All'],
      default: 'All',
    },
    fieldName: {
      type: String,
      required: [true, 'Field name is required'],
    },
    validationType: {
      type: String,
      enum: [
        'required',
        'pattern',
        'range',
        'minLength',
        'maxLength',
        'email',
        'date',
        'number',
        'currency',
        'custom',
      ],
      required: true,
    },
    validationConfig: {
      pattern: String,
      min: mongoose.Schema.Types.Mixed,
      max: mongoose.Schema.Types.Mixed,
      minLength: Number,
      maxLength: Number,
      customFunction: String,
      errorMessage: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    priority: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    appliedCount: {
      type: Number,
      default: 0,
    },
    failedCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster rule lookups
ruleSchema.index({ documentType: 1, isActive: 1 });

const Rule = mongoose.model('Rule', ruleSchema);

export default Rule;
