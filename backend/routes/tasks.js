const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const Volunteer = require('../models/Volunteer');

// ─── GET /api/tasks ──────────────────────────────────────────────────────────
// Returns all tasks, populated with volunteer info.
// Supports optional ?priority=critical|high|medium query param.
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.priority && ['critical', 'high', 'medium'].includes(req.query.priority)) {
      filter.priority = req.query.priority;
    }

    const tasks = await Task.find(filter)
      .populate('assignedVolunteers', 'name skills availability')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/tasks ─────────────────────────────────────────────────────────
// Create a new task with validation.
router.post(
  '/',
  [
    body('title')
      .trim()
      .notEmpty().withMessage('Title is required')
      .isLength({ min: 5 }).withMessage('Title must be at least 5 characters'),
    body('description')
      .trim()
      .notEmpty().withMessage('Description is required')
      .isLength({ max: 200 }).withMessage('Description cannot exceed 200 characters'),
    body('priority')
      .isIn(['critical', 'high', 'medium']).withMessage('Priority must be critical, high, or medium'),
    body('minVolunteers')
      .optional()
      .isInt({ min: 1 }).withMessage('Minimum volunteers must be at least 1'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    try {
      const { title, description, priority, minVolunteers, requiredSkills } = req.body;
      const task = new Task({
        title,
        description,
        priority,
        minVolunteers: minVolunteers || 1,
        requiredSkills: requiredSkills || [],
      });
      await task.save();
      res.status(201).json(task);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ─── PATCH /api/tasks/:id/status ─────────────────────────────────────────────
// Advance status one step only: pending → active → completed.
// Rejects any other transition with 400.
router.patch('/:id/status', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const transitions = {
      pending: 'active',
      active: 'completed',
      completed: null,
    };

    const nextStatus = transitions[task.status];
    if (!nextStatus) {
      return res.status(400).json({
        error: `Invalid transition: task is already '${task.status}' and cannot advance further`,
      });
    }

    task.status = nextStatus;
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── DELETE /api/tasks/:id ────────────────────────────────────────────────────
// Delete a task. Returns 404 if not found.
// Also removes the task reference from any assigned volunteers.
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Remove task reference from assigned volunteers
    if (task.assignedVolunteers.length > 0) {
      await Volunteer.updateMany(
        { _id: { $in: task.assignedVolunteers } },
        {
          $pull: { assignedTasks: task._id },
        }
      );

      // For volunteers that no longer have any assigned tasks, reset availability
      for (const volId of task.assignedVolunteers) {
        const vol = await Volunteer.findById(volId);
        if (vol && vol.assignedTasks.length === 0) {
          vol.availability = 'available';
          await vol.save();
        }
      }
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted successfully', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/tasks/:id/assign ───────────────────────────────────────────────
// Assign an available volunteer to a task.
// Validates: volunteer exists, is available, not already assigned.
router.post(
  '/:id/assign',
  [
    body('volunteerId').notEmpty().withMessage('volunteerId is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { volunteerId } = req.body;

    try {
      const task = await Task.findById(req.params.id);
      if (!task) return res.status(404).json({ error: 'Task not found' });

      const volunteer = await Volunteer.findById(volunteerId);
      if (!volunteer) return res.status(404).json({ error: 'Volunteer not found' });

      if (volunteer.availability !== 'available') {
        return res.status(400).json({ error: 'Volunteer is not available (currently on_task)' });
      }

      const alreadyAssigned = task.assignedVolunteers.some(
        (id) => id.toString() === volunteerId
      );
      if (alreadyAssigned) {
        return res.status(400).json({ error: 'Volunteer is already assigned to this task' });
      }

      // Update task
      task.assignedVolunteers.push(volunteerId);
      await task.save();

      // Update volunteer
      volunteer.assignedTasks.push(task._id);
      volunteer.availability = 'on_task';
      await volunteer.save();

      // Return task with populated volunteers
      const populated = await Task.findById(task._id).populate(
        'assignedVolunteers',
        'name skills availability'
      );

      res.json(populated);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = router;
