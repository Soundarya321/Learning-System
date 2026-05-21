const ActivityLog = require("../models/ActivityLog");

const listActivityLogs = async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit || 50), 200);
    const logs = await ActivityLog.find()
      .populate("actor", "name email role")
      .sort({ createdAt: -1 })
      .limit(limit);

    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listActivityLogs,
};
