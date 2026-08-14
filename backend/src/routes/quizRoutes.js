const express = require('express');
const router = express.Router();
const {
  getQuizzes,
  getQuizById,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  getQuizQuestionsAdmin,
} = require('../controllers/quizController');
const {
  addQuestionToQuiz,
  reorderQuestions,
} = require('../controllers/questionController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// Optional auth for getQuizzes/getQuizById (so admins can see draft, but unauthenticated/students see published)
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer')) {
    return authenticate(req, res, next);
  }
  next();
};

router.get('/', optionalAuth, getQuizzes);
router.get('/:id', optionalAuth, getQuizById);

// Admin only routes
router.post('/', authenticate, authorize('admin'), createQuiz);
router.put('/:id', authenticate, authorize('admin'), updateQuiz);
router.delete('/:id', authenticate, authorize('admin'), deleteQuiz);

// Questions under quiz
router.get('/:id/questions', authenticate, authorize('admin'), getQuizQuestionsAdmin);
router.post('/:id/questions', authenticate, authorize('admin'), addQuestionToQuiz);
router.put('/:id/questions/reorder', authenticate, authorize('admin'), reorderQuestions);

module.exports = router;
