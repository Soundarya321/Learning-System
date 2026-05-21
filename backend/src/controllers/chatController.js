const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Quiz = require("../models/Quiz");
const Assignment = require("../models/Assignment");

const normalizeText = (value = "") => value.toLowerCase().replace(/[^a-z0-9\s]/g, " ");

const formatPrice = (value) => {
  const price = Number(value ?? 0);
  return price === 0 ? "Free" : `$${price}`;
};

const splitWords = (value = "") =>
  normalizeText(value)
    .split(/\s+/)
    .filter((word) => word.length > 3);

const buildCatalogSnapshot = (courses) => {
  const totalLessons = courses.reduce((sum, course) => sum + (course.lessons?.length || 0), 0);
  const totalEnrollments = courses.reduce((sum, course) => sum + Number(course.enrollmentCount || 0), 0);
  const prices = courses.map((course) => Number(course.price || 0));
  const lowestPrice = prices.length ? Math.min(...prices) : 0;
  const highestPrice = prices.length ? Math.max(...prices) : 0;
  const freeCourses = courses.filter((course) => Number(course.price || 0) === 0).length;

  const categoryTotals = courses.reduce((accumulator, course) => {
    const category = course.category || "General";
    accumulator[category] = (accumulator[category] || 0) + 1;
    return accumulator;
  }, {});

  const topCategories = Object.entries(categoryTotals)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3)
    .map(([category, count]) => `${category} (${count})`);

  return {
    totalCourses: courses.length,
    totalLessons,
    totalEnrollments,
    lowestPrice,
    highestPrice,
    freeCourses,
    topCategories,
  };
};

const findMatchingCourse = (courses, message) => {
  const normalizedMessage = normalizeText(message);

  return courses.find((course) => {
    const title = normalizeText(course.title || "");
    const category = normalizeText(course.category || "");

    if (title && normalizedMessage.includes(title)) {
      return true;
    }

    if (category && normalizedMessage.includes(category)) {
      return true;
    }

    return splitWords(course.title || course.category || "").some((word) => normalizedMessage.includes(word));
  });
};

const buildCourseListReply = (courses) => {
  if (!courses.length) {
    return {
      reply: "No courses are published yet. Once courses are added, I can answer questions about prices, lessons, and enrollment.",
      suggestions: ["How do I enroll?", "Do you have quizzes and assignments?"],
    };
  }

  const snapshot = buildCatalogSnapshot(courses);
  const sampleCourses = courses.slice(0, 3).map((course) => `${course.title} (${formatPrice(course.price)})`).join(", ");

  return {
    reply: `The LMS currently offers ${snapshot.totalCourses} published courses. A few examples are ${sampleCourses}. Prices range from ${formatPrice(snapshot.lowestPrice)} to ${formatPrice(snapshot.highestPrice)}.`,
    suggestions: ["How much does a course cost?", "Which course is free?", "How do I enroll?"],
  };
};

const buildReply = async (message) => {
  const courses = await Course.find({ isPublished: true })
    .populate("instructor", "name")
    .sort({ createdAt: -1 })
    .lean();

  const snapshot = buildCatalogSnapshot(courses);
  const matchedCourse = findMatchingCourse(courses, message);
  const normalizedMessage = normalizeText(message);

  if (/(^|\s)(hi|hello|hey|help)(\s|$)/.test(normalizedMessage)) {
    return {
      reply: "Ask me about courses, prices, enrollment, quizzes, assignments, instructors, or admin access.",
      suggestions: ["What courses are available?", "How much does a course cost?", "How do I enroll?"],
    };
  }

  if (/(price|cost|fee|tuition|how much)/.test(normalizedMessage)) {
    if (matchedCourse) {
      return {
        reply: `${matchedCourse.title} costs ${formatPrice(matchedCourse.price)}. ${matchedCourse.lessons?.length || 0} lessons are included, and the instructor is ${matchedCourse.instructor?.name || "TBA"}.`,
        suggestions: ["What is included in this course?", "Show me the course details", "What other courses are available?"],
      };
    }

    if (!courses.length) {
      return {
        reply: "I could not find any published courses yet, so I cannot calculate pricing right now.",
        suggestions: ["What courses are available?", "How do I enroll?"],
      };
    }

    return {
      reply: `The current catalog ranges from ${formatPrice(snapshot.lowestPrice)} to ${formatPrice(snapshot.highestPrice)}. There are ${snapshot.freeCourses} free courses and ${snapshot.totalCourses - snapshot.freeCourses} paid courses.`,
      suggestions: ["Which course is free?", "What courses are available?", "Show me a specific course price"],
    };
  }

  if (/(course|program|catalog|available|list)/.test(normalizedMessage)) {
    return buildCourseListReply(courses);
  }

  if (/(lesson|lessons|content|duration)/.test(normalizedMessage)) {
    if (matchedCourse) {
      return {
        reply: `${matchedCourse.title} has ${matchedCourse.lessons?.length || 0} lesson(s) and ${matchedCourse.enrollmentCount || 0} enrollment(s). ${matchedCourse.lessons?.length ? `The first lesson is ${matchedCourse.lessons[0].title}.` : "No lesson content has been added yet."}`,
        suggestions: ["Tell me about enrollment", "How much does this course cost?", "What is the course category?"],
      };
    }

    return {
      reply: courses.length
        ? `Across the catalog there are ${snapshot.totalLessons} total lesson(s) in ${snapshot.totalCourses} published course(s).`
        : "There are no published courses yet, so I cannot summarize lessons.",
      suggestions: ["What courses are available?", "How much does a course cost?"],
    };
  }

  if (/(enroll|register|join|signup|sign up)/.test(normalizedMessage)) {
    return {
      reply: "Students can open a course page and choose Enroll in this course. If they are not signed in yet, they should create a student account or log in first.",
      suggestions: ["Do you have quizzes and assignments?", "What courses are available?"],
    };
  }

  if (/(quiz|assignment|assessment|submit)/.test(normalizedMessage)) {
    const quizCount = await Quiz.countDocuments({ isPublished: true });
    const assignmentCount = await Assignment.countDocuments({ isPublished: true });

    return {
      reply: `The LMS currently has ${quizCount} published quiz component(s) and ${assignmentCount} published assignment(s). Enrolled learners can use the protected quiz and assignment areas, while instructors review work from their own dashboard.`,
      suggestions: ["How do I enroll?", "Who can create courses?", "What courses are available?"],
    };
  }

  if (/(instructor|teacher|admin|portal|dashboard|role)/.test(normalizedMessage)) {
    return {
      reply: "Instructors can create courses, lessons, quizzes, and assignments. Admins can review analytics and activity logs. Students use dashboards for progress, quizzes, and submissions.",
      suggestions: ["What courses are available?", "How much does a course cost?", "How do I enroll?"],
    };
  }

  if (/(recommend|best|suggest)/.test(normalizedMessage)) {
    const recommendation = courses[0];

    if (recommendation) {
      return {
        reply: `A good starting point is ${recommendation.title}, a ${recommendation.category || "general"} course priced at ${formatPrice(recommendation.price)}.`,
        suggestions: ["Show more courses", "How much does it cost?", "What lessons are included?"],
      };
    }
  }

  return {
    reply: courses.length
      ? `I can help with ${snapshot.totalCourses} published courses, pricing, enrollment, quizzes, assignments, and role-based access. Ask me for a course name or say "show courses".`
      : "I can help with enrollment, quizzes, assignments, and role-based access once courses are added.",
    suggestions: courses.length
      ? ["What courses are available?", "How much does a course cost?", "Do you have quizzes and assignments?"]
      : ["How do I enroll?", "Who can create courses?"],
  };
};

const respond = async (req, res, next) => {
  try {
    const message = String(req.body.message || req.body.text || "").trim();

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const payload = await buildReply(message);

    res.status(200).json({
      success: true,
      data: {
        message,
        reply: payload.reply,
        suggestions: payload.suggestions || [],
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  respond,
};