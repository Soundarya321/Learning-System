const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    videoUrl: { type: String },
    notesUrl: { type: String },
    durationMinutes: { type: Number, min: 0, default: 0 },
  }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String },
    price: { type: Number, min: 0, default: 0 },
    isPublished: { type: Boolean, default: true },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    lessons: { type: [lessonSchema], default: [] },
    enrollmentCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
