const express = require('express');
const router = express.Router();
const {
  startAttempt,
  submitAttempt,
  getAttemptResult,
  getStudentHistory,
} = require('../controllers/attemptController');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/start', authenticate, startAttempt);
router.post('/:id/submit', authenticate, submitAttempt);
router.get('/history', authenticate, getStudentHistory);
router.get('/:id/result', authenticate, getAttemptResult);

module.exports = router;
