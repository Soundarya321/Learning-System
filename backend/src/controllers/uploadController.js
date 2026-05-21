const path = require("path");
const { logActivity } = require("../utils/activityLogger");

const uploadFile = async (req, res, next) => {
  const publicPath = `/uploads/${path.basename(req.file.path)}`;
  const origin = `${req.protocol}://${req.get("host")}`;

  await logActivity({
    actor: req.user?._id,
    action: "upload.create",
    entityType: "Upload",
    entityId: req.file.filename,
    details: { mimeType: req.file.mimetype, size: req.file.size, publicPath },
    req,
  });

  res.status(201).json({
    success: true,
    message: "File uploaded successfully",
    data: {
      fileName: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: `${origin}${publicPath}`,
      path: publicPath,
    },
  });
};

module.exports = {
  uploadFile,
};
