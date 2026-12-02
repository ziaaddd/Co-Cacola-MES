const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Factory = require('../models/Factory');
const asyncHandler = require('../middlewares/asyncHandler');
const { validateJwtExpiresIn } = require('../config/env');
const jwtExpiresIn = validateJwtExpiresIn();

const login = asyncHandler(async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const assignedFactory = user.assignedFactory ? String(user.assignedFactory) : null;
  const token = jwt.sign(
    { role: user.role, assignedFactory },
    process.env.JWT_SECRET,
    {
      subject: String(user._id),
      expiresIn: jwtExpiresIn,
      algorithm: 'HS256'
    }
  );
  const safeUser = user.toObject();
  delete safeUser.password;

  return res.json({
    success: true,
    data: {
      token,
      user: {
        id: String(safeUser._id),
        name: safeUser.name,
        email: safeUser.email,
        role: safeUser.role,
        assignedFactory,
        createdAt: safeUser.createdAt
      }
    }
  });
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, assignedFactory } = req.body;

  if (role !== 'admin') {
    const factory = await Factory.findById(assignedFactory).select('_id name').lean();
    if (!factory) {
      return res.status(404).json({ success: false, message: 'Factory not found' });
    }
  }

  const existingUser = await User.findOne({ email }).select('_id').lean();
  if (existingUser) {
    return res.status(409).json({ success: false, message: 'Email is already registered' });
  }

  let user;
  try {
    user = await User.create({
      name,
      email,
      password,
      role,
      assignedFactory: role === 'admin' ? null : assignedFactory
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Email is already registered' });
    }
    throw error;
  }

  if (role !== 'admin') {
    await user.populate('assignedFactory', '_id name');
  }

  const assignedFactoryData = user.assignedFactory
    ? {
        id: String(user.assignedFactory._id),
        name: user.assignedFactory.name
      }
    : null;

  return res.status(201).json({
    success: true,
    data: {
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        assignedFactory: assignedFactoryData,
        createdAt: user.createdAt
      }
    }
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
    .select('name email role assignedFactory createdAt')
    .populate('assignedFactory', '_id name')
    .lean();

  if (!user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  return res.json({ success: true, data: { user: formatProfileUser(user) } });
});

function formatProfileUser(user) {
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
      : null
  };
}

const updateMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  user.name = req.body.name;
  await user.save();
  await user.populate('assignedFactory', '_id name');
  return res.json({ success: true, data: { user: formatProfileUser(user) } });
});

const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('+password');
  if (!user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  if (!(await user.comparePassword(req.body.currentPassword))) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect' });
  }
  if (await user.comparePassword(req.body.newPassword)) {
    return res.status(400).json({
      success: false,
      message: 'New password must be different from the current password'
    });
  }

  user.password = req.body.newPassword;
  await user.save();
  return res.json({ success: true, message: 'Password updated' });
});

module.exports = { login, register, getMe, updateMe, changePassword };
