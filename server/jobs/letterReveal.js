const cron = require('node-cron');
const Letter = require('../models/Letter');

const startLetterRevealJob = () => {
  // Run every hour to check for letters to reveal
  cron.schedule('0 * * * *', async () => {
    console.log('Running Letter Reveal background job...');
    try {
      const today = new Date();
      const result = await Letter.updateMany(
        {
          revealDate: { $lte: today },
          is_revealed: false
        },
        {
          $set: { is_revealed: true }
        }
      );
      if (result.modifiedCount > 0) {
        console.log(`Letter Reveal job: revealed ${result.modifiedCount} letters.`);
      }
    } catch (error) {
      console.error('Letter Reveal job failed:', error);
    }
  });
};

module.exports = startLetterRevealJob;
