const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin'); // Adjust path to your User model

async function isAdmin(req, res, next) {
  try {
    // 1. Extract token from HTTP-only cookie or Authorization header
    const token =
      req.cookies?.token ||
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.split(' ')[1]
        : null);
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized: No token provided' });
    }
    // 2. Verify token
    const decoded = jwt.verify(token, process.env.MONGO_JWT);
    // 3. Fetch fresh user from DB (don't trust stale JWT role claims alone)
    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin) {
      return res.status(401).json({ message: 'Unauthorized: admin not found' });
    }
    // 4. Verify admin role (supports either role: 'admin' or isAdmin: true)
    if (admin.role !== 'superadmin' && !admin.isAdmin) {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }
    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Unauthorized: Invalid or expired token' });
  }
}

module.exports = isAdmin;