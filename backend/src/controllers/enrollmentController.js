const { body, param } = require("express-validator");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const HttpError = require("../utils/HttpError");
const { logActivity } = require("../utils/activityLogger");

const enrollValidation = [param("courseId").isMongoId().withMessage("Invalid course id")];

const updateProgressValidation = [
  param("enrollmentId").isMongoId().withMessage("Invalid enrollment id"),
  body("progress")
    .isFloat({ min: 0, max: 100 })
    .withMessage("Progress should be between 0 and 100"),
];

const enroll = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      throw new HttpError(404, "Course not found");
    }

    const enrollment = await Enrollment.findOneAndUpdate(
      { student: req.user._id, course: course._id },
      { $setOnInsert: { student: req.user._id, course: course._id } },
      { returnDocument: "after", upsert: true }
    );

    if (enrollment.createdAt.getTime() === enrollment.updatedAt.getTime()) {
      await Course.findByIdAndUpdate(course._id, { $inc: { enrollmentCount: 1 } });
    }

    await logActivity({
      actor: req.user._id,
      action: "enrollment.create",
      entityType: "Enrollment",
      entityId: enrollment._id,
      details: { courseId: course._id },
      req,
    });

    res.status(200).json({ success: true, data: enrollment });
  } catch (error) {
    next(error.code === 11000 ? new HttpError(409, "Already enrolled") : error);
  }
};

const myEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({
        path: "course",
        populate: { path: "instructor", select: "name" },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: enrollments });
  } catch (error) {
    next(error);
  }
};

const updateProgress = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findById(req.params.enrollmentId);
    if (!enrollment) {
      throw new HttpError(404, "Enrollment not found");
    }

    if (String(enrollment.student) !== String(req.user._id)) {
      throw new HttpError(403, "Not allowed to update this enrollment");
    }

    enrollment.progress = req.body.progress;
    enrollment.completedAt = req.body.progress === 100 ? new Date() : null;
    await enrollment.save();

    await logActivity({
      actor: req.user._id,
      action: "enrollment.progress.update",
      entityType: "Enrollment",
      entityId: enrollment._id,
      details: { progress: enrollment.progress },
      req,
    });

    res.status(200).json({ success: true, data: enrollment });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  enroll,
  myEnrollments,
  updateProgress,
  enrollValidation,
  updateProgressValidation,
};
