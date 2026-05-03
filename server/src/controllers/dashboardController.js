const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');

exports.getDashboard = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'ADMIN';
    const now = new Date();

    let projectQuery = {};
    let taskQuery = {};

    if (!isAdmin) {
      const userProjects = await Project.find({ 'members.user': req.user._id }).select('_id');
      const ids = userProjects.map(p => p._id);
      projectQuery = { _id: { $in: ids } };
      taskQuery = { $or: [{ project: { $in: ids } }, { assignee: req.user._id }] };
    }

    const [totalProjects, totalTasks, doneTasks, inProgressTasks, overdueQuery, userCount] =
      await Promise.all([
        Project.countDocuments(projectQuery),
        Task.countDocuments(taskQuery),
        Task.countDocuments({ ...taskQuery, status: 'DONE' }),
        Task.countDocuments({ ...taskQuery, status: 'IN_PROGRESS' }),
        Task.countDocuments({
          ...taskQuery,
          dueDate: { $lt: now },
          status: { $nin: ['DONE'] }
        }),
        isAdmin ? User.countDocuments() : Promise.resolve(null)
      ]);

    const recentTasks = await Task.find(taskQuery)
      .populate('assignee', 'name email')
      .populate('project', 'name')
      .sort({ createdAt: -1 })
      .limit(8);

    const overdueTasks = await Task.find({
      ...taskQuery,
      dueDate: { $lt: now },
      status: { $nin: ['DONE'] }
    }).populate('assignee', 'name').populate('project', 'name').limit(5);

    const todoTasks = await Task.countDocuments({ ...taskQuery, status: 'TODO' });

    res.json({
      stats: {
        totalProjects,
        totalTasks,
        doneTasks,
        inProgressTasks,
        todoTasks,
        overdueTasks: overdueQuery,
        totalUsers: userCount
      },
      recentTasks: recentTasks.map(t => t.toObject()),
      overdueTasks: overdueTasks.map(t => ({ ...t.toObject(), status: 'OVERDUE' }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
