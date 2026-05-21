const express = require("express");
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const {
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
} = require("../controllers/assignmentController");

const router = express.Router();

router.get("/course/:courseId", auth, assignmentCourseIdValidation, validate, listCourseAssignments);
router.get("/me/submissions", auth, authorize("student"), myAssignmentSubmissions);
router.get("/:id", auth, assignmentIdValidation, validate, getAssignment);
router.get("/:id/submissions", auth, authorize("instructor", "admin"), assignmentIdValidation, validate, listAssignmentSubmissions);
router.post("/", auth, authorize("instructor", "admin"), assignmentValidation, validate, createAssignment);
router.post("/:id/submit", auth, authorize("student"), submitAssignmentValidation, validate, submitAssignment);
router.patch("/:id", auth, authorize("instructor", "admin"), assignmentUpdateValidation, validate, updateAssignment);
router.patch("/submissions/:submissionId/review", auth, authorize("instructor", "admin"), reviewSubmissionValidation, validate, reviewAssignmentSubmission);
router.delete("/:id", auth, authorize("instructor", "admin"), assignmentIdValidation, validate, deleteAssignment);

module.exports = router;
