const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Factory = require('../models/Factory');
const Line = require('../models/Line');
const User = require('../models/User');

function unauthorized(res) {
  return res.status(401).json({ success: false, message: 'Authentication required' });
}

async function protect(req, res, next) {
  const [scheme, token, extra] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token || extra) return unauthorized(res);
  if (!process.env.JWT_SECRET) return next(new Error('JWT_SECRET is not configured'));

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return unauthorized(res);
    }
    return next(error);
  }

  if (!payload.sub || !mongoose.isValidObjectId(payload.sub)) return unauthorized(res);

  try {
    const user = await User.findById(payload.sub)
      .select('role assignedFactory')
      .lean();
    if (!user) return unauthorized(res);

    req.user = {
      id: String(user._id),
      role: user.role,
      assignedFactory: user.assignedFactory ? String(user.assignedFactory) : null
    };
    return next();
  } catch (error) {
    return next(error);
  }
}

function restrictTo(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return unauthorized(res);
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Insufficient permissions' });
    }
    return next();
  };
}

function getScopedFactoryId(req) {
  if (req.user?.role === 'admin') return null;
  if (!req.user?.assignedFactory) {
    const error = new Error('Your account is not assigned to a factory');
    error.statusCode = 403;
    throw error;
  }
  return String(req.user.assignedFactory);
}

async function ensureFactoryAccess(req, res, next) {
  try {
    const factory = await Factory.findById(req.params.id).select('_id').lean();
    if (!factory) return res.status(404).json({ success: false, message: 'Factory not found' });

    const scopedFactoryId = getScopedFactoryId(req);
    if (scopedFactoryId && scopedFactoryId !== String(factory._id)) {
      return res.status(403).json({ success: false, message: 'Access to this factory is forbidden' });
    }
    req.factoryId = factory._id;
    return next();
  } catch (error) {
    return next(error);
  }
}

async function ensureLineAccess(req, res, next) {
  try {
    const line = await Line.findById(req.params.id).select('_id factoryId').lean();
    if (!line) return res.status(404).json({ success: false, message: 'Line not found' });

    const scopedFactoryId = getScopedFactoryId(req);
    if (scopedFactoryId && scopedFactoryId !== String(line.factoryId)) {
      return res.status(403).json({ success: false, message: 'Access to this line is forbidden' });
    }
    req.line = line;
    return next();
  } catch (error) {
    return next(error);
  }
}

function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid id' });
  }
  return next();
}

module.exports = {
  protect,
  restrictTo,
  getScopedFactoryId,
  ensureFactoryAccess,
  ensureLineAccess,
  validateObjectId
};
