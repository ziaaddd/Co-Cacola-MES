const express = require('express');
const userController = require('../controllers/userController');
const { protect, restrictTo, validateObjectId } = require('../middlewares/auth');
const { rejectUnknownFields } = require('../validators/requestValidation');
const {
  validateUserListQuery,
  validateUserUpdate,
  handleUserValidation
} = require('../validators/userValidator');

const router = express.Router();

router.use(protect, restrictTo('admin'));
router.get('/', validateUserListQuery, handleUserValidation, userController.getUsers);
router.get('/:id', validateObjectId, userController.getUser);
router.patch(
  '/:id',
  validateObjectId,
  rejectUnknownFields(['name', 'role', 'assignedFactory']),
  validateUserUpdate,
  handleUserValidation,
  userController.updateUser
);
router.delete('/:id', validateObjectId, userController.deleteUser);

module.exports = router;
