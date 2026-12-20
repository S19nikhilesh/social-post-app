const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { createPost, getFeed, toggleLike } = require('../controllers/postController');

router.get('/', getFeed);
router.post('/', protect, createPost);
router.post('/:id/like', protect, toggleLike);

module.exports = router;