const jwt = require("jsonwebtoken");
const { body } = require("express-validator");
const User = require("../models/User");
const HttpError = require("../utils/HttpError");
const { logActivity } = require("../utils/activityLogger");

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("role")
    .optional()
    .isIn(["student", "instructor", "admin"])
    .withMessage("Invalid role"),
];

const loginValidation = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new HttpError(409, "User already exists");
    }

    const user = await User.create({ name, email, password, role });

    await logActivity({
      actor: user._id,
      action: "auth.register",
      entityType: "User",
      entityId: user._id,
      details: { role: user.role, email: user.email },
      req,
    });

    res.status(201).json({
      success: true,
      message: "Registered successfully",
      data: {
        token: signToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      throw new HttpError(401, "Invalid email or password");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new HttpError(401, "Invalid email or password");
    }

    await logActivity({
      actor: user._id,
      action: "auth.login",
      entityType: "User",
      entityId: user._id,
      details: { role: user.role },
      req,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token: signToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const me = async (req, res) => {
  res.status(200).json({ success: true, data: req.user });
};

module.exports = {
  register,
  login,
  me,
  registerValidation,
  loginValidation,
};
