const express = require('express');
const router = express.Router();
const { getStats } = require('../stats.aggregate');

// ─── GET /api/stats ───────────────────────────────────────────────────────────
// Returns dashboard summary stats via aggregation pipeline.
// Aggregation logic lives in stats.aggregate.js, NOT inline here.
router.get('/', async (req, res) => {
  try {
    const stats = await getStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
