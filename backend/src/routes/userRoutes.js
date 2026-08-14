const express = require('express');
const router = express.Router();
const { getUsers, toggleUserStatus } = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.use(authenticate);
router.use(authorize('admin'));

router.get('/', getUsers);
router.patch('/:id/deactivate', toggleUserStatus);

module.exports = router;
