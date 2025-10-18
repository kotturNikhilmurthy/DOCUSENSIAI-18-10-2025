import asyncHandler from 'express-async-handler';
import Rule from '../models/Rule.js';
import { applyCustomRules } from '../utils/validator.js';

/**
 * @desc    Get all validation rules
 * @route   GET /api/rules
 * @access  Private
 */
export const getRules = asyncHandler(async (req, res) => {
  const { documentType, isActive } = req.query;

  const query = {};

  if (documentType) {
    query.documentType = { $in: [documentType, 'All'] };
  }

  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }

  const rules = await Rule.find(query)
    .populate('createdBy', 'name email')
    .sort({ priority: -1, createdAt: -1 });

  res.json({
    success: true,
    count: rules.length,
    data: rules,
  });
});

/**
 * @desc    Get single rule by ID
 * @route   GET /api/rules/:id
 * @access  Private
 */
export const getRuleById = asyncHandler(async (req, res) => {
  const rule = await Rule.findById(req.params.id).populate('createdBy', 'name email');

  if (!rule) {
    res.status(404);
    throw new Error('Rule not found');
  }

  res.json({
    success: true,
    data: rule,
  });
});

/**
 * @desc    Create new validation rule
 * @route   POST /api/rules
 * @access  Private
 */
export const createRule = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    documentType,
    fieldName,
    validationType,
    validationConfig,
    priority,
  } = req.body;

  // Validate required fields
  if (!name || !fieldName || !validationType) {
    res.status(400);
    throw new Error('Please provide all required fields');
  }

  const rule = await Rule.create({
    name,
    description,
    documentType,
    fieldName,
    validationType,
    validationConfig,
    priority,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Rule created successfully',
    data: rule,
  });
});

/**
 * @desc    Update validation rule
 * @route   PUT /api/rules/:id
 * @access  Private
 */
export const updateRule = asyncHandler(async (req, res) => {
  const rule = await Rule.findById(req.params.id);

  if (!rule) {
    res.status(404);
    throw new Error('Rule not found');
  }

  // Check if user created the rule or is admin
  if (rule.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this rule');
  }

  const updatedRule = await Rule.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true,
    }
  );

  res.json({
    success: true,
    message: 'Rule updated successfully',
    data: updatedRule,
  });
});

/**
 * @desc    Delete validation rule
 * @route   DELETE /api/rules/:id
 * @access  Private
 */
export const deleteRule = asyncHandler(async (req, res) => {
  const rule = await Rule.findById(req.params.id);

  if (!rule) {
    res.status(404);
    throw new Error('Rule not found');
  }

  // Check if user created the rule or is admin
  if (rule.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this rule');
  }

  await rule.deleteOne();

  res.json({
    success: true,
    message: 'Rule deleted successfully',
  });
});

/**
 * @desc    Toggle rule active status
 * @route   PATCH /api/rules/:id/toggle
 * @access  Private
 */
export const toggleRuleStatus = asyncHandler(async (req, res) => {
  const rule = await Rule.findById(req.params.id);

  if (!rule) {
    res.status(404);
    throw new Error('Rule not found');
  }

  rule.isActive = !rule.isActive;
  await rule.save();

  res.json({
    success: true,
    message: `Rule ${rule.isActive ? 'activated' : 'deactivated'} successfully`,
    data: rule,
  });
});

/**
 * @desc    Test rule against sample data
 * @route   POST /api/rules/test
 * @access  Private
 */
export const testRule = asyncHandler(async (req, res) => {
  const { rule, sampleData } = req.body;

  if (!rule || !sampleData) {
    res.status(400);
    throw new Error('Please provide rule and sample data');
  }

  const testRule = new Rule(rule);
  const results = applyCustomRules(sampleData, [testRule]);

  res.json({
    success: true,
    data: {
      passed: results.errors.length === 0,
      errors: results.errors,
      warnings: results.warnings,
    },
  });
});

/**
 * @desc    Get rule statistics
 * @route   GET /api/rules/stats
 * @access  Private
 */
export const getRuleStats = asyncHandler(async (req, res) => {
  const stats = await Rule.aggregate([
    {
      $group: {
        _id: null,
        totalRules: { $sum: 1 },
        activeRules: {
          $sum: { $cond: ['$isActive', 1, 0] },
        },
        totalApplied: { $sum: '$appliedCount' },
        totalFailed: { $sum: '$failedCount' },
      },
    },
  ]);

  const rulesByType = await Rule.aggregate([
    {
      $group: {
        _id: '$validationType',
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        type: '$_id',
        count: 1,
      },
    },
  ]);

  res.json({
    success: true,
    data: {
      summary: stats[0] || {
        totalRules: 0,
        activeRules: 0,
        totalApplied: 0,
        totalFailed: 0,
      },
      rulesByType,
    },
  });
});

export default {
  getRules,
  getRuleById,
  createRule,
  updateRule,
  deleteRule,
  toggleRuleStatus,
  testRule,
  getRuleStats,
};
