require('dotenv').config();
const mongoose = require('mongoose');
const Task = require('./models/Task');
const Volunteer = require('./models/Volunteer');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/resqlink';

async function seed() {
  try {
    // 1. Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // 2. Delete ALL existing data from both collections
    await Task.deleteMany({});
    await Volunteer.deleteMany({});
    console.log('Cleared existing data');

    // 3. Insert 3 volunteers
    const [ahmadK, saraM, bilalR] = await Volunteer.insertMany([
      {
        name: 'Ahmad K',
        email: 'ahmad.k@resqlink.org',
        skills: ['First Aid', 'Logistics'],
        availability: 'available',
        assignedTasks: [],
      },
      {
        name: 'Sara M',
        email: 'sara.m@resqlink.org',
        skills: ['Medical', 'First Aid'],
        availability: 'available',
        assignedTasks: [],
      },
      {
        name: 'Bilal R',
        email: 'bilal.r@resqlink.org',
        skills: ['Engineering', 'Search & Rescue'],
        availability: 'available',
        assignedTasks: [],
      },
    ]);

    // 4. Insert 3 tasks
    const [medicalTask, shelterTask, waterTask] = await Task.insertMany([
      {
        title: 'Medical Supply Distribution',
        description: 'Distribute emergency medical supplies to 3 field clinics in the affected zone. Coordinate with local health authority.',
        priority: 'critical',
        status: 'active',
        minVolunteers: 2,
        requiredSkills: ['Medical', 'Logistics'],
        assignedVolunteers: [ahmadK._id],
        createdAt: new Date(),
      },
      {
        title: 'Shelter Infrastructure Setup',
        description: 'Erect temporary shelters for displaced families. Required: tents, poles, and ground tarps for 200+ people.',
        priority: 'high',
        status: 'active',
        minVolunteers: 3,
        requiredSkills: ['Engineering', 'Logistics'],
        assignedVolunteers: [ahmadK._id, saraM._id, bilalR._id],
        createdAt: new Date(),
      },
      {
        title: 'Water Purification Station',
        description: 'Install portable water purification units near the camp perimeter and test water quality every 6 hours.',
        priority: 'critical',
        status: 'pending',
        minVolunteers: 2,
        requiredSkills: ['Engineering', 'First Aid'],
        assignedVolunteers: [],
        createdAt: new Date(),
      },
    ]);

    // 5. For "Shelter Infrastructure":
    //    - Update all 3 volunteers' assignedTasks
    //    - Set Sara M availability → "on_task"
    await Volunteer.findByIdAndUpdate(ahmadK._id, {
      $push: { assignedTasks: shelterTask._id },
    });

    await Volunteer.findByIdAndUpdate(saraM._id, {
      $push: { assignedTasks: shelterTask._id },
      $set: { availability: 'on_task' },
    });

    await Volunteer.findByIdAndUpdate(bilalR._id, {
      $push: { assignedTasks: shelterTask._id },
      $set: { availability: 'on_task' },
    });

    // Ahmad is also assigned to Medical Supply, update his task list
    await Volunteer.findByIdAndUpdate(ahmadK._id, {
      $push: { assignedTasks: medicalTask._id },
      $set: { availability: 'on_task' },
    });

    // 6. Log success
    console.log('Seeded successfully');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  } finally {
    // 7. Disconnect
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
  }
}

seed();
