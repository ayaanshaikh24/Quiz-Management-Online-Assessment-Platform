const express = require('express');
const router = express.Router();
const { getQuizLeaderboard, getGlobalLeaderboard } = require('../controllers/leaderboardController');

router.get('/', getGlobalLeaderboard);
router.get('/:quizId', getQuizLeaderboard);

module.exports = router;
