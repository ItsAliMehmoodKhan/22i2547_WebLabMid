const Task = require('./models/Task');
const Volunteer = require('./models/Volunteer');

/**
 * Runs aggregation pipeline to compute dashboard stats.
 * Must NOT be inlined into the stats route.
 */
async function getStats() {
  // Get today's midnight timestamp
  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);

  // Mongoose aggregation pipeline for task-based stats
  const taskStats = await Task.aggregate([
    {
      $facet: {
        totalActive: [
          { $match: { status: 'active' } },
          { $count: 'count' },
        ],
        totalCritical: [
          { $match: { priority: 'critical' } },
          { $count: 'count' },
        ],
        completedToday: [
          {
            $match: {
              status: 'completed',
              createdAt: { $gte: todayMidnight },
            },
          },
          { $count: 'count' },
        ],
      },
    },
    {
      $project: {
        totalActive: {
          $ifNull: [{ $arrayElemAt: ['$totalActive.count', 0] }, 0],
        },
        totalCritical: {
          $ifNull: [{ $arrayElemAt: ['$totalCritical.count', 0] }, 0],
        },
        completedToday: {
          $ifNull: [{ $arrayElemAt: ['$completedToday.count', 0] }, 0],
        },
      },
    },
  ]);

  // Count volunteers separately via countDocuments
  const totalVolunteers = await Volunteer.countDocuments();

  return {
    totalActive: taskStats[0]?.totalActive ?? 0,
    totalCritical: taskStats[0]?.totalCritical ?? 0,
    completedToday: taskStats[0]?.completedToday ?? 0,
    totalVolunteers,
  };
}

module.exports = { getStats };
