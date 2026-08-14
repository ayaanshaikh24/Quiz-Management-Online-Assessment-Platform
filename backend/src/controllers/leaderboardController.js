const Attempt = require('../models/Attempt');
const Quiz = require('../models/Quiz');

// @desc    Get leaderboard for a specific quiz
// @route   GET /api/leaderboard/:quizId
// @access  Public / Authenticated
exports.getQuizLeaderboard = async (req, res) => {
  try {
    const { quizId } = req.params;

    const quiz = await Quiz.findById(quizId).select('title category difficulty totalMarks duration');
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    // Get all completed attempts for this quiz
    const attempts = await Attempt.find({
      quizId,
      status: { $in: ['completed', 'auto-submitted'] },
    })
      .populate('userId', 'name email')
      .sort({ score: -1, timeTaken: 1, submittedAt: 1 });

    // Deduplicate to keep best attempt per user
    const userBestMap = new Map();
    attempts.forEach((att) => {
      if (!att.userId) return;
      const uId = att.userId._id.toString();
      if (!userBestMap.has(uId)) {
        userBestMap.set(uId, att);
      } else {
        const existing = userBestMap.get(uId);
        if (
          att.score > existing.score ||
          (att.score === existing.score && att.timeTaken < existing.timeTaken)
        ) {
          userBestMap.set(uId, att);
        }
      }
    });

    const rankedList = Array.from(userBestMap.values())
      .sort((a, b) => b.score - a.score || a.timeTaken - b.timeTaken)
      .map((item, index) => ({
        rank: index + 1,
        attemptId: item._id,
        user: {
          id: item.userId._id,
          name: item.userId.name,
          email: item.userId.email,
        },
        score: item.score,
        totalMarks: item.totalMarks,
        percentage: item.percentage,
        timeTaken: item.timeTaken,
        passed: item.passed,
        submittedAt: item.submittedAt,
      }));

    return res.status(200).json({
      success: true,
      quiz,
      leaderboard: rankedList,
    });
  } catch (error) {
    console.error('Quiz leaderboard error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching quiz leaderboard.',
    });
  }
};

// @desc    Get global leaderboard across all quizzes
// @route   GET /api/leaderboard
// @access  Public / Authenticated
exports.getGlobalLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Attempt.aggregate([
      { $match: { status: { $in: ['completed', 'auto-submitted'] } } },
      {
        $group: {
          _id: '$userId',
          totalScore: { $sum: '$score' },
          totalMaxPossibleMarks: { $sum: '$totalMarks' },
          totalQuizzesAttempted: { $sum: 1 },
          avgPercentage: { $avg: '$percentage' },
          passedCount: {
            $sum: { $cond: [{ $eq: ['$passed', true] }, 1, 0] },
          },
          totalTimeTaken: { $sum: '$timeTaken' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      { $match: { 'user.role': 'student', 'user.isActive': true } },
      {
        $project: {
          userId: '$_id',
          name: '$user.name',
          email: '$user.email',
          totalScore: 1,
          totalQuizzesAttempted: 1,
          avgPercentage: { $round: ['$avgPercentage', 1] },
          passedCount: 1,
          totalTimeTaken: 1,
        },
      },
      { $sort: { totalScore: -1, avgPercentage: -1, totalQuizzesAttempted: -1 } },
      { $limit: 50 },
    ]);

    const rankedLeaderboard = leaderboard.map((item, index) => ({
      rank: index + 1,
      ...item,
    }));

    return res.status(200).json({
      success: true,
      leaderboard: rankedLeaderboard,
    });
  } catch (error) {
    console.error('Global leaderboard error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching global leaderboard.',
    });
  }
};
