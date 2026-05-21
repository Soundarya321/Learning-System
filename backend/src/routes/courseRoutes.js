const express = require("express");
const {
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
} = require("../controllers/courseController");
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");

const router = express.Router();

router.get("/", listCoursesValidation, validate, listCourses);
router.get("/mine/list", auth, authorize("instructor", "admin"), listInstructorCourses);
router.get("/:id", courseIdValidation, validate, getCourse);

router.post("/", auth, authorize("instructor", "admin"), createCourseValidation, validate, createCourse);
router.patch("/:id", auth, authorize("instructor", "admin"), updateCourseValidation, validate, updateCourse);
router.delete("/:id", auth, authorize("instructor", "admin"), courseIdValidation, validate, deleteCourse);
router.post("/:courseId/lessons", auth, authorize("instructor", "admin"), lessonValidation, validate, addLesson);
router.patch("/:courseId/lessons/:lessonId", auth, authorize("instructor", "admin"), lessonUpdateValidation, validate, updateLesson);
router.delete("/:courseId/lessons/:lessonId", auth, authorize("instructor", "admin"), lessonIdValidation, validate, deleteLesson);

module.exports = router;
