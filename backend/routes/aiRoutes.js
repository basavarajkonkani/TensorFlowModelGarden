const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// POST /api/ai/chat - Send message to AI assistant
router.post('/chat', aiController.chat);

module.exports = router;
