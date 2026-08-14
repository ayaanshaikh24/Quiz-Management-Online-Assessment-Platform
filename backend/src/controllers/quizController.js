const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Attempt = require('../models/Attempt');

// Helper to recalculate totalMarks for a quiz
const recalculateQuizMarks = async (quizId) => {
  const questions = await Question.find({ quizId });
  const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);
  await Quiz.findByIdAndUpdate(quizId, { totalMarks });
  return totalMarks;
};

// @desc    Get all quizzes (Student view: published only with filters; Admin view: all)
// @route   GET /api/quizzes
// @access  Public / Authenticated
exports.getQuizzes = async (req, res) => {
  try {
    const { category, difficulty, search, status } = req.query;
    const query = {};

    // If student or unauthenticated, force published status
    if (!req.user || req.user.role !== 'admin') {
      query.status = 'published';
    } else if (status) {
      query.status = status;
    }

    if (category && category !== 'all') {
      query.category = new RegExp(`^${category}$`, 'i');
    }

    if (difficulty && difficulty !== 'all') {
      query.difficulty = difficulty;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    const quizzes = await Quiz.find(query)
      .populate('createdBy', 'name email')
      .populate('questionCount')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: quizzes.length,
      quizzes,
    });
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching quizzes.',
    });
  }
};

// @desc    Get single quiz by ID
// @route   GET /api/quizzes/:id
// @access  Public / Authenticated
exports.getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('questionCount');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    // Students cannot view draft quizzes
    if (quiz.status === 'draft' && (!req.user || req.user.role !== 'admin')) {
      return res.status(403).json({
        success: false,
        message: 'This quiz is not currently published.',
      });
    }

    return res.status(200).json({
      success: true,
      quiz,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error fetching quiz details.',
    });
  }
};

// @desc    Create a new quiz
// @route   POST /api/quizzes
// @access  Admin
exports.createQuiz = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      difficulty,
      duration,
      passingPercentage,
      negativeMarking,
      negativeMarksPerQuestion,
      status,
      startTime,
      endTime,
    } = req.body;

    if (!title || !category || !duration) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, category, and duration.',
      });
    }

    const quiz = await Quiz.create({
      title,
      description,
      category,
      difficulty: difficulty || 'medium',
      duration: Number(duration),
      passingPercentage: passingPercentage ? Number(passingPercentage) : 40,
      negativeMarking: !!negativeMarking,
      negativeMarksPerQuestion: negativeMarking ? Number(negativeMarksPerQuestion || 0) : 0,
      status: status || 'draft',
      createdBy: req.user._id,
      startTime: startTime || null,
      endTime: endTime || null,
    });

    return res.status(201).json({
      success: true,
      message: 'Quiz created successfully.',
      quiz,
    });
  } catch (error) {
    console.error('Create quiz error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error creating quiz.',
    });
  }
};

// @desc    Update an existing quiz
// @route   PUT /api/quizzes/:id
// @access  Admin
exports.updateQuiz = async (req, res) => {
  try {
    let quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // Recalculate marks just in case
    await recalculateQuizMarks(quiz._id);

    return res.status(200).json({
      success: true,
      message: 'Quiz updated successfully.',
      quiz,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating quiz.',
    });
  }
};

// @desc    Delete a quiz (and its questions and attempts)
// @route   DELETE /api/quizzes/:id
// @access  Admin
exports.deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    await Question.deleteMany({ quizId: quiz._id });
    await Attempt.deleteMany({ quizId: quiz._id });
    await Quiz.findByIdAndDelete(quiz._id);

    return res.status(200).json({
      success: true,
      message: 'Quiz and associated questions deleted successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error deleting quiz.',
    });
  }
};

// @desc    Get all questions for a quiz (Admin: full details with answers)
// @route   GET /api/quizzes/:id/questions
// @access  Admin
exports.getQuizQuestionsAdmin = async (req, res) => {
  try {
    const questions = await Question.find({ quizId: req.params.id }).sort({
      order: 1,
      createdAt: 1,
    });

    return res.status(200).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error fetching questions.',
    });
  }
};

module.exports.recalculateQuizMarks = recalculateQuizMarks;
