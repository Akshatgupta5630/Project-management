const router = require('express').Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { getUsers, updateUserRole, deleteUser } = require('../controllers/userController');

router.get('/', auth, getUsers);
router.put('/:id/role', auth, roleCheck('ADMIN'), updateUserRole);
router.delete('/:id', auth, roleCheck('ADMIN'), deleteUser);

module.exports = router;
