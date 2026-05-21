const express = require("express");
const { respond } = require("../controllers/chatController");

const router = express.Router();

router.post("/", respond);

module.exports = router;