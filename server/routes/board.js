const express = require('express');
const router = express.Router();
const BoardItem = require('../models/BoardItem');
const authGuard = require('../middleware/authGuard');

router.use(authGuard);

// @route   GET /api/board
// @desc    Get user board items
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const items = await BoardItem.find({ user_id: req.user.id });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/board
// @desc    Create a board item
// @access  Private
router.post('/', async (req, res, next) => {
  const { type, content, url, emoji, x, y, width, rotation } = req.body;
  if (!type) {
    return res.status(400).json({ message: 'Type is required' });
  }

  try {
    const newItem = new BoardItem({
      user_id: req.user.id,
      type,
      content,
      url,
      emoji,
      x: x !== undefined ? x : 100,
      y: y !== undefined ? y : 100,
      width: width || 150,
      rotation: rotation || 0
    });

    const item = await newItem.save();
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/board/:id
// @desc    Update board item attributes
// @access  Private
router.put('/:id', async (req, res, next) => {
  const { x, y, width, rotation, content, url, emoji } = req.body;

  try {
    let item = await BoardItem.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!item) {
      return res.status(404).json({ message: 'Board item not found' });
    }

    if (x !== undefined) item.x = x;
    if (y !== undefined) item.y = y;
    if (width !== undefined) item.width = width;
    if (rotation !== undefined) item.rotation = rotation;
    if (content !== undefined) item.content = content;
    if (url !== undefined) item.url = url;
    if (emoji !== undefined) item.emoji = emoji;

    await item.save();
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// @route   DELETE /api/board/:id
// @desc    Delete a board item
// @access  Private
router.delete('/:id', async (req, res, next) => {
  try {
    const item = await BoardItem.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
    if (!item) {
      return res.status(404).json({ message: 'Board item not found or unauthorized' });
    }
    res.json({ message: 'Board item deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
