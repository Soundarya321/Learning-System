const { body, param } = require("express-validator");
const Assignment = require("../models/Assignment");
const AssignmentSubmission = require("../models/AssignmentSubmission");
const HttpError = require("../utils/HttpError");
const { assertCourseOwnership, assertCourseReadAccess, assertStudentEnrolled, getCourseOrThrow } = require("../utils/courseAccess");
const { logActivity } = require("../utils/activityLogger");

const assignmentValidation = [
  body("courseId").isMongoId().withMessage("Valid courseId is required"),
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").optional().isString(),
  body("resourceUrl").optional({ values: "falsy" }).isURL().withMessage("resourceUrl must be a valid URL"),
  body("dueDate").optional({ values: "falsy" }).isISO8601().withMessage("dueDate must be a valid date"),
  body("maxScore").optional().isFloat({ min: 0 }).withMessage("maxScore must be zero or greater"),
  body("isPublished").optional().isBoolean().withMessage("isPublished must be boolean"),
];

const assignmentUpdateValidation = [
  param("id").isMongoId().withMessage("Invalid assignment id"),
  body("title").optional().trim().notEmpty().withMessage("Title cannot be empty"),
  body("description").optional().isString(),
  body("resourceUrl").optional({ values: "falsy" }).isURL().withMessage("resourceUrl must be a valid URL"),
  body("dueDate").optional({ values: "falsy" }).isISO8601().withMessage("dueDate must be a valid date"),
  body("maxScore").optional().isFloat({ min: 0 }).withMessage("maxScore must be zero or greater"),
  body("isPublished").optional().isBoolean().withMessage("isPublished must be boolean"),
];

const assignmentIdValidation = [param("id").isMongoId().withMessage("Invalid assignment id")];
const assignmentCourseIdValidation = [param("courseId").isMongoId().withMessage("Invalid course id")];
const submitAssignmentValidation = [
  param("id").isMongoId().withMessage("Invalid assignment id"),
  body("submissionText").optional().isString(),
  body("fileUrl").optional({ values: "falsy" }).isURL().withMessage("fileUrl must be a valid URL"),
];
const reviewSubmissionValidation = [
  param("submissionId").isMongoId().withMessage("Invalid submission id"),
  body("score").optional().isFloat({ min: 0 }).withMessage("Score must be zero or greater"),
  body("feedback").optional().isString(),
  body("status").optional().isIn(["submitted", "reviewed"]).withMessage("Invalid status"),
];

const createAssignment = async (req, res, next) => {
  try {
    const course = await getCourseOrThrow(req.body.courseId);
    assertCourseOwnership(course, req.user);

    const assignment = await Assignment.create({
      course: course._id,
      instructor: course.instructor,
      title: req.body.title,
      description: req.body.description,
      dueDate: req.body.dueDate,
      resourceUrl: req.body.resourceUrl,
      maxScore: req.body.maxScore,
      isPublished: req.body.isPublished,
    });

    await logActivity({
      actor: req.user._id,
      action: "assignment.create",
      entityType: "Assignment",
      entityId: assignment._id,
      details: { courseId: course._id, title: assignment.title },
      req,
    });

    res.status(201).json({ success: true, data: assignment });
  } catch (error) {
    next(error);
  }
};

const listCourseAssignments = async (req, res, next) => {
  try {
    const course = await getCourseOrThrow(req.params.courseId);
    await assertCourseReadAccess(course, req.user);

    const filter = {
      course: course._id,
      ...(req.user.role === "student" ? { isPublished: true } : {}),
    };

    const assignments = await Assignment.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: assignments });
  } catch (error) {
    next(error);
  }
};

const getAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id).populate("course", "title instructor");
    if (!assignment) {
      throw new HttpError(404, "Assignment not found");
    }

    await assertCourseReadAccess(assignment.course, req.user);
    res.status(200).json({ success: true, data: assignment });
  } catch (error) {
    next(error);
  }
};

const updateAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      throw new HttpError(404, "Assignment not found");
    }

    const course = await getCourseOrThrow(assignment.course);
    assertCourseOwnership(course, req.user);

    Object.assign(assignment, req.body);
    await assignment.save();

    await logActivity({
      actor: req.user._id,
      action: "assignment.update",
      entityType: "Assignment",
      entityId: assignment._id,
      details: { title: assignment.title },
      req,
    });

    res.status(200).json({ success: true, data: assignment });
  } catch (error) {
    next(error);
  }
};

const deleteAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      throw new HttpError(404, "Assignment not found");
    }

    const course = await getCourseOrThrow(assignment.course);
    assertCourseOwnership(course, req.user);

    await AssignmentSubmission.deleteMany({ assignment: assignment._id });
    await assignment.deleteOne();

    await logActivity({
      actor: req.user._id,
      action: "assignment.delete",
      entityType: "Assignment",
      entityId: assignment._id,
      details: { courseId: course._id },
      req,
    });

    res.status(200).json({ success: true, message: "Assignment deleted" });
  } catch (error) {
    next(error);
  }
};

const submitAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      throw new HttpError(404, "Assignment not found");
    }

    await assertStudentEnrolled(assignment.course, req.user._id);

    const submission = await AssignmentSubmission.findOneAndUpdate(
      { assignment: assignment._id, student: req.user._id },
      {
        assignment: assignment._id,
        course: assignment.course,
        student: req.user._id,
        submissionText: req.body.submissionText,
        fileUrl: req.body.fileUrl,
        status: "submitted",
        submittedAt: new Date(),
      },
      { returnDocument: "after", upsert: true, setDefaultsOnInsert: true }
    );

    await logActivity({
      actor: req.user._id,
      action: "assignment.submit",
      entityType: "AssignmentSubmission",
      entityId: submission._id,
      details: { assignmentId: assignment._id },
      req,
    });

    res.status(200).json({ success: true, data: submission });
  } catch (error) {
    next(error.code === 11000 ? new HttpError(409, "Assignment already submitted") : error);
  }
};

const myAssignmentSubmissions = async (req, res, next) => {
  try {
    const submissions = await AssignmentSubmission.find({ student: req.user._id })
      .populate("assignment", "title dueDate maxScore")
      .populate("course", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: submissions });
  } catch (error) {
    next(error);
  }
};

const listAssignmentSubmissions = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      throw new HttpError(404, "Assignment not found");
    }

    const course = await getCourseOrThrow(assignment.course);
    assertCourseOwnership(course, req.user);

    const submissions = await AssignmentSubmission.find({ assignment: assignment._id })
      .populate("student", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: submissions });
  } catch (error) {
    next(error);
  }
};

const reviewAssignmentSubmission = async (req, res, next) => {
  try {
    const submission = await AssignmentSubmission.findById(req.params.submissionId);
    if (!submission) {
      throw new HttpError(404, "Submission not found");
    }

    const assignment = await Assignment.findById(submission.assignment);
    const course = await getCourseOrThrow(assignment.course);
    assertCourseOwnership(course, req.user);

    if (req.body.score !== undefined) {
      submission.score = req.body.score;
    }
    if (req.body.feedback !== undefined) {
      submission.feedback = req.body.feedback;
    }
    submission.status = req.body.status || "reviewed";
    await submission.save();

    await logActivity({
      actor: req.user._id,
      action: "assignment.review",
      entityType: "AssignmentSubmission",
      entityId: submission._id,
      details: { assignmentId: assignment._id, score: submission.score },
      req,
    });

    res.status(200).json({ success: true, data: submission });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAssignment,
  listCourseAssignments,
  getAssignment,
  updateAssignment,
  deleteAssignment,
  submitAssignment,
  myAssignmentSubmissions,
  listAssignmentSubmissions,
  reviewAssignmentSubmission,
  assignmentValidation,
  assignmentUpdateValidation,
  assignmentIdValidation,
  assignmentCourseIdValidation,
  submitAssignmentValidation,
  reviewSubmissionValidation,
};
