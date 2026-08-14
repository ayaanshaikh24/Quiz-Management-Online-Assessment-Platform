const User = require('../models/User');
const Attempt = require('../models/Attempt');

// @desc    Get all users (Students) with attempt stats
// @route   GET /api/users
// @access  Admin
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'student' }).sort({ createdAt: -1 });

    // Aggregate attempts count per user
    const attemptCounts = await Attempt.aggregate([
      { $group: { _id: '$userId', count: { $sum: 1 } } },
    ]);

    const countMap = new Map();
    attemptCounts.forEach((c) => countMap.set(c._id.toString(), c.count));

    const usersWithStats = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      createdAt: u.createdAt,
      totalAttempts: countMap.get(u._id.toString()) || 0,
    }));

    return res.status(200).json({
      success: true,
      count: usersWithStats.length,
      users: usersWithStats,
    });
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving users.',
    });
  }
};

// @desc    Toggle student account activation status
// @route   PATCH /api/users/:id/deactivate
// @access  Admin
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot deactivate an admin account.',
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User account has been ${user.isActive ? 'activated' : 'deactivated'}.`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error updating user status.',
    });
  }
};
