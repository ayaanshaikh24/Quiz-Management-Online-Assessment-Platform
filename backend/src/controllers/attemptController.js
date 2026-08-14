const Attempt = require('../models/Attempt');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');

// Helper to sanitize questions for taking quiz (strip answers and explanations)
const sanitizeQuestions = (questions) => {
  return questions.map((q) => ({
    _id: q._id,
    questionText: q.questionText,
    type: q.type,
    options: q.options,
    marks: q.marks,
    order: q.order,
  }));
};

// @desc    Start a quiz attempt (Student)
// @route   POST /api/attempts/start
// @access  Student / Authenticated
exports.startAttempt = async (req, res) => {
  try {
    const { quizId } = req.body;

    if (!quizId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid quizId.',
      });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found.',
      });
    }

    if (quiz.status !== 'published' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'This quiz is not currently available for attempts.',
      });
    }

    // Check for existing in-progress attempt
    let activeAttempt = await Attempt.findOne({
      userId: req.user._id,
      quizId: quiz._id,
      status: 'in-progress',
    });

    const now = new Date();

    // If an active attempt exists and has not expired (with 15s grace), resume it
    if (activeAttempt) {
      if (new Date(activeAttempt.expiresAt).getTime() + 15000 > now.getTime()) {
        const questions = await Question.find({ quizId: quiz._id }).sort({ order: 1, createdAt: 1 });
        return res.status(200).json({
          success: true,
          message: 'Resuming active quiz attempt.',
          attempt: activeAttempt,
          quiz: {
            _id: quiz._id,
            title: quiz.title,
            description: quiz.description,
            category: quiz.category,
            difficulty: quiz.difficulty,
            duration: quiz.duration,
            totalMarks: quiz.totalMarks,
            negativeMarking: quiz.negativeMarking,
            negativeMarksPerQuestion: quiz.negativeMarksPerQuestion,
            passingPercentage: quiz.passingPercentage,
          },
          questions: sanitizeQuestions(questions),
          resumed: true,
        });
      } else {
        // Auto-close expired attempt
        activeAttempt.status = 'auto-submitted';
        activeAttempt.submittedAt = activeAttempt.expiresAt;
        await activeAttempt.save();
      }
    }

    // Fetch questions
    const questions = await Question.find({ quizId: quiz._id }).sort({ order: 1, createdAt: 1 });

    if (questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'This quiz does not have any questions yet.',
      });
    }

    const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);
    const durationMs = quiz.duration * 60 * 1000;
    const expiresAt = new Date(now.getTime() + durationMs);

    const newAttempt = await Attempt.create({
      userId: req.user._id,
      quizId: quiz._id,
      startedAt: now,
      expiresAt: expiresAt,
      totalMarks: totalMarks,
      status: 'in-progress',
      answers: [],
    });

    return res.status(201).json({
      success: true,
      message: 'Quiz attempt started successfully.',
      attempt: newAttempt,
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        description: quiz.description,
        category: quiz.category,
        difficulty: quiz.difficulty,
        duration: quiz.duration,
        totalMarks: totalMarks,
        negativeMarking: quiz.negativeMarking,
        negativeMarksPerQuestion: quiz.negativeMarksPerQuestion,
        passingPercentage: quiz.passingPercentage,
      },
      questions: sanitizeQuestions(questions),
      resumed: false,
    });
  } catch (error) {
    console.error('Start attempt error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error starting attempt.',
    });
  }
};

// @desc    Submit answers & grade attempt (Student)
// @route   POST /api/attempts/:id/submit
// @access  Student / Authenticated
exports.submitAttempt = async (req, res) => {
  try {
    const attemptId = req.params.id;
    const { answers, autoSubmitted } = req.body; // answers is Array: [{ questionId, selectedAnswers }]

    const attempt = await Attempt.findById(attemptId);
    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Attempt not found.',
      });
    }

    // Ensure ownership
    if (attempt.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to submit this attempt.',
      });
    }

    // Prevent re-submission
    if (attempt.status !== 'in-progress') {
      return res.status(400).json({
        success: false,
        message: 'This attempt has already been submitted.',
        attempt,
      });
    }

    const quiz = await Quiz.findById(attempt.quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz associated with attempt was not found.',
      });
    }

    const questions = await Question.find({ quizId: attempt.quizId });
    const questionMap = new Map();
    questions.forEach((q) => questionMap.set(q._id.toString(), q));

    const submittedAt = new Date();
    const submissionTimeMs = submittedAt.getTime();
    const expiryTimeMs = new Date(attempt.expiresAt).getTime();

    // Check if auto-submitted due to timer expiration (with 15s grace period)
    const isOverdue = submissionTimeMs > expiryTimeMs + 15000;
    const finalStatus = autoSubmitted || isOverdue ? 'auto-submitted' : 'completed';

    const gradedAnswers = [];
    let calculatedScore = 0;
    let totalMarks = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;

    const submittedAnswerMap = new Map();
    if (Array.isArray(answers)) {
      answers.forEach((ans) => {
        if (ans && ans.questionId) {
          const selected = Array.isArray(ans.selectedAnswers)
            ? ans.selectedAnswers
            : ans.selectedAnswer
            ? [ans.selectedAnswer]
            : [];
          submittedAnswerMap.set(ans.questionId.toString(), selected);
        }
      });
    }

    // Grade every question
    for (const question of questions) {
      const qId = question._id.toString();
      totalMarks += question.marks || 1;

      const selected = submittedAnswerMap.get(qId) || [];
      const correct = question.correctAnswers || [];

      if (selected.length === 0) {
        unattemptedCount++;
        gradedAnswers.push({
          questionId: question._id,
          selectedAnswers: [],
          isCorrect: false,
          marksAwarded: 0,
        });
      } else {
        // Compare arrays
        const sortedSelected = [...selected].map((s) => String(s).trim().toLowerCase()).sort();
        const sortedCorrect = [...correct].map((c) => String(c).trim().toLowerCase()).sort();

        const isMatch =
          sortedSelected.length === sortedCorrect.length &&
          sortedSelected.every((val, idx) => val === sortedCorrect[idx]);

        if (isMatch) {
          correctCount++;
          const marks = question.marks || 1;
          calculatedScore += marks;
          gradedAnswers.push({
            questionId: question._id,
            selectedAnswers: selected,
            isCorrect: true,
            marksAwarded: marks,
          });
        } else {
          incorrectCount++;
          let penalty = 0;
          if (quiz.negativeMarking && quiz.negativeMarksPerQuestion > 0) {
            penalty = quiz.negativeMarksPerQuestion;
            calculatedScore -= penalty;
          }
          gradedAnswers.push({
            questionId: question._id,
            selectedAnswers: selected,
            isCorrect: false,
            marksAwarded: -penalty,
          });
        }
      }
    }

    // Floor score to 0 if negative
    const finalScore = Math.max(0, calculatedScore);
    const percentage = totalMarks > 0 ? Number(((finalScore / totalMarks) * 100).toFixed(1)) : 0;
    const passed = percentage >= (quiz.passingPercentage || 40);

    const startedTimeMs = new Date(attempt.startedAt).getTime();
    const timeTakenSeconds = Math.max(1, Math.min(quiz.duration * 60, Math.round((submissionTimeMs - startedTimeMs) / 1000)));

    attempt.answers = gradedAnswers;
    attempt.score = finalScore;
    attempt.totalMarks = totalMarks;
    attempt.percentage = percentage;
    attempt.correctCount = correctCount;
    attempt.incorrectCount = incorrectCount;
    attempt.unattemptedCount = unattemptedCount;
    attempt.passed = passed;
    attempt.timeTaken = timeTakenSeconds;
    attempt.submittedAt = submittedAt;
    attempt.status = finalStatus;

    await attempt.save();

    return res.status(200).json({
      success: true,
      message: 'Quiz submitted and graded successfully.',
      attempt: {
        _id: attempt._id,
        quizId: attempt.quizId,
        score: attempt.score,
        totalMarks: attempt.totalMarks,
        percentage: attempt.percentage,
        timeTaken: attempt.timeTaken,
        correctCount: attempt.correctCount,
        incorrectCount: attempt.incorrectCount,
        unattemptedCount: attempt.unattemptedCount,
        passed: attempt.passed,
        status: attempt.status,
        submittedAt: attempt.submittedAt,
      },
    });
  } catch (error) {
    console.error('Submit attempt error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error submitting attempt.',
    });
  }
};

// @desc    Get result & full review for an attempt
// @route   GET /api/attempts/:id/result
// @access  Authenticated (Student owner or Admin)
exports.getAttemptResult = async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id)
      .populate('quizId', 'title description category difficulty duration passingPercentage negativeMarking negativeMarksPerQuestion')
      .populate('userId', 'name email');

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Attempt not found.',
      });
    }

    if (attempt.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this result.',
      });
    }

    // Fetch questions with full explanations and correct answers for review
    const questions = await Question.find({ quizId: attempt.quizId._id }).sort({ order: 1, createdAt: 1 });

    const answerMap = new Map();
    attempt.answers.forEach((ans) => {
      answerMap.set(ans.questionId.toString(), ans);
    });

    const detailedReview = questions.map((q) => {
      const studentAns = answerMap.get(q._id.toString());
      return {
        questionId: q._id,
        questionText: q.questionText,
        type: q.type,
        options: q.options,
        correctAnswers: q.correctAnswers,
        explanation: q.explanation,
        marks: q.marks,
        selectedAnswers: studentAns ? studentAns.selectedAnswers : [],
        isCorrect: studentAns ? studentAns.isCorrect : false,
        marksAwarded: studentAns ? studentAns.marksAwarded : 0,
      };
    });

    return res.status(200).json({
      success: true,
      result: {
        attemptId: attempt._id,
        quiz: attempt.quizId,
        user: attempt.userId,
        score: attempt.score,
        totalMarks: attempt.totalMarks,
        percentage: attempt.percentage,
        timeTaken: attempt.timeTaken,
        correctCount: attempt.correctCount,
        incorrectCount: attempt.incorrectCount,
        unattemptedCount: attempt.unattemptedCount,
        passed: attempt.passed,
        status: attempt.status,
        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt,
        review: detailedReview,
      },
    });
  } catch (error) {
    console.error('Get result error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving attempt result.',
    });
  }
};

// @desc    Get current student's attempt history
// @route   GET /api/attempts/history
// @access  Student / Authenticated
exports.getStudentHistory = async (req, res) => {
  try {
    const attempts = await Attempt.find({
      userId: req.user._id,
      status: { $in: ['completed', 'auto-submitted'] },
    })
      .populate('quizId', 'title category difficulty totalMarks duration')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: attempts.length,
      attempts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving attempt history.',
    });
  }
};
