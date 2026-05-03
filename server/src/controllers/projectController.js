const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');

exports.getProjects = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'ADMIN') {
      query = { 'members.user': req.user._id };
    }
    const projects = await Project.find(query)
      .populate('owner', 'name email')
      .populate('members.user', 'name email role')
      .sort({ createdAt: -1 });

    const enriched = await Promise.all(projects.map(async (p) => {
      const [total, done, overdue] = await Promise.all([
        Task.countDocuments({ project: p._id }),
        Task.countDocuments({ project: p._id, status: 'DONE' }),
        Task.countDocuments({ project: p._id, status: 'OVERDUE' }),
      ]);
      return { ...p.toObject(), taskCount: total, completedCount: done, overdueCount: overdue };
    }));
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Project name is required' });

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'ADMIN' }]
    });
    await project.populate('owner', 'name email');
    await project.populate('members.user', 'name email');
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members.user', 'name email role');
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (req.user.role !== 'ADMIN') {
      const isMember = project.members.some(m => m.user._id.toString() === req.user._id.toString());
      if (!isMember) return res.status(403).json({ message: 'Access denied' });
    }

    const tasks = await Task.find({ project: project._id })
      .populate('assignee', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ ...project.toObject(), tasks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const { name, description, status } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (req.user.role !== 'ADMIN' && project.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Only admin or project owner can update' });

    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      { name, description, status },
      { new: true }
    ).populate('owner', 'name email').populate('members.user', 'name email');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    await Task.deleteMany({ project: req.params.id });
    await project.deleteOne();
    res.json({ message: 'Project and all tasks deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const already = project.members.some(m => m.user.toString() === userId);
    if (already) return res.status(400).json({ message: 'User already a member' });

    project.members.push({ user: userId, role: role || 'MEMBER' });
    await project.save();
    await project.populate('members.user', 'name email role');
    res.json(project.members);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.owner.toString() === req.params.userId)
      return res.status(400).json({ message: 'Cannot remove project owner' });
    project.members = project.members.filter(m => m.user.toString() !== req.params.userId);
    await project.save();
    res.json({ message: 'Member removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
