const jwt = require("jsonwebtoken");
const User = require("../models/User");

const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const protect = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      throw createHttpError(401, "Authentication token is required.");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      throw createHttpError(401, "The authenticated account no longer exists.");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error.statusCode ? error : createHttpError(401, "Invalid or expired session."));
  }
};

const requireAdmin = (req, _res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return next(createHttpError(403, "Admin privileges are required."));
  }
  next();
};

module.exports = { protect, requireAdmin, createHttpError };
