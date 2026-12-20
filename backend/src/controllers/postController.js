const Post = require('../models/Post');

const createPost = async (req, res) => {
  try {
    const { text, imageUrl } = req.body;

    if ((!text || !text.trim()) && (!imageUrl || !imageUrl.trim())) {
      return res.status(400).json({ message: 'Either text or image is required' });
    }

    const post = await Post.create({
      user: req.user.id,
      username: req.user.username,
      text: text ? text.trim() : '',
      imageUrl: imageUrl ? imageUrl.trim() : '',
    });

    return res.status(201).json(post);
  } catch (err) {
    console.error('Create post error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createPost };