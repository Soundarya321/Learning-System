const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const HttpError = require("./HttpError");

const getCourseOrThrow = async (courseId) => {
  const course = await Course.findById(courseId);

  if (!course) {
    throw new HttpError(404, "Course not found");
  }

  return course;
};

const assertCourseOwnership = (course, user) => {
  const isOwner = String(course.instructor) === String(user._id);
  const isAdmin = user.role === "admin";

  if (!isOwner && !isAdmin) {
    throw new HttpError(403, "You do not have access to manage this course");
  }
};

const assertStudentEnrolled = async (courseId, userId) => {
  const enrollment = await Enrollment.findOne({ course: courseId, student: userId });

  if (!enrollment) {
    throw new HttpError(403, "You must enroll in this course first");
  }

  return enrollment;
};

const assertCourseReadAccess = async (course, user) => {
  if (user.role === "admin") {
    return;
  }

  if (String(course.instructor) === String(user._id)) {
    return;
  }

  if (user.role === "student") {
    await assertStudentEnrolled(course._id, user._id);
    return;
  }

  throw new HttpError(403, "You do not have access to view this course content");
};

module.exports = {
  getCourseOrThrow,
  assertCourseOwnership,
  assertStudentEnrolled,
  assertCourseReadAccess,
};
