const express = require('express');
const router = express.Router();
const Letter = require('../models/Letter');
const authGuard = require('../middleware/authGuard');

router.use(authGuard);

// @route   GET /api/letters
// @desc    Get user's letters (masks content if not yet revealed)
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const letters = await Letter.find({ user_id: req.user.id }).sort({ created_at: -1 });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const formattedLetters = letters.map(letter => {
      const isReady = new Date(letter.revealDate) <= today;
      const reveal = letter.is_revealed || isReady;

      return {
        id: letter.id,
        revealDate: letter.revealDate,
        is_revealed: letter.is_revealed,
        created_at: letter.created_at,
        content: reveal ? letter.content : null,
        isReadyToOpen: isReady
      };
    });

    res.json(formattedLetters);
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/letters
// @desc    Create/Seal a new letter
// @access  Private
router.post('/', async (req, res, next) => {
  const { content, revealDate } = req.body;
  if (!content || !revealDate) {
    return res.status(400).json({ message: 'Content and reveal date are required' });
  }

  try {
    const newLetter = new Letter({
      user_id: req.user.id,
      content,
      revealDate: new Date(revealDate),
      is_revealed: false
    });

    const letter = await newLetter.save();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isReady = new Date(letter.revealDate) <= today;

    res.status(201).json({
      id: letter.id,
      revealDate: letter.revealDate,
      is_revealed: letter.is_revealed,
      created_at: letter.created_at,
      content: isReady ? letter.content : null,
      isReadyToOpen: isReady
    });
  } catch (err) {
    next(err);
  }
});

// @route   PUT /api/letters/:id/reveal
// @desc    Reveal/Break seal of a letter
// @access  Private
router.put('/:id/reveal', async (req, res, next) => {
  try {
    const letter = await Letter.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!letter) {
      return res.status(404).json({ message: 'Letter not found' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isReady = new Date(letter.revealDate) <= today;

    if (!isReady) {
      return res.status(400).json({ message: 'Letter reveal date has not arrived yet' });
    }

    letter.is_revealed = true;
    await letter.save();

    res.json({
      id: letter.id,
      revealDate: letter.revealDate,
      is_revealed: letter.is_revealed,
      created_at: letter.created_at,
      content: letter.content,
      isReadyToOpen: true
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
