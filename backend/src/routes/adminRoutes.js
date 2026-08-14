const express = require('express');
const router = express.Router();
const { getAdminAnalytics, getAllAttemptsAdmin } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.use(authenticate);
router.use(authorize('admin'));

router.get('/analytics', getAdminAnalytics);
router.get('/attempts', getAllAttemptsAdmin);

module.exports = router;
