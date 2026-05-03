const Task = require('../models/Task');
const Project = require('../models/Project');

const markOverdue = (task) => {
  const now = new Date();
  if (task.dueDate && task.dueDate < now && task.status !== 'DONE') {
    return { ...task.toObject(), status: 'OVERDUE' };
  }
  return task.toObject ? task.toObject() : task;
};

exports.getTasks = async (req, res) => {
  try {
    const { projectId, status, priority, assigneeId } = req.query;
    let query = {};
    if (projectId) query.project = projectId;
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assigneeId) query.assignee = assigneeId;

    if (req.user.role !== 'ADMIN') {
      const userProjects = await Project.find({ 'members.user': req.user._id }).select('_id');
      const ids = userProjects.map(p => p._id);
      query.$and = [
        { ...(query.$and ? query.$and[0] : {}) },
        { $or: [{ project: { $in: ids } }, { assignee: req.user._id }] }
      ];
    }

    const tasks = await Task.find(query)
      .populate('assignee', 'name email')
      .populate('project', 'name')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(tasks.map(markOverdue));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, assigneeId, projectId } = req.body;
    if (!title || !projectId) return res.status(400).json({ message: 'Title and project are required' });

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const task = await Task.create({
      title, description,
      status: status || 'TODO',
      priority: priority || 'MEDIUM',
      dueDate: dueDate || null,
      assignee: assigneeId || null,
      project: projectId,
      createdBy: req.user._id
    });

    await task.populate('assignee', 'name email');
    await task.populate('project', 'name');
    await task.populate('createdBy', 'name email');
    res.status(201).json(markOverdue(task));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email')
      .populate('project', 'name')
      .populate('createdBy', 'name email');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(markOverdue(task));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, assigneeId } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (req.user.role !== 'ADMIN' &&
      task.createdBy.toString() !== req.user._id.toString() &&
      task.assignee?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, status, priority, dueDate, assignee: assigneeId || null },
      { new: true }
    ).populate('assignee', 'name email').populate('project', 'name').populate('createdBy', 'name email');

    res.json(markOverdue(updated));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (req.user.role !== 'ADMIN' && task.createdBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Access denied' });
    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
