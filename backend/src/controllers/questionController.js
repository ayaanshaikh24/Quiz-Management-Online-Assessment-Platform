const Question = require('../models/Question');
const Quiz = require('../models/Quiz');
const { recalculateQuizMarks } = require('./quizController');

// @desc    Add a question to a quiz
// @route   POST /api/quizzes/:id/questions
// @access  Admin
exports.addQuestionToQuiz = async (req, res) => {
  try {
    const quizId = req.params.id;
    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    const { questionText, type, options, correctAnswers, marks, explanation } = req.body;

    if (!questionText || !options || !correctAnswers || options.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please provide questionText, at least 2 options, and correctAnswer(s).',
      });
    }

    // Get current question count for ordering
    const count = await Question.countDocuments({ quizId });

    const question = await Question.create({
      quizId,
      questionText,
      type: type || 'mcq-single',
      options: options.map((opt) => opt.trim()),
      correctAnswers: Array.isArray(correctAnswers)
        ? correctAnswers.map((a) => a.trim())
        : [String(correctAnswers).trim()],
      marks: marks ? Number(marks) : 1,
      explanation: explanation || '',
      order: count,
    });

    await recalculateQuizMarks(quizId);

    return res.status(201).json({
      success: true,
      message: 'Question added successfully.',
      question,
    });
  } catch (error) {
    console.error('Add question error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error adding question.',
    });
  }
};

// @desc    Update a question
// @route   PUT /api/questions/:id
// @access  Admin
exports.updateQuestion = async (req, res) => {
  try {
    let question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found.',
      });
    }

    const { questionText, type, options, correctAnswers, marks, explanation, order } = req.body;

    if (options && options.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Question must have at least 2 options.',
      });
    }

    const updatedData = {
      ...(questionText && { questionText }),
      ...(type && { type }),
      ...(options && { options: options.map((o) => o.trim()) }),
      ...(correctAnswers && {
        correctAnswers: Array.isArray(correctAnswers)
          ? correctAnswers.map((a) => a.trim())
          : [String(correctAnswers).trim()],
      }),
      ...(marks !== undefined && { marks: Number(marks) }),
      ...(explanation !== undefined && { explanation }),
      ...(order !== undefined && { order: Number(order) }),
    };

    question = await Question.findByIdAndUpdate(req.params.id, updatedData, {
      new: true,
      runValidators: true,
    });

    await recalculateQuizMarks(question.quizId);

    return res.status(200).json({
      success: true,
      message: 'Question updated successfully.',
      question,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating question.',
    });
  }
};

// @desc    Delete a question
// @route   DELETE /api/questions/:id
// @access  Admin
exports.deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found.',
      });
    }

    const quizId = question.quizId;
    await Question.findByIdAndDelete(question._id);
    await recalculateQuizMarks(quizId);

    return res.status(200).json({
      success: true,
      message: 'Question deleted successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error deleting question.',
    });
  }
};

// @desc    Reorder questions in a quiz
// @route   PUT /api/quizzes/:id/questions/reorder
// @access  Admin
exports.reorderQuestions = async (req, res) => {
  try {
    const { orderedIds } = req.body; // array of question ObjectIds

    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an ordered list of question IDs.',
      });
    }

    const bulkOps = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id, quizId: req.params.id },
        update: { $set: { order: index } },
      },
    }));

    await Question.bulkWrite(bulkOps);

    return res.status(200).json({
      success: true,
      message: 'Questions reordered successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error reordering questions.',
    });
  }
};
