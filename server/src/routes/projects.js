const router = require('express').Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
  getProjects, createProject, getProject, updateProject, deleteProject,
  addMember, removeMember
} = require('../controllers/projectController');

router.get('/', auth, getProjects);
router.post('/', auth, createProject);
router.get('/:id', auth, getProject);
router.put('/:id', auth, updateProject);
router.delete('/:id', auth, roleCheck('ADMIN'), deleteProject);

router.post('/:id/members', auth, roleCheck('ADMIN'), addMember);
router.delete('/:id/members/:userId', auth, roleCheck('ADMIN'), removeMember);

module.exports = router;
