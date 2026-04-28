const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Volunteer = require('../models/Volunteer');

// ─── GET /api/volunteers ──────────────────────────────────────────────────────
// Returns all volunteers.
router.get('/', async (req, res) => {
  try {
    const volunteers = await Volunteer.find().sort({ name: 1 });
    res.json(volunteers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/volunteers ─────────────────────────────────────────────────────
// Register a new volunteer.
// Returns 409 if email already exists.
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please provide a valid email address')
      .normalizeEmail(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { name, email, skills } = req.body;

    try {
      // Check for duplicate email
      const existing = await Volunteer.findOne({ email: email.toLowerCase().trim() });
      if (existing) {
        return res.status(409).json({ error: 'Email already registered' });
      }

      const volunteer = new Volunteer({
        name,
        email,
        skills: skills || [],
        availability: 'available',
        assignedTasks: [],
      });

      await volunteer.save();
      res.status(201).json(volunteer);
    } catch (err) {
      // Catch mongoose duplicate key error as fallback
      if (err.code === 11000) {
        return res.status(409).json({ error: 'Email already registered' });
      }
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = router;
