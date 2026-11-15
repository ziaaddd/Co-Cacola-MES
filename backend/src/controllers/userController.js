const mongoose = require('mongoose');
const Factory = require('../models/Factory');
const User = require('../models/User');
const asyncHandler = require('../middlewares/asyncHandler');
const { userRoles } = require('../validators/userValidator');

function formatUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    assignedFactory: user.assignedFactory
      ? {
          id: String(user.assignedFactory._id),
          name: user.assignedFactory.name
        }
      : null,
    createdAt: user.createdAt
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const getUsers = asyncHandler(async (req, res) => {
  const page = Number.parseInt(req.query.page, 10) || 1;
  const limit = Number.parseInt(req.query.limit, 10) || 20;
  const filter = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.factoryId) {
    filter.assignedFactory = new mongoose.Types.ObjectId(req.query.factoryId);
  }
  if (req.query.search) {
    const search = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ name: search }, { email: search }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name email role assignedFactory createdAt')
      .populate('assignedFactory', '_id name')
      .sort({ createdAt: -1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec(),
    User.countDocuments(filter).exec()
  ]);

  return res.json({
    success: true,
    data: users.map(formatUser),
    meta: { page, limit, total }
  });
});

const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('name email role assignedFactory createdAt')
    .populate('assignedFactory', '_id name')
    .lean();
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  return res.json({ success: true, data: { user: formatUser(user) } });
});

const updateUser = asyncHandler(async (req, res) => {
  const fields = Object.keys(req.body || {});
  const allowedFields = new Set(['name', 'role', 'assignedFactory']);
  const invalidFields = fields.filter((field) => !allowedFields.has(field));
  if (invalidFields.length) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: invalidFields.map((field) => ({
        field,
        message: `${field} cannot be changed here`
      }))
    });
  }
  if (fields.length === 0) {
    return res.status(400).json({ success: false, message: 'At least one field is required' });
  }

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  const nextRole = req.body.role ?? user.role;
  if (!userRoles.includes(nextRole)) {
    return res.status(400).json({ success: false, message: 'Invalid user role' });
  }
  if (
    String(user._id) === String(req.user.id) &&
    req.body.role !== undefined &&
    req.body.role !== user.role
  ) {
    return res.status(400).json({ success: false, message: 'You cannot change your own role' });
  }
  if (user.role === 'admin' && nextRole !== 'admin') {
    const adminCount = await User.countDocuments({ role: 'admin' }).exec();
    if (adminCount <= 1) {
      return res.status(400).json({
        success: false,
        message: 'The last administrator cannot be demoted'
      });
    }
  }

  const nextFactory =
    req.body.assignedFactory === undefined
      ? user.assignedFactory
      : req.body.assignedFactory;

  if (nextRole === 'admin') {
    if (nextFactory !== null) {
      return res.status(400).json({
        success: false,
        message: 'assignedFactory must be null for admin users'
      });
    }
  } else {
    if (!nextFactory) {
      return res.status(400).json({
        success: false,
        message: 'assignedFactory is required for non-admin users'
      });
    }
    if (!mongoose.isObjectIdOrHexString(nextFactory)) {
      return res.status(400).json({
        success: false,
        message: 'assignedFactory must be a valid ObjectId'
      });
    }
    const factory = await Factory.findById(nextFactory).select('_id').lean();
    if (!factory) return res.status(404).json({ success: false, message: 'Factory not found' });
  }

  if (req.body.name !== undefined) user.name = req.body.name;
  user.role = nextRole;
  user.assignedFactory = nextRole === 'admin' ? null : nextFactory;
  await user.save();
  await user.populate('assignedFactory', '_id name');

  return res.json({ success: true, data: { user: formatUser(user) } });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('_id role').lean();
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  if (String(user._id) === String(req.user.id)) {
    return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
  }
  if (user.role === 'admin') {
    const adminCount = await User.countDocuments({ role: 'admin' }).exec();
    if (adminCount <= 1) {
      return res.status(400).json({
        success: false,
        message: 'The last administrator cannot be deleted'
      });
    }
  }

  await User.deleteOne({ _id: user._id }).exec();
  return res.json({ success: true, data: { id: String(user._id) } });
});

module.exports = { getUsers, getUser, updateUser, deleteUser };
