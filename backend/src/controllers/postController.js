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

const getFeed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      Post.countDocuments(),
    ]);

    return res.status(200).json({
      posts,
      page,
      totalPages: Math.ceil(total / limit),
      total,
    });
  } catch (err) {
    console.error('Get feed error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const alreadyLiked = post.likes.some(
      (like) => like.user.toString() === req.user.id
    );

    if (alreadyLiked) {
      // Unlike — remove
      post.likes = post.likes.filter(
        (like) => like.user.toString() !== req.user.id
      );
    } else {
      // Like — add
      post.likes.push({
        user: req.user.id,
        username: req.user.username,
      });
    }

    await post.save();
    return res.status(200).json(post);
  } catch (err) {
    console.error('Toggle like error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const addComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.comments.push({
      user: req.user.id,
      username: req.user.username,
      text: text.trim(),
    });

    await post.save();
    return res.status(201).json(post);
  } catch (err) {
    console.error('Add comment error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createPost, getFeed, toggleLike, addComment };