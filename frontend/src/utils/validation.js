const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const urlPattern = /^https?:\/\/.+/i;

const hasText = (value) => typeof value === "string" && value.trim().length > 0;

export const validateLogin = (values) => {
  const errors = {};

  if (!emailPattern.test(values.email || "")) {
    errors.email = "Enter a valid email address.";
  }

  if (!hasText(values.password)) {
    errors.password = "Password is required.";
  }

  return errors;
};

export const validateRegister = (values) => {
  const errors = validateLogin(values);

  if (!hasText(values.name) || values.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  if ((values.password || "").length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  return errors;
};

export const validateCourse = (values) => {
  const errors = {};

  if (!hasText(values.title) || values.title.trim().length < 3) {
    errors.title = "Title must be at least 3 characters.";
  }

  if (!hasText(values.description) || values.description.trim().length < 10) {
    errors.description = "Description must be at least 10 characters.";
  }

  if (!hasText(values.category)) {
    errors.category = "Category is required.";
  }

  if (Number(values.price) < 0) {
    errors.price = "Price cannot be negative.";
  }

  if (hasText(values.thumbnailUrl) && !urlPattern.test(values.thumbnailUrl)) {
    errors.thumbnailUrl = "Asset URL must start with http:// or https://.";
  }

  return errors;
};

export const validateLesson = (values) => {
  const errors = {};

  if (!hasText(values.title) || values.title.trim().length < 3) {
    errors.title = "Lesson title must be at least 3 characters.";
  }

  if (hasText(values.videoUrl) && !urlPattern.test(values.videoUrl)) {
    errors.videoUrl = "Video URL must start with http:// or https://.";
  }

  if (hasText(values.notesUrl) && !urlPattern.test(values.notesUrl)) {
    errors.notesUrl = "Notes URL must start with http:// or https://.";
  }

  if (Number(values.durationMinutes) < 0) {
    errors.durationMinutes = "Duration cannot be negative.";
  }

  return errors;
};

export const validateQuiz = (values) => {
  const errors = {};

  if (!hasText(values.courseId)) {
    errors.courseId = "Select a course.";
  }

  if (!hasText(values.title) || values.title.trim().length < 3) {
    errors.title = "Quiz title must be at least 3 characters.";
  }

  values.questions.forEach((question, questionIndex) => {
    if (!hasText(question.prompt)) {
      errors[`question-${questionIndex}-prompt`] = "Question prompt is required.";
    }

    if (!Array.isArray(question.options) || question.options.filter(hasText).length < 2) {
      errors[`question-${questionIndex}-options`] = "At least two filled options are required.";
    }

    if (Number(question.correctOptionIndex) < 0 || Number(question.correctOptionIndex) >= question.options.length) {
      errors[`question-${questionIndex}-correctOptionIndex`] = "Correct option index must match an existing option.";
    }

    if (Number(question.points) < 1) {
      errors[`question-${questionIndex}-points`] = "Points must be at least 1.";
    }
  });

  return errors;
};

export const validateQuizSubmission = (quiz, answers) => {
  const errors = {};

  quiz?.questions?.forEach((question) => {
    if (answers[question._id] === undefined) {
      errors[question._id] = "Select an option for this question.";
    }
  });

  return errors;
};

export const validateAssignment = (values) => {
  const errors = {};

  if (!hasText(values.courseId)) {
    errors.courseId = "Select a course.";
  }

  if (!hasText(values.title) || values.title.trim().length < 3) {
    errors.title = "Assignment title must be at least 3 characters.";
  }

  if (hasText(values.resourceUrl) && !urlPattern.test(values.resourceUrl)) {
    errors.resourceUrl = "Resource URL must start with http:// or https://.";
  }

  if (Number(values.maxScore) < 0) {
    errors.maxScore = "Max score cannot be negative.";
  }

  return errors;
};

export const validateAssignmentSubmission = (values) => {
  const errors = {};

  if (!hasText(values.submissionText) && !hasText(values.fileUrl)) {
    errors.submissionText = "Add notes or a file URL before submitting.";
  }

  if (hasText(values.fileUrl) && !urlPattern.test(values.fileUrl)) {
    errors.fileUrl = "File URL must start with http:// or https://.";
  }

  return errors;
};

export const validateAssignmentReview = (values) => {
  const errors = {};

  if (values.score !== undefined && Number(values.score) < 0) {
    errors.score = "Score cannot be negative.";
  }

  return errors;
};
