import { Response } from 'express';
import mongoose from 'mongoose';
import Email from '../models/Email';

// Check if DB is connected
const checkDBConnection = (res: Response) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      error: 'Database is not connected. Please check your MONGODB_URI in Secrets.'
    });
    return false;
  }
  return true;
};

// @desc    Get email analytics
// @route   GET /api/analytics
// @access  Private
export const getAnalytics = async (req: any, res: Response) => {
  if (!checkDBConnection(res)) return;

  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'User not found' });
    }

    const userId = req.user._id;
    const userObjectId = new mongoose.Types.ObjectId(userId.toString());

    // Get total counts
    const totalEmails = await Email.countDocuments({ userId });
    const sentEmails = await Email.countDocuments({ userId, status: 'sent' });
    const failedEmails = await Email.countDocuments({ userId, status: 'failed' });
    const pendingEmails = await Email.countDocuments({ userId, status: 'pending' });

    // Calculate rates
    const successRate = totalEmails > 0 ? (sentEmails / totalEmails) * 100 : 0;
    const failureRate = totalEmails > 0 ? (failedEmails / totalEmails) * 100 : 0;

    // Get recent activity (last 10 emails)
    const recentActivity = await Email.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10);

    // Get daily stats for the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyStats = await Email.aggregate([
      {
        $match: {
          userId: userObjectId,
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
          sent: { $sum: { $cond: [{ $eq: ["$status", "sent"] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ["$status", "failed"] }, 1, 0] } }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        summary: {
          total: totalEmails,
          sent: sentEmails,
          failed: failedEmails,
          pending: pendingEmails,
          successRate: successRate.toFixed(2),
          failureRate: failureRate.toFixed(2)
        },
        recentActivity,
        dailyStats
      }
    });
  } catch (err: any) {
    console.error('Analytics Error:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Internal Server Error'
    });
  }
};
