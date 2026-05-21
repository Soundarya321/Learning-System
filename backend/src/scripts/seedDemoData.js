require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Quiz = require("../models/Quiz");
const QuizAttempt = require("../models/QuizAttempt");
const Assignment = require("../models/Assignment");
const AssignmentSubmission = require("../models/AssignmentSubmission");
const ActivityLog = require("../models/ActivityLog");

const DEMO_PASSWORD = "Demo@123";

const ensureUser = async ({ name, email, role }) => {
  let user = await User.findOne({ email });

  if (!user) {
    user = new User({ name, email, role, password: DEMO_PASSWORD });
  } else {
    user.name = name;
    user.role = role;
    user.password = DEMO_PASSWORD;
  }

  await user.save();
  return user;
};

const ensureCourse = async ({ instructorId, title, description, category, price, thumbnailUrl, lessons }) => {
  let course = await Course.findOne({ title, instructor: instructorId });

  if (!course) {
    course = new Course({
      instructor: instructorId,
      title,
      description,
      category,
      price,
      thumbnailUrl,
      lessons,
      isPublished: true,
    });
  } else {
    course.description = description;
    course.category = category;
    course.price = price;
    course.thumbnailUrl = thumbnailUrl;
    course.lessons = lessons;
    course.isPublished = true;
  }

  await course.save();
  return course;
};

const upsertQuizAttempt = async ({ quiz, studentId }) => {
  const answers = quiz.questions.map((question, index) => ({
    questionId: question._id,
    selectedOptionIndex: index === 0 ? question.correctOptionIndex : 0,
  }));

  const score = quiz.questions.reduce((sum, question, index) => {
    const selectedOptionIndex = index === 0 ? question.correctOptionIndex : 0;
    return selectedOptionIndex === question.correctOptionIndex ? sum + question.points : sum;
  }, 0);

  const maxScore = quiz.questions.reduce((sum, question) => sum + question.points, 0);

  await QuizAttempt.findOneAndUpdate(
    { quiz: quiz._id, student: studentId },
    {
      quiz: quiz._id,
      course: quiz.course,
      student: studentId,
      answers,
      score,
      maxScore,
      submittedAt: new Date(),
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
};

const ensureActivityLog = async ({ actor, action, entityType, entityId, details }) => {
  const existing = await ActivityLog.findOne({ action, entityId: String(entityId) });

  if (!existing) {
    await ActivityLog.create({
      actor,
      action,
      entityType,
      entityId: String(entityId),
      details,
      ip: "127.0.0.1",
      userAgent: "seed-script",
    });
  }
};

const run = async () => {
  try {
    await connectDB();

    const admin = await ensureUser({
      name: "Demo Admin",
      email: "admin@lmsforge.dev",
      role: "admin",
    });
    const instructor = await ensureUser({
      name: "Demo Instructor",
      email: "instructor@lmsforge.dev",
      role: "instructor",
    });
    const student = await ensureUser({
      name: "Demo Student",
      email: "student@lmsforge.dev",
      role: "student",
    });

    const primaryCourse = await ensureCourse({
      instructorId: instructor._id,
      title: "LMS Demo Masterclass",
      description: "A presentation-ready course that walks through the complete LMS workflow.",
      category: "Full Stack",
      price: 0,
      thumbnailUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
      lessons: [
        {
          title: "Welcome and Course Tour",
          videoUrl: "https://example.com/videos/welcome.mp4",
          notesUrl: "https://example.com/notes/welcome.pdf",
          durationMinutes: 12,
        },
        {
          title: "Authentication and Roles",
          videoUrl: "https://example.com/videos/auth.mp4",
          notesUrl: "https://example.com/notes/auth.pdf",
          durationMinutes: 24,
        },
      ],
    });

    const secondaryCourse = await ensureCourse({
      instructorId: instructor._id,
      title: "MongoDB for Learning Platforms",
      description: "Schema design, progress tracking, and analytics patterns for LMS products.",
      category: "Backend",
      price: 49,
      thumbnailUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
      lessons: [
        {
          title: "Collections and Relationships",
          videoUrl: "https://example.com/videos/mongodb-relationships.mp4",
          notesUrl: "https://example.com/notes/mongodb-relationships.pdf",
          durationMinutes: 18,
        },
      ],
    });

    await Enrollment.findOneAndUpdate(
      { course: primaryCourse._id, student: student._id },
      {
        course: primaryCourse._id,
        student: student._id,
        progress: 40,
        completedAt: null,
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    await Enrollment.findOneAndUpdate(
      { course: secondaryCourse._id, student: student._id },
      {
        course: secondaryCourse._id,
        student: student._id,
        progress: 10,
        completedAt: null,
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    const primaryEnrollmentCount = await Enrollment.countDocuments({ course: primaryCourse._id });
    const secondaryEnrollmentCount = await Enrollment.countDocuments({ course: secondaryCourse._id });
    await Course.findByIdAndUpdate(primaryCourse._id, { enrollmentCount: primaryEnrollmentCount });
    await Course.findByIdAndUpdate(secondaryCourse._id, { enrollmentCount: secondaryEnrollmentCount });

    const quiz = await Quiz.findOneAndUpdate(
      { course: primaryCourse._id, title: "LMS Demo Checkpoint" },
      {
        course: primaryCourse._id,
        instructor: instructor._id,
        title: "LMS Demo Checkpoint",
        description: "Quick knowledge check for the seeded course demo.",
        isPublished: true,
        questions: [
          {
            prompt: "Which role can manage platform statistics?",
            options: ["Student", "Instructor", "Admin"],
            correctOptionIndex: 2,
            points: 2,
          },
          {
            prompt: "Which backend technology is required in this assignment?",
            options: ["Django", "Express.js", "Spring Boot"],
            correctOptionIndex: 1,
            points: 3,
          },
        ],
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    const assignment = await Assignment.findOneAndUpdate(
      { course: primaryCourse._id, title: "Architecture Reflection" },
      {
        course: primaryCourse._id,
        instructor: instructor._id,
        title: "Architecture Reflection",
        description: "Explain the LMS architecture, auth flow, and your API design choices.",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        resourceUrl: "https://example.com/resources/architecture-brief.pdf",
        maxScore: 100,
        isPublished: true,
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    await upsertQuizAttempt({ quiz, studentId: student._id });

    await AssignmentSubmission.findOneAndUpdate(
      { assignment: assignment._id, student: student._id },
      {
        assignment: assignment._id,
        course: primaryCourse._id,
        student: student._id,
        submissionText: "This seeded submission explains the layered architecture and role-based access model.",
        fileUrl: "https://example.com/submissions/architecture-reflection.pdf",
        score: 92,
        feedback: "Strong structure and clear explanation of authentication flow.",
        status: "reviewed",
        submittedAt: new Date(),
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    await ensureActivityLog({
      actor: admin._id,
      action: "seed.ready",
      entityType: "Seed",
      entityId: primaryCourse._id,
      details: { message: "Demo dataset prepared" },
    });
    await ensureActivityLog({
      actor: instructor._id,
      action: "course.demo.available",
      entityType: "Course",
      entityId: primaryCourse._id,
      details: { title: primaryCourse.title },
    });
    await ensureActivityLog({
      actor: student._id,
      action: "assignment.demo.reviewed",
      entityType: "AssignmentSubmission",
      entityId: assignment._id,
      details: { score: 92 },
    });

    console.log("Demo seed completed.");
    console.log("Demo accounts:");
    console.log(`Admin: admin@lmsforge.dev / ${DEMO_PASSWORD}`);
    console.log(`Instructor: instructor@lmsforge.dev / ${DEMO_PASSWORD}`);
    console.log(`Student: student@lmsforge.dev / ${DEMO_PASSWORD}`);
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    setTimeout(() => process.exit(), 0);
  }
};

run();
