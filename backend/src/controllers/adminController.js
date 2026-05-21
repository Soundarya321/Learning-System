const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Quiz = require("../models/Quiz");
const Assignment = require("../models/Assignment");
const ActivityLog = require("../models/ActivityLog");
const HttpError = require("../utils/HttpError");

const allowedRoles = new Set(["student", "instructor", "admin"]);

const getPlatformStats = async (req, res, next) => {
  try {
    const [users, courses, enrollments, quizzes, assignments, activityLogs] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      Quiz.countDocuments(),
      Assignment.countDocuments(),
      ActivityLog.countDocuments(),
    ]);

    const usersByRole = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
      { $project: { _id: 0, role: "$_id", count: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totals: {
          users,
          courses,
          enrollments,
          quizzes,
          assignments,
          activityLogs,
        },
        usersByRole,
      },
    });
  } catch (error) {
    next(error);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const items = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      throw new HttpError(404, "User not found");
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      throw new HttpError(404, "User not found");
    }

    if (req.body.name !== undefined) {
      user.name = req.body.name;
    }

    if (req.body.email !== undefined) {
      user.email = req.body.email;
    }

    if (req.body.role !== undefined) {
      if (!allowedRoles.has(req.body.role)) {
        throw new HttpError(400, "Invalid role");
      }

      user.role = req.body.role;
    }

    await user.save();

    res.status(200).json({ success: true, data: user.toObject() });
  } catch (error) {
    if (error.code === 11000) {
      next(new HttpError(409, "Email already exists"));
      return;
    }

    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      throw new HttpError(404, "User not found");
    }

    if (String(user._id) === String(req.user._id)) {
      throw new HttpError(400, "You cannot delete your own account");
    }

    await user.deleteOne();

    res.status(200).json({ success: true, message: "User deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlatformStats,
  listUsers,
  getUser,
  updateUser,
  deleteUser,
};
