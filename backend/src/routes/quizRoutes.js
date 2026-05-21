const express = require("express");
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const {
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
} = require("../controllers/quizController");

const router = express.Router();

router.get("/course/:courseId", auth, courseIdValidation, validate, listCourseQuizzes);
router.get("/me/attempts", auth, authorize("student"), myQuizAttempts);
router.get("/attempts/:attemptId", auth, authorize("student"), attemptIdValidation, validate, getMyQuizAttemptReview);
router.get("/:id", auth, quizIdValidation, validate, getQuiz);
router.get("/:id/attempts", auth, authorize("instructor", "admin"), quizIdValidation, validate, listQuizAttempts);
router.post("/", auth, authorize("instructor", "admin"), quizValidation, validate, createQuiz);
router.post("/:id/submit", auth, authorize("student"), submitQuizValidation, validate, submitQuiz);
router.patch("/:id", auth, authorize("instructor", "admin"), quizUpdateValidation, validate, updateQuiz);
router.delete("/:id", auth, authorize("instructor", "admin"), quizIdValidation, validate, deleteQuiz);

module.exports = router;
