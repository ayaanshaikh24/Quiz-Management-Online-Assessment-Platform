const express = require('express');
const router = express.Router();
const { updateQuestion, deleteQuestion } = require('../controllers/questionController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.put('/:id', authenticate, authorize('admin'), updateQuestion);
router.delete('/:id', authenticate, authorize('admin'), deleteQuestion);

module.exports = router;
