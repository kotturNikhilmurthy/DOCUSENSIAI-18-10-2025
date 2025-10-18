import asyncHandler from 'express-async-handler';
import Document from '../models/Document.js';
import User from '../models/User.js';

/**
 * @desc    Get analytics data
 * @route   GET /api/analytics
 * @access  Private
 */
export const getAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { days = 7 } = req.query;

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days));

  // Total documents
  const totalDocs = await Document.countDocuments({ userId });

  // Pending validations (status: pending or review)
  const pendingValidations = await Document.countDocuments({
    userId,
    status: { $in: ['pending', 'review'] },
  });

  // Automated rate (processed status / total)
  const processedDocs = await Document.countDocuments({ userId, status: 'processed' });
  const automatedRate = totalDocs > 0 ? ((processedDocs / totalDocs) * 100).toFixed(1) : 0;

  // Error rate (documents with validation errors)
  const docsWithErrors = await Document.countDocuments({
    userId,
    'validationReport.isValid': false,
  });
  const errorRate = totalDocs > 0 ? ((docsWithErrors / totalDocs) * 100).toFixed(1) : 0;

  // Documents per day (last N days)
  const docsPerDay = await Document.aggregate([
    {
      $match: {
        userId: userId,
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
    {
      $project: {
        _id: 0,
        date: '$_id',
        count: 1,
      },
    },
  ]);

  // Top vendors by document count
  const topVendors = await Document.aggregate([
    {
      $match: { userId: userId },
    },
    {
      $group: {
        _id: '$extractedFields.financeData.vendor.value',
        count: { $sum: 1 },
      },
    },
    {
      $match: { _id: { $ne: null } },
    },
    {
      $sort: { count: -1 },
    },
    {
      $limit: 5,
    },
    {
      $project: {
        _id: 0,
        vendor: '$_id',
        count: 1,
      },
    },
  ]);

  // Error categories
  const errorCategories = await Document.aggregate([
    {
      $match: {
        userId: userId,
        'validationReport.errors': { $exists: true, $ne: [] },
      },
    },
    {
      $unwind: '$validationReport.errors',
    },
    {
      $group: {
        _id: '$validationReport.errors.field',
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        category: {
          $cond: {
            if: { $eq: ['$_id', null] },
            then: 'Unknown',
            else: '$_id',
          },
        },
        count: 1,
      },
    },
    {
      $sort: { count: -1 },
    },
    {
      $limit: 4,
    },
  ]);

  // Average processing time
  const avgProcessingTime = await Document.aggregate([
    {
      $match: {
        userId: userId,
        createdAt: { $gte: startDate },
        processingTime: { $gt: 0 },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        time: { $avg: '$processingTime' },
      },
    },
    {
      $sort: { _id: 1 },
    },
    {
      $project: {
        _id: 0,
        date: '$_id',
        time: { $divide: ['$time', 1000] }, // Convert to seconds
      },
    },
  ]);

  // Document type distribution
  const docTypeDistribution = await Document.aggregate([
    {
      $match: { userId: userId },
    },
    {
      $group: {
        _id: '$documentType',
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

  // Confidence score distribution (for bar chart)
  const confidenceDistribution = [
    { range: '0-70%', count: await Document.countDocuments({ userId, confidence: { $lt: 70 } }) },
    { range: '70-85%', count: await Document.countDocuments({ userId, confidence: { $gte: 70, $lt: 85 } }) },
    { range: '85-95%', count: await Document.countDocuments({ userId, confidence: { $gte: 85, $lt: 95 } }) },
    { range: '95-100%', count: await Document.countDocuments({ userId, confidence: { $gte: 95 } }) },
  ];

  // Average confidence score
  const avgConfidenceResult = await Document.aggregate([
    { $match: { userId: userId } },
    { $group: { _id: null, avgConfidence: { $avg: '$confidence' } } },
  ]);
  const avgConfidence = avgConfidenceResult[0]?.avgConfidence?.toFixed(1) || 0;

  // Document status distribution
  const statusDistribution = await Document.aggregate([
    { $match: { userId: userId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $project: { _id: 0, status: '$_id', count: 1 } },
  ]);

  // Map status to proper format with capitalization
  const formattedStatusDist = statusDistribution.map((s) => ({
    status: s.status.charAt(0).toUpperCase() + s.status.slice(1),
    count: s.count
  }));

  // Validation stats (approved/rejected/pending)
  const validationStats = [
    { result: 'Approved', count: await Document.countDocuments({ userId, status: 'processed' }) },
    { result: 'Rejected', count: await Document.countDocuments({ userId, status: 'rejected' }) },
    { result: 'Pending Review', count: await Document.countDocuments({ userId, status: { $in: ['pending', 'review'] } }) },
  ];

  // Success rate trend (last 7 days)
  const successTrend = await Document.aggregate([
    {
      $match: {
        userId: userId,
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        total: { $sum: 1 },
        processed: {
          $sum: { $cond: [{ $eq: ['$status', 'processed'] }, 1, 0] }
        }
      },
    },
    {
      $project: {
        _id: 0,
        date: '$_id',
        rate: {
          $multiply: [
            { $divide: ['$processed', '$total'] },
            100
          ]
        }
      },
    },
    { $sort: { date: 1 } }
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalDocs,
        pendingValidations,
        automatedRate: parseFloat(automatedRate),
        errorRate: parseFloat(errorRate),
        avgConfidence: parseFloat(avgConfidence),
      },
      docsPerDay,
      topVendors,
      errorCategories: errorCategories.length > 0 ? errorCategories : [
        { category: 'No errors yet', count: 0 },
      ],
      avgProcessingTime,
      docTypeDistribution,
      confidenceDistribution,
      statusDistribution: formattedStatusDist.length > 0 ? formattedStatusDist : [
        { status: 'Processed', count: 0 },
        { status: 'Pending', count: 0 },
        { status: 'Review', count: 0 },
        { status: 'Rejected', count: 0 },
      ],
      validationStats,
      successTrend: successTrend.length > 0 ? successTrend : [
        { date: new Date().toISOString().split('T')[0], rate: 0 }
      ],
    },
  });
});

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/analytics/dashboard
 * @access  Private
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const stats = await Promise.all([
    Document.countDocuments({ userId }),
    Document.countDocuments({ userId, status: { $in: ['pending', 'review'] } }),
    Document.aggregate([
      { $match: { userId: userId, status: 'processed' } },
      { $count: 'count' },
    ]),
    Document.aggregate([
      { $match: { userId: userId, 'validationReport.isValid': false } },
      { $count: 'count' },
    ]),
  ]);

  const totalDocs = stats[0];
  const pendingValidations = stats[1];
  const processedDocs = stats[2][0]?.count || 0;
  const docsWithErrors = stats[3][0]?.count || 0;

  const automatedRate = totalDocs > 0 ? ((processedDocs / totalDocs) * 100).toFixed(1) : 0;
  const errorRate = totalDocs > 0 ? ((docsWithErrors / totalDocs) * 100).toFixed(1) : 0;

  // Get average processing time
  const avgProcTime = await Document.aggregate([
    { $match: { userId: userId, processingTime: { $gt: 0 } } },
    { $group: { _id: null, avgTime: { $avg: '$processingTime' } } },
  ]);

  const avgProcessingTime = avgProcTime[0]?.avgTime 
    ? (avgProcTime[0].avgTime / 1000).toFixed(2) 
    : 0;

  // Get average confidence
  const avgConfidenceResult = await Document.aggregate([
    { $match: { userId: userId } },
    { $group: { _id: null, avgConfidence: { $avg: '$confidence' } } },
  ]);
  const avgConfidence = avgConfidenceResult[0]?.avgConfidence?.toFixed(1) || 0;

  res.json({
    success: true,
    data: {
      totalDocs,
      pendingValidations,
      automatedRate: parseFloat(automatedRate),
      errorRate: parseFloat(errorRate),
      avgProcessingTime: parseFloat(avgProcessingTime),
      avgConfidence: parseFloat(avgConfidence),
    },
  });
});

/**
 * @desc    Get system-wide analytics (Admin only)
 * @route   GET /api/analytics/admin
 * @access  Private/Admin
 */
export const getAdminAnalytics = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const activeUsers = await User.countDocuments({ isActive: true });
  const totalDocuments = await Document.countDocuments();
  
  const processingStats = await Document.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const avgConfidence = await Document.aggregate([
    {
      $group: {
        _id: null,
        avgConfidence: { $avg: '$confidence' },
      },
    },
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      activeUsers,
      totalDocuments,
      processingStats,
      avgConfidence: avgConfidence[0]?.avgConfidence.toFixed(2) || 0,
    },
  });
});

export default {
  getAnalytics,
  getDashboardStats,
  getAdminAnalytics,
};
