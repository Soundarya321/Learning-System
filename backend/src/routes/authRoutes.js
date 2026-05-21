const express = require("express");
const { register, login, me, registerValidation, loginValidation } = require("../controllers/authController");
const validate = require("../middleware/validate");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/register", registerValidation, validate, register);
router.post("/login", loginValidation, validate, login);
router.get("/me", auth, me);

module.exports = router;
