const express = require("express");
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const { listActivityLogs } = require("../controllers/activityLogController");

const router = express.Router();

router.get("/", auth, authorize("admin"), listActivityLogs);

module.exports = router;
