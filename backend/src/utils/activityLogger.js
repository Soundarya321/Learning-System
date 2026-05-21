const ActivityLog = require("../models/ActivityLog");

const logActivity = async ({ actor, action, entityType, entityId, details, req }) => {
  try {
    await ActivityLog.create({
      actor: actor || null,
      action,
      entityType,
      entityId: String(entityId),
      details,
      ip: req?.ip,
      userAgent: req?.get?.("user-agent"),
    });
  } catch (error) {
    console.error("Activity log failed:", error.message);
  }
};

module.exports = {
  logActivity,
};
