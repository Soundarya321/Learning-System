const { body, param } = require("express-validator");
const Quiz = require("../models/Quiz");
const QuizAttempt = require("../models/QuizAttempt");
const HttpError = require("../utils/HttpError");
const { assertCourseOwnership, assertCourseReadAccess, assertStudentEnrolled, getCourseOrThrow } = require("../utils/courseAccess");
const { logActivity } = require("../utils/activityLogger");

const quizValidation = [
  body("courseId").isMongoId().withMessage("Valid courseId is required"),
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").optional().isString(),
  body("isPublished").optional().isBoolean().withMessage("isPublished must be boolean"),
  body("questions").isArray({ min: 1 }).withMessage("At least one question is required"),
  body("questions.*.prompt").trim().notEmpty().withMessage("Question prompt is required"),
  body("questions.*.options").isArray({ min: 2 }).withMessage("Each question needs at least two options"),
  body("questions.*.correctOptionIndex")
    .isInt({ min: 0 })
    .withMessage("correctOptionIndex must be zero or greater"),
  body("questions.*.points").optional().isInt({ min: 1 }).withMessage("Points must be at least 1"),
];

const quizUpdateValidation = [
  param("id").isMongoId().withMessage("Invalid quiz id"),
  body("title").optional().trim().notEmpty().withMessage("Title cannot be empty"),
  body("description").optional().isString(),
  body("isPublished").optional().isBoolean().withMessage("isPublished must be boolean"),
  body("questions").optional().isArray({ min: 1 }).withMessage("Questions must be a non-empty array"),
];

const quizIdValidation = [param("id").isMongoId().withMessage("Invalid quiz id")];
const courseIdValidation = [param("courseId").isMongoId().withMessage("Invalid course id")];
const submitQuizValidation = [
  param("id").isMongoId().withMessage("Invalid quiz id"),
  body("answers").isArray().withMessage("Answers must be an array"),
  body("answers.*.questionId").isMongoId().withMessage("questionId must be valid"),
  body("answers.*.selectedOptionIndex").isInt({ min: 0 }).withMessage("selectedOptionIndex must be valid"),
];

const attemptIdValidation = [param("attemptId").isMongoId().withMessage("Invalid attempt id")];

const sanitizeQuizForUser = (quiz, user) => {
  if (!user || user.role !== "student") {
    return quiz;
  }

  return {
    ...quiz.toObject(),
    questions: quiz.questions.map((question) => ({
      _id: question._id,
      prompt: question.prompt,
      options: question.options,
      points: question.points,
    })),
  };
};

const createQuiz = async (req, res, next) => {
  try {
    const course = await getCourseOrThrow(req.body.courseId);
    assertCourseOwnership(course, req.user);

    const quiz = await Quiz.create({
      course: course._id,
      instructor: course.instructor,
      title: req.body.title,
      description: req.body.description,
      isPublished: req.body.isPublished,
      questions: req.body.questions,
    });

    await logActivity({
      actor: req.user._id,
      action: "quiz.create",
      entityType: "Quiz",
      entityId: quiz._id,
      details: { courseId: course._id, title: quiz.title },
      req,
    });

    res.status(201).json({ success: true, data: quiz });
  } catch (error) {
    next(error);
  }
};

const listCourseQuizzes = async (req, res, next) => {
  try {
    const course = await getCourseOrThrow(req.params.courseId);
    await assertCourseReadAccess(course, req.user);

    const filter = {
      course: course._id,
      ...(req.user.role === "student" ? { isPublished: true } : {}),
    };

    const quizzes = await Quiz.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: quizzes.map((quiz) => sanitizeQuizForUser(quiz, req.user)) });
  } catch (error) {
    next(error);
  }
};

const getQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate("course", "title instructor");
    if (!quiz) {
      throw new HttpError(404, "Quiz not found");
    }

    await assertCourseReadAccess(quiz.course, req.user);
    res.status(200).json({ success: true, data: sanitizeQuizForUser(quiz, req.user) });
  } catch (error) {
    next(error);
  }
};

const updateQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      throw new HttpError(404, "Quiz not found");
    }

    const course = await getCourseOrThrow(quiz.course);
    assertCourseOwnership(course, req.user);

    Object.assign(quiz, req.body);
    await quiz.save();

    await logActivity({
      actor: req.user._id,
      action: "quiz.update",
      entityType: "Quiz",
      entityId: quiz._id,
      details: { title: quiz.title },
      req,
    });

    res.status(200).json({ success: true, data: quiz });
  } catch (error) {
    next(error);
  }
};

const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      throw new HttpError(404, "Quiz not found");
    }

    const course = await getCourseOrThrow(quiz.course);
    assertCourseOwnership(course, req.user);

    await QuizAttempt.deleteMany({ quiz: quiz._id });
    await quiz.deleteOne();

    await logActivity({
      actor: req.user._id,
      action: "quiz.delete",
      entityType: "Quiz",
      entityId: req.params.id,
      details: { courseId: course._id },
      req,
    });

    res.status(200).json({ success: true, message: "Quiz deleted" });
  } catch (error) {
    next(error);
  }
};

const submitQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      throw new HttpError(404, "Quiz not found");
    }

    await assertStudentEnrolled(quiz.course, req.user._id);

    const existingAttempt = await QuizAttempt.findOne({ quiz: quiz._id, student: req.user._id });
    if (existingAttempt) {
      throw new HttpError(409, "Quiz already submitted");
    }

    const answerMap = new Map(req.body.answers.map((answer) => [String(answer.questionId), answer.selectedOptionIndex]));
    const maxScore = quiz.questions.reduce((sum, question) => sum + question.points, 0);

    const score = quiz.questions.reduce((sum, question) => {
      const selectedOptionIndex = answerMap.get(String(question._id));
      return selectedOptionIndex === question.correctOptionIndex ? sum + question.points : sum;
    }, 0);

    const attempt = await QuizAttempt.create({
      quiz: quiz._id,
      course: quiz.course,
      student: req.user._id,
      answers: req.body.answers,
      score,
      maxScore,
      submittedAt: new Date(),
    });

    await logActivity({
      actor: req.user._id,
      action: "quiz.submit",
      entityType: "QuizAttempt",
      entityId: attempt._id,
      details: { quizId: quiz._id, score, maxScore },
      req,
    });

    res.status(200).json({ success: true, data: attempt });
  } catch (error) {
    next(error.code === 11000 ? new HttpError(409, "Quiz already submitted") : error);
  }
};

const myQuizAttempts = async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find({ student: req.user._id })
      .populate("quiz", "title")
      .populate("course", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: attempts });
  } catch (error) {
    next(error);
  }
};

const getMyQuizAttemptReview = async (req, res, next) => {
  try {
    const attempt = await QuizAttempt.findOne({ _id: req.params.attemptId, student: req.user._id })
      .populate({
        path: "quiz",
        populate: { path: "course", select: "title" },
      })
      .populate("course", "title");

    if (!attempt) {
      throw new HttpError(404, "Quiz attempt not found");
    }

    res.status(200).json({ success: true, data: attempt });
  } catch (error) {
    next(error);
  }
};

const listQuizAttempts = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      throw new HttpError(404, "Quiz not found");
    }

    const course = await getCourseOrThrow(quiz.course);
    assertCourseOwnership(course, req.user);

    const attempts = await QuizAttempt.find({ quiz: quiz._id }).populate("student", "name email").sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: attempts });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createQuiz,
  listCourseQuizzes,
  getQuiz,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
  myQuizAttempts,
  getMyQuizAttemptReview,
  listQuizAttempts,
  quizValidation,
  quizUpdateValidation,
  quizIdValidation,
  attemptIdValidation,
  courseIdValidation,
  submitQuizValidation,
};
