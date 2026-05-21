const express = require("express");
const { getPlatformStats, listUsers, getUser, updateUser, deleteUser } = require("../controllers/adminController");
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const { body, param } = require("express-validator");

const userIdValidation = [param("id").isMongoId().withMessage("Invalid user id")];
const updateUserValidation = [
	param("id").isMongoId().withMessage("Invalid user id"),
	body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
	body("email").optional().isEmail().withMessage("Email must be valid"),
	body("role").optional().isIn(["student", "instructor", "admin"]).withMessage("Invalid role"),
];

const router = express.Router();

router.use(auth, authorize("admin"));

router.get("/stats", getPlatformStats);
router.get("/users", listUsers);
router.get("/users/:id", userIdValidation, validate, getUser);
router.patch("/users/:id", updateUserValidation, validate, updateUser);
router.delete("/users/:id", userIdValidation, validate, deleteUser);

module.exports = router;
