const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { createPost, getFeed } = require('../controllers/postController');

router.get('/', getFeed);
router.post('/', protect, createPost);

module.exports = router;