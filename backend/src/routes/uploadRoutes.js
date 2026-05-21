const express = require("express");
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const upload = require("../middleware/upload");
const { uploadFile } = require("../controllers/uploadController");

const router = express.Router();

router.post("/single", auth, authorize("instructor", "admin"), upload.single("file"), uploadFile);

module.exports = router;
