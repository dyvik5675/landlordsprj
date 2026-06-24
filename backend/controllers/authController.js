const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { createHttpError } = require("../middleware/authMiddleware");

const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from environment configuration.");
  }

  return jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

const sendSession = (res, user, statusCode = 200) => {
  res.status(statusCode).json({
    token: signToken(user),
    user: user.toSafeObject()
  });
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw createHttpError(409, "An account with this email already exists.");
    }

    const user = await User.create({ name, email, password, phone, role: "user" });
    sendSession(res, user, 201);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      throw createHttpError(401, "Invalid email or password.");
    }

    sendSession(res, user);
  } catch (error) {
    next(error);
  }
};

const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, role: "admin" }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      throw createHttpError(401, "Invalid admin credentials.");
    }

    sendSession(res, user);
  } catch (error) {
    next(error);
  }
};

const bootstrapAdmin = async (req, res, next) => {
  try {
    const { name, email, password, phone, bootstrapKey } = req.body;

    if (!process.env.ADMIN_BOOTSTRAP_KEY || bootstrapKey !== process.env.ADMIN_BOOTSTRAP_KEY) {
      throw createHttpError(403, "Invalid admin bootstrap key.");
    }

    const existingAdmin = await User.exists({ role: "admin" });
    if (existingAdmin) {
      throw createHttpError(409, "An admin account already exists.");
    }

    const admin = await User.create({ name, email, password, phone, role: "admin" });
    sendSession(res, admin, 201);
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
};

module.exports = { register, login, adminLogin, bootstrapAdmin, getMe };
