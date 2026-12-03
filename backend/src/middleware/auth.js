const jwt = require('jsonwebtoken');
const env = require('../config/env');
const Admin = require('../models/Admin');
const AppError = require('../utils/AppError');

async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required. Please log in.', 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Authentication token missing.', 401);
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin) {
      throw new AppError('Admin account no longer exists.', 401);
    }

    req.admin = admin;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  requireAuth,
};
