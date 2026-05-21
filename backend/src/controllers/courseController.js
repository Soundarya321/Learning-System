const { body, param, query } = require("express-validator");
const Course = require("../models/Course");
const HttpError = require("../utils/HttpError");
const { assertCourseOwnership } = require("../utils/courseAccess");
const { logActivity } = require("../utils/activityLogger");

const createCourseValidation = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("price").optional().isFloat({ min: 0 }).withMessage("Price cannot be negative"),
];

const updateCourseValidation = [
  param("id").isMongoId().withMessage("Invalid course id"),
  body("title").optional().trim().notEmpty().withMessage("Title cannot be empty"),
  body("description").optional().trim().notEmpty().withMessage("Description cannot be empty"),
  body("category").optional().trim().notEmpty().withMessage("Category cannot be empty"),
  body("price").optional().isFloat({ min: 0 }).withMessage("Price cannot be negative"),
];

const courseIdValidation = [param("id").isMongoId().withMessage("Invalid course id")];

const lessonValidation = [
  param("courseId").isMongoId().withMessage("Invalid course id"),
  body("title").trim().notEmpty().withMessage("Lesson title is required"),
  body("videoUrl").optional({ values: "falsy" }).isURL().withMessage("Video URL must be valid"),
  body("notesUrl").optional({ values: "falsy" }).isURL().withMessage("Notes URL must be valid"),
  body("durationMinutes")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Duration must be zero or greater"),
];

const lessonUpdateValidation = [
  param("courseId").isMongoId().withMessage("Invalid course id"),
  param("lessonId").isMongoId().withMessage("Invalid lesson id"),
  body("title").optional().trim().notEmpty().withMessage("Lesson title cannot be empty"),
  body("videoUrl").optional({ values: "falsy" }).isURL().withMessage("Video URL must be valid"),
  body("notesUrl").optional({ values: "falsy" }).isURL().withMessage("Notes URL must be valid"),
  body("durationMinutes")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Duration must be zero or greater"),
];

const lessonIdValidation = [
  param("courseId").isMongoId().withMessage("Invalid course id"),
  param("lessonId").isMongoId().withMessage("Invalid lesson id"),
];

const listCoursesValidation = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be >= 1"),
  query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("Limit must be between 1 and 50"),
];

const createCourse = async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      instructor: req.user._id,
    };

    const course = await Course.create(payload);

    await logActivity({
      actor: req.user._id,
      action: "course.create",
      entityType: "Course",
      entityId: course._id,
      details: { title: course.title },
      req,
    });

    res.status(201).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      throw new HttpError(404, "Course not found");
    }

    assertCourseOwnership(course, req.user);

    Object.assign(course, req.body);
    await course.save();

    await logActivity({
      actor: req.user._id,
      action: "course.update",
      entityType: "Course",
      entityId: course._id,
      details: { title: course.title },
      req,
    });

    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      throw new HttpError(404, "Course not found");
    }

    assertCourseOwnership(course, req.user);

    await course.deleteOne();

    await logActivity({
      actor: req.user._id,
      action: "course.delete",
      entityType: "Course",
      entityId: course._id,
      details: { title: course.title },
      req,
    });

    res.status(200).json({ success: true, message: "Course deleted" });
  } catch (error) {
    next(error);
  }
};

const listCourses = async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const skip = (page - 1) * limit;

    const filter = {
      ...(req.query.category ? { category: req.query.category } : {}),
      ...(req.query.search
        ? {
            $or: [
              { title: { $regex: req.query.search, $options: "i" } },
              { description: { $regex: req.query.search, $options: "i" } },
            ],
          }
        : {}),
    };

    const [courses, total] = await Promise.all([
      Course.find(filter).populate("instructor", "name email").sort({ createdAt: -1 }).skip(skip).limit(limit),
      Course.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        items: courses,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate("instructor", "name email");
    if (!course) {
      throw new HttpError(404, "Course not found");
    }

    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const listInstructorCourses = async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" ? {} : { instructor: req.user._id };
    const courses = await Course.find(filter).populate("instructor", "name email").sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: courses });
  } catch (error) {
    next(error);
  }
};

const addLesson = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      throw new HttpError(404, "Course not found");
    }

    assertCourseOwnership(course, req.user);

    course.lessons.push({
      title: req.body.title,
      videoUrl: req.body.videoUrl,
      notesUrl: req.body.notesUrl,
      durationMinutes: Number(req.body.durationMinutes || 0),
    });

    await course.save();

    const lesson = course.lessons[course.lessons.length - 1];

    await logActivity({
      actor: req.user._id,
      action: "lesson.create",
      entityType: "Lesson",
      entityId: lesson._id,
      details: { courseId: course._id, title: lesson.title },
      req,
    });

    res.status(201).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const updateLesson = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      throw new HttpError(404, "Course not found");
    }

    assertCourseOwnership(course, req.user);

    const lesson = course.lessons.id(req.params.lessonId);
    if (!lesson) {
      throw new HttpError(404, "Lesson not found");
    }

    Object.assign(lesson, req.body);
    if (req.body.durationMinutes !== undefined) {
      lesson.durationMinutes = Number(req.body.durationMinutes);
    }

    await course.save();

    await logActivity({
      actor: req.user._id,
      action: "lesson.update",
      entityType: "Lesson",
      entityId: lesson._id,
      details: { courseId: course._id, title: lesson.title },
      req,
    });

    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

const deleteLesson = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      throw new HttpError(404, "Course not found");
    }

    assertCourseOwnership(course, req.user);

    const lesson = course.lessons.id(req.params.lessonId);
    if (!lesson) {
      throw new HttpError(404, "Lesson not found");
    }

    const lessonId = lesson._id;
    const lessonTitle = lesson.title;

    lesson.deleteOne();
    await course.save();

    await logActivity({
      actor: req.user._id,
      action: "lesson.delete",
      entityType: "Lesson",
      entityId: lessonId,
      details: { courseId: course._id, title: lessonTitle },
      req,
    });

    res.status(200).json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCourse,
  updateCourse,
  deleteCourse,
  listCourses,
  getCourse,
  listInstructorCourses,
  addLesson,
  updateLesson,
  deleteLesson,
  createCourseValidation,
  updateCourseValidation,
  listCoursesValidation,
  courseIdValidation,
  lessonValidation,
  lessonUpdateValidation,
  lessonIdValidation,
};
