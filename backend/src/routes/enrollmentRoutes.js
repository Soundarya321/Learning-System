const express = require("express");
const {
  enroll,
  myEnrollments,
  updateProgress,
  enrollValidation,
  updateProgressValidation,
} = require("../controllers/enrollmentController");
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");

const router = express.Router();

router.post("/:courseId", auth, authorize("student"), enrollValidation, validate, enroll);
router.get("/me/list", auth, authorize("student"), myEnrollments);
router.patch("/me/:enrollmentId/progress", auth, authorize("student"), updateProgressValidation, validate, updateProgress);

module.exports = router;
