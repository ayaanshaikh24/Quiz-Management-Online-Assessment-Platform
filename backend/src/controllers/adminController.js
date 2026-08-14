const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Attempt = require('../models/Attempt');
const User = require('../models/User');

// @desc    Get system-wide analytics for Admin Dashboard
// @route   GET /api/admin/analytics
// @access  Admin
exports.getAdminAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'student' });
    const totalQuizzes = await Quiz.countDocuments();
    const publishedQuizzes = await Quiz.countDocuments({ status: 'published' });
    const totalQuestions = await Question.countDocuments();
    const totalAttempts = await Attempt.countDocuments({
      status: { $in: ['completed', 'auto-submitted'] },
    });

    // Average score and pass rate calculation
    const attempts = await Attempt.find({
      status: { $in: ['completed', 'auto-submitted'] },
    }).populate('quizId', 'title category');

    let totalScoreSum = 0;
    let totalMaxMarksSum = 0;
    let totalPassed = 0;

    attempts.forEach((a) => {
      totalScoreSum += a.score || 0;
      totalMaxMarksSum += a.totalMarks || 0;
      if (a.passed) totalPassed++;
    });

    const averagePercentage =
      totalMaxMarksSum > 0 ? ((totalScoreSum / totalMaxMarksSum) * 100).toFixed(1) : 0;
    const overallPassRate =
      totalAttempts > 0 ? ((totalPassed / totalAttempts) * 100).toFixed(1) : 0;

    // Quiz-wise performance aggregation
    const quizPerformance = await Attempt.aggregate([
      { $match: { status: { $in: ['completed', 'auto-submitted'] } } },
      {
        $group: {
          _id: '$quizId',
          totalAttempts: { $sum: 1 },
          avgScore: { $avg: '$score' },
          avgPercentage: { $avg: '$percentage' },
          passedCount: {
            $sum: { $cond: [{ $eq: ['$passed', true] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'quizzes',
          localField: '_id',
          foreignField: '_id',
          as: 'quiz',
        },
      },
      { $unwind: '$quiz' },
      {
        $project: {
          quizId: '$_id',
          title: '$quiz.title',
          category: '$quiz.category',
          difficulty: '$quiz.difficulty',
          totalAttempts: 1,
          avgScore: { $round: ['$avgScore', 1] },
          avgPercentage: { $round: ['$avgPercentage', 1] },
          passRate: {
            $round: [
              {
                $multiply: [
                  { $divide: ['$passedCount', { $max: ['$totalAttempts', 1] }] },
                  100,
                ],
              },
              1,
            ],
          },
        },
      },
      { $sort: { totalAttempts: -1 } },
      { $limit: 10 },
    ]);

    // Category distribution
    const categoryDistribution = await Quiz.aggregate([
      {
        $group: {
          _id: '$category',
          quizCount: { $sum: 1 },
        },
      },
      { $project: { category: '$_id', quizCount: 1, _id: 0 } },
    ]);

    // Recent attempts
    const recentAttempts = await Attempt.find({
      status: { $in: ['completed', 'auto-submitted'] },
    })
      .populate('userId', 'name email')
      .populate('quizId', 'title category')
      .sort({ createdAt: -1 })
      .limit(6);

    return res.status(200).json({
      success: true,
      stats: {
        totalStudents: totalUsers,
        totalQuizzes,
        publishedQuizzes,
        totalQuestions,
        totalAttempts,
        averagePercentage: Number(averagePercentage),
        overallPassRate: Number(overallPassRate),
      },
      quizPerformance,
      categoryDistribution,
      recentAttempts,
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error generating analytics.',
    });
  }
};

// @desc    Get all student attempts with filters
// @route   GET /api/admin/attempts
// @access  Admin
exports.getAllAttemptsAdmin = async (req, res) => {
  try {
    const { quizId, studentId, status, search } = req.query;
    const filter = {};

    if (quizId && quizId !== 'all') {
      filter.quizId = quizId;
    }

    if (studentId && studentId !== 'all') {
      filter.userId = studentId;
    }

    if (status && status !== 'all') {
      filter.status = status;
    }

    const attempts = await Attempt.find(filter)
      .populate('userId', 'name email')
      .populate('quizId', 'title category duration totalMarks')
      .sort({ createdAt: -1 });

    // In-memory text search on populated fields if provided
    let results = attempts;
    if (search) {
      const q = search.toLowerCase();
      results = attempts.filter((item) => {
        const studentName = item.userId?.name?.toLowerCase() || '';
        const studentEmail = item.userId?.email?.toLowerCase() || '';
        const quizTitle = item.quizId?.title?.toLowerCase() || '';
        return (
          studentName.includes(q) ||
          studentEmail.includes(q) ||
          quizTitle.includes(q)
        );
      });
    }

    return res.status(200).json({
      success: true,
      count: results.length,
      attempts: results,
    });
  } catch (error) {
    console.error('Get all attempts error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving attempts.',
    });
  }
};
