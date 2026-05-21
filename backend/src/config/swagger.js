const swaggerUi = require("swagger-ui-express");

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const jsonContent = (schema) => ({ "application/json": { schema } });
const multipartContent = (schema) => ({ "multipart/form-data": { schema } });
const response = (description, schema) => ({ description, content: jsonContent(schema) });
const pathParam = (name, description = `${name} path parameter`) => ({
  in: "path",
  name,
  required: true,
  description,
  schema: { type: "string" },
});

const commonErrorResponses = {
  400: response("Validation error", ref("ErrorResponse")),
  401: response("Unauthorized", ref("ErrorResponse")),
  403: response("Forbidden", ref("ErrorResponse")),
  404: response("Resource not found", ref("ErrorResponse")),
};

const buildSwaggerSpec = () => ({
  openapi: "3.0.3",
  info: {
    title: "LMS API",
    version: "1.0.0",
    description: "Complete API reference for the LMS starter application.",
  },
  servers: [{ url: "http://localhost:5000/api/v1", description: "Local development" }],
  tags: [
    { name: "Health" },
    { name: "Auth" },
    { name: "Courses" },
    { name: "Lessons" },
    { name: "Enrollments" },
    { name: "Admin" },
    { name: "Uploads" },
    { name: "Quizzes" },
    { name: "Assignments" },
    { name: "Activity Logs" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Validation error" },
          stack: { type: "string", nullable: true },
        },
      },
      Pagination: {
        type: "object",
        properties: {
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 10 },
          total: { type: "integer", example: 2 },
          pages: { type: "integer", example: 1 },
        },
      },
      MessageResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string", example: "Operation completed" },
        },
      },
      PublicUser: {
        type: "object",
        properties: {
          id: { type: "string", example: "682a97e41742ce7d6b7066b0" },
          _id: { type: "string", example: "682a97e41742ce7d6b7066b0" },
          name: { type: "string", example: "Demo Instructor" },
          email: { type: "string", example: "instructor@lmsforge.dev" },
          role: { type: "string", enum: ["student", "instructor", "admin"], example: "instructor" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      AuthRegisterRequest: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name: { type: "string", example: "Demo Student" },
          email: { type: "string", example: "student@lmsforge.dev" },
          password: { type: "string", example: "Demo@123" },
          role: { type: "string", enum: ["student", "instructor", "admin"], example: "student" },
        },
      },
      AuthLoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", example: "student@lmsforge.dev" },
          password: { type: "string", example: "Demo@123" },
        },
      },
      AuthPayload: {
        type: "object",
        properties: {
          token: { type: "string", example: "jwt-token" },
          user: { $ref: "#/components/schemas/PublicUser" },
        },
      },
      AuthSuccessResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string", example: "Login successful" },
          data: { $ref: "#/components/schemas/AuthPayload" },
        },
      },
      MeResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { $ref: "#/components/schemas/PublicUser" },
        },
      },
      Lesson: {
        type: "object",
        properties: {
          _id: { type: "string" },
          title: { type: "string", example: "Authentication and Roles" },
          videoUrl: { type: "string", nullable: true, example: "https://example.com/videos/auth.mp4" },
          notesUrl: { type: "string", nullable: true, example: "https://example.com/notes/auth.pdf" },
          durationMinutes: { type: "number", example: 24 },
        },
      },
      LessonCreateRequest: {
        type: "object",
        required: ["title"],
        properties: {
          title: { type: "string" },
          videoUrl: { type: "string", nullable: true },
          notesUrl: { type: "string", nullable: true },
          durationMinutes: { type: "number", example: 15 },
        },
      },
      LessonUpdateRequest: {
        type: "object",
        properties: {
          title: { type: "string" },
          videoUrl: { type: "string", nullable: true },
          notesUrl: { type: "string", nullable: true },
          durationMinutes: { type: "number" },
        },
      },
      Course: {
        type: "object",
        properties: {
          _id: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          category: { type: "string" },
          thumbnailUrl: { type: "string", nullable: true },
          price: { type: "number" },
          isPublished: { type: "boolean" },
          instructor: {
            oneOf: [{ type: "string" }, { $ref: "#/components/schemas/PublicUser" }],
          },
          lessons: {
            type: "array",
            items: { $ref: "#/components/schemas/Lesson" },
          },
          enrollmentCount: { type: "integer", example: 1 },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      CourseCreateRequest: {
        type: "object",
        required: ["title", "description", "category"],
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          category: { type: "string" },
          thumbnailUrl: { type: "string", nullable: true },
          price: { type: "number", example: 0 },
          isPublished: { type: "boolean", example: true },
        },
      },
      CourseUpdateRequest: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          category: { type: "string" },
          thumbnailUrl: { type: "string", nullable: true },
          price: { type: "number" },
          isPublished: { type: "boolean" },
        },
      },
      CourseResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { $ref: "#/components/schemas/Course" },
        },
      },
      CourseArrayResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Course" },
          },
        },
      },
      CourseListResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: {
            type: "object",
            properties: {
              items: { type: "array", items: { $ref: "#/components/schemas/Course" } },
              pagination: { $ref: "#/components/schemas/Pagination" },
            },
          },
        },
      },
      Enrollment: {
        type: "object",
        properties: {
          _id: { type: "string" },
          student: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/PublicUser" }] },
          course: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/Course" }] },
          progress: { type: "number", example: 40 },
          completedAt: { type: "string", format: "date-time", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      EnrollmentResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { $ref: "#/components/schemas/Enrollment" },
        },
      },
      EnrollmentArrayResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { type: "array", items: { $ref: "#/components/schemas/Enrollment" } },
        },
      },
      ProgressUpdateRequest: {
        type: "object",
        required: ["progress"],
        properties: {
          progress: { type: "number", minimum: 0, maximum: 100, example: 75 },
        },
      },
      RoleCount: {
        type: "object",
        properties: {
          role: { type: "string", example: "student" },
          count: { type: "integer", example: 1 },
        },
      },
      PlatformStatsResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: {
            type: "object",
            properties: {
              totals: {
                type: "object",
                properties: {
                  users: { type: "integer" },
                  courses: { type: "integer" },
                  enrollments: { type: "integer" },
                  quizzes: { type: "integer" },
                  assignments: { type: "integer" },
                  activityLogs: { type: "integer" },
                },
              },
              usersByRole: { type: "array", items: { $ref: "#/components/schemas/RoleCount" } },
            },
          },
        },
      },
      UserArrayResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { type: "array", items: { $ref: "#/components/schemas/PublicUser" } },
        },
      },
      UploadResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string", example: "File uploaded successfully" },
          data: {
            type: "object",
            properties: {
              fileName: { type: "string" },
              mimeType: { type: "string" },
              size: { type: "integer" },
              url: { type: "string" },
              path: { type: "string" },
            },
          },
        },
      },
      UploadRequest: {
        type: "object",
        required: ["file"],
        properties: {
          file: { type: "string", format: "binary" },
        },
      },
      QuizQuestion: {
        type: "object",
        properties: {
          _id: { type: "string" },
          prompt: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          correctOptionIndex: { type: "integer" },
          points: { type: "integer" },
        },
      },
      StudentQuizQuestion: {
        type: "object",
        properties: {
          _id: { type: "string" },
          prompt: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          points: { type: "integer" },
        },
      },
      Quiz: {
        type: "object",
        properties: {
          _id: { type: "string" },
          course: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/Course" }] },
          instructor: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/PublicUser" }] },
          title: { type: "string" },
          description: { type: "string" },
          isPublished: { type: "boolean" },
          questions: { type: "array", items: { $ref: "#/components/schemas/QuizQuestion" } },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      StudentQuiz: {
        type: "object",
        properties: {
          _id: { type: "string" },
          course: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/Course" }] },
          instructor: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/PublicUser" }] },
          title: { type: "string" },
          description: { type: "string" },
          isPublished: { type: "boolean" },
          questions: { type: "array", items: { $ref: "#/components/schemas/StudentQuizQuestion" } },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      QuizCreateRequest: {
        type: "object",
        required: ["courseId", "title", "questions"],
        properties: {
          courseId: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          isPublished: { type: "boolean" },
          questions: { type: "array", items: { $ref: "#/components/schemas/QuizQuestion" } },
        },
      },
      QuizUpdateRequest: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          isPublished: { type: "boolean" },
          questions: { type: "array", items: { $ref: "#/components/schemas/QuizQuestion" } },
        },
      },
      QuizResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { oneOf: [{ $ref: "#/components/schemas/Quiz" }, { $ref: "#/components/schemas/StudentQuiz" }] },
        },
      },
      QuizArrayResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: {
            type: "array",
            items: { oneOf: [{ $ref: "#/components/schemas/Quiz" }, { $ref: "#/components/schemas/StudentQuiz" }] },
          },
        },
      },
      QuizAnswer: {
        type: "object",
        properties: {
          questionId: { type: "string" },
          selectedOptionIndex: { type: "integer" },
        },
      },
      QuizSubmitRequest: {
        type: "object",
        required: ["answers"],
        properties: {
          answers: { type: "array", items: { $ref: "#/components/schemas/QuizAnswer" } },
        },
      },
      QuizAttempt: {
        type: "object",
        properties: {
          _id: { type: "string" },
          quiz: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/Quiz" }] },
          course: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/Course" }] },
          student: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/PublicUser" }] },
          answers: { type: "array", items: { $ref: "#/components/schemas/QuizAnswer" } },
          score: { type: "integer" },
          maxScore: { type: "integer" },
          submittedAt: { type: "string", format: "date-time" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      QuizAttemptResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { $ref: "#/components/schemas/QuizAttempt" },
        },
      },
      QuizAttemptArrayResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { type: "array", items: { $ref: "#/components/schemas/QuizAttempt" } },
        },
      },
      Assignment: {
        type: "object",
        properties: {
          _id: { type: "string" },
          course: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/Course" }] },
          instructor: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/PublicUser" }] },
          title: { type: "string" },
          description: { type: "string" },
          dueDate: { type: "string", format: "date-time", nullable: true },
          resourceUrl: { type: "string", nullable: true },
          maxScore: { type: "number" },
          isPublished: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      AssignmentCreateRequest: {
        type: "object",
        required: ["courseId", "title"],
        properties: {
          courseId: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          dueDate: { type: "string", format: "date-time", nullable: true },
          resourceUrl: { type: "string", nullable: true },
          maxScore: { type: "number" },
          isPublished: { type: "boolean" },
        },
      },
      AssignmentUpdateRequest: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          dueDate: { type: "string", format: "date-time", nullable: true },
          resourceUrl: { type: "string", nullable: true },
          maxScore: { type: "number" },
          isPublished: { type: "boolean" },
        },
      },
      AssignmentResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { $ref: "#/components/schemas/Assignment" },
        },
      },
      AssignmentArrayResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { type: "array", items: { $ref: "#/components/schemas/Assignment" } },
        },
      },
      AssignmentSubmission: {
        type: "object",
        properties: {
          _id: { type: "string" },
          assignment: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/Assignment" }] },
          course: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/Course" }] },
          student: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/PublicUser" }] },
          submissionText: { type: "string" },
          fileUrl: { type: "string", nullable: true },
          score: { type: "number", nullable: true },
          feedback: { type: "string", nullable: true },
          status: { type: "string", enum: ["submitted", "reviewed"] },
          submittedAt: { type: "string", format: "date-time" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      AssignmentSubmissionRequest: {
        type: "object",
        properties: {
          submissionText: { type: "string" },
          fileUrl: { type: "string", nullable: true },
        },
      },
      AssignmentReviewRequest: {
        type: "object",
        properties: {
          score: { type: "number" },
          feedback: { type: "string" },
          status: { type: "string", enum: ["submitted", "reviewed"] },
        },
      },
      AssignmentSubmissionResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { $ref: "#/components/schemas/AssignmentSubmission" },
        },
      },
      AssignmentSubmissionArrayResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { type: "array", items: { $ref: "#/components/schemas/AssignmentSubmission" } },
        },
      },
      ActivityLog: {
        type: "object",
        properties: {
          _id: { type: "string" },
          actor: { oneOf: [{ type: "string" }, { $ref: "#/components/schemas/PublicUser" }, { type: "null" }] },
          action: { type: "string" },
          entityType: { type: "string" },
          entityId: { type: "string" },
          details: { type: "object", additionalProperties: true },
          ip: { type: "string", nullable: true },
          userAgent: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      ActivityLogArrayResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { type: "array", items: { $ref: "#/components/schemas/ActivityLog" } },
        },
      },
      HealthResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string", example: "LMS API is healthy" },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Check API health",
        responses: { 200: response("API health status", ref("HealthResponse")) },
      },
    },
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a new user",
        requestBody: { required: true, content: jsonContent(ref("AuthRegisterRequest")) },
        responses: { 201: response("Authenticated user payload", ref("AuthSuccessResponse")), 400: response("Validation error", ref("ErrorResponse")), 409: response("User already exists", ref("ErrorResponse")) },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login and receive a JWT token",
        requestBody: { required: true, content: jsonContent(ref("AuthLoginRequest")) },
        responses: { 200: response("Authenticated user payload", ref("AuthSuccessResponse")), 400: response("Validation error", ref("ErrorResponse")), 401: response("Invalid credentials", ref("ErrorResponse")) },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Get current authenticated user",
        security: [{ bearerAuth: [] }],
        responses: { 200: response("Current user", ref("MeResponse")), 401: response("Unauthorized", ref("ErrorResponse")) },
      },
    },
    "/courses": {
      get: {
        tags: ["Courses"],
        summary: "List all courses with pagination",
        parameters: [
          { in: "query", name: "page", schema: { type: "integer" } },
          { in: "query", name: "limit", schema: { type: "integer" } },
          { in: "query", name: "category", schema: { type: "string" } },
          { in: "query", name: "search", schema: { type: "string" } },
        ],
        responses: { 200: response("Course list with pagination", ref("CourseListResponse")), 400: response("Validation error", ref("ErrorResponse")) },
      },
      post: {
        tags: ["Courses"],
        summary: "Create a course",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: jsonContent(ref("CourseCreateRequest")) },
        responses: { 201: response("Created course", ref("CourseResponse")), ...commonErrorResponses },
      },
    },
    "/courses/mine/list": {
      get: {
        tags: ["Courses"],
        summary: "List instructor-owned courses or all courses for admin",
        security: [{ bearerAuth: [] }],
        responses: { 200: response("Owned courses", ref("CourseArrayResponse")), 401: response("Unauthorized", ref("ErrorResponse")), 403: response("Forbidden", ref("ErrorResponse")) },
      },
    },
    "/courses/{id}": {
      get: {
        tags: ["Courses"],
        summary: "Get a course by id",
        parameters: [pathParam("id", "Course id")],
        responses: { 200: response("Course detail", ref("CourseResponse")), 400: response("Validation error", ref("ErrorResponse")), 404: response("Course not found", ref("ErrorResponse")) },
      },
      patch: {
        tags: ["Courses"],
        summary: "Update a course",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Course id")],
        requestBody: { required: true, content: jsonContent(ref("CourseUpdateRequest")) },
        responses: { 200: response("Updated course", ref("CourseResponse")), ...commonErrorResponses },
      },
      delete: {
        tags: ["Courses"],
        summary: "Delete a course",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Course id")],
        responses: { 200: response("Delete confirmation", ref("MessageResponse")), ...commonErrorResponses },
      },
    },
    "/courses/{courseId}/lessons": {
      post: {
        tags: ["Lessons"],
        summary: "Add a lesson to a course",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("courseId", "Course id")],
        requestBody: { required: true, content: jsonContent(ref("LessonCreateRequest")) },
        responses: { 201: response("Course with appended lesson", ref("CourseResponse")), ...commonErrorResponses },
      },
    },
    "/courses/{courseId}/lessons/{lessonId}": {
      patch: {
        tags: ["Lessons"],
        summary: "Update a lesson",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("courseId", "Course id"), pathParam("lessonId", "Lesson id")],
        requestBody: { required: true, content: jsonContent(ref("LessonUpdateRequest")) },
        responses: { 200: response("Course with updated lesson", ref("CourseResponse")), ...commonErrorResponses },
      },
      delete: {
        tags: ["Lessons"],
        summary: "Delete a lesson",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("courseId", "Course id"), pathParam("lessonId", "Lesson id")],
        responses: { 200: response("Course with remaining lessons", ref("CourseResponse")), ...commonErrorResponses },
      },
    },
    "/enrollments/{courseId}": {
      post: {
        tags: ["Enrollments"],
        summary: "Enroll the current student in a course",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("courseId", "Course id")],
        responses: { 200: response("Enrollment record", ref("EnrollmentResponse")), ...commonErrorResponses, 409: response("Already enrolled", ref("ErrorResponse")) },
      },
    },
    "/enrollments/me/list": {
      get: {
        tags: ["Enrollments"],
        summary: "List current student enrollments",
        security: [{ bearerAuth: [] }],
        responses: { 200: response("Enrolled courses", ref("EnrollmentArrayResponse")), 401: response("Unauthorized", ref("ErrorResponse")), 403: response("Forbidden", ref("ErrorResponse")) },
      },
    },
    "/enrollments/me/{enrollmentId}/progress": {
      patch: {
        tags: ["Enrollments"],
        summary: "Update learning progress for an enrollment",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("enrollmentId", "Enrollment id")],
        requestBody: { required: true, content: jsonContent(ref("ProgressUpdateRequest")) },
        responses: { 200: response("Updated enrollment", ref("EnrollmentResponse")), ...commonErrorResponses },
      },
    },
    "/admin/stats": {
      get: {
        tags: ["Admin"],
        summary: "Get admin platform statistics",
        security: [{ bearerAuth: [] }],
        responses: { 200: response("Platform metrics", ref("PlatformStatsResponse")), 401: response("Unauthorized", ref("ErrorResponse")), 403: response("Forbidden", ref("ErrorResponse")) },
      },
    },
    "/admin/users": {
      get: {
        tags: ["Admin"],
        summary: "List all users",
        security: [{ bearerAuth: [] }],
        responses: { 200: response("User list", ref("UserArrayResponse")), 401: response("Unauthorized", ref("ErrorResponse")), 403: response("Forbidden", ref("ErrorResponse")) },
      },
    },
    "/admin/logs": {
      get: {
        tags: ["Activity Logs"],
        summary: "List recent activity logs",
        security: [{ bearerAuth: [] }],
        parameters: [{ in: "query", name: "limit", schema: { type: "integer", example: 50 } }],
        responses: { 200: response("Activity logs", ref("ActivityLogArrayResponse")), 401: response("Unauthorized", ref("ErrorResponse")), 403: response("Forbidden", ref("ErrorResponse")) },
      },
    },
    "/uploads/single": {
      post: {
        tags: ["Uploads"],
        summary: "Upload a single PDF, image, or video file",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: multipartContent(ref("UploadRequest")) },
        responses: { 201: response("Uploaded file metadata", ref("UploadResponse")), 400: response("Invalid file", ref("ErrorResponse")), 401: response("Unauthorized", ref("ErrorResponse")), 403: response("Forbidden", ref("ErrorResponse")) },
      },
    },
    "/quizzes": {
      post: {
        tags: ["Quizzes"],
        summary: "Create a quiz",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: jsonContent(ref("QuizCreateRequest")) },
        responses: { 201: response("Created quiz", ref("QuizResponse")), ...commonErrorResponses },
      },
    },
    "/quizzes/course/{courseId}": {
      get: {
        tags: ["Quizzes"],
        summary: "List quizzes for a course",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("courseId", "Course id")],
        responses: { 200: response("Course quizzes", ref("QuizArrayResponse")), ...commonErrorResponses },
      },
    },
    "/quizzes/me/attempts": {
      get: {
        tags: ["Quizzes"],
        summary: "List the current student quiz attempts",
        security: [{ bearerAuth: [] }],
        responses: { 200: response("Quiz attempts", ref("QuizAttemptArrayResponse")), 401: response("Unauthorized", ref("ErrorResponse")), 403: response("Forbidden", ref("ErrorResponse")) },
      },
    },
    "/quizzes/{id}": {
      get: {
        tags: ["Quizzes"],
        summary: "Get a quiz by id",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Quiz id")],
        responses: { 200: response("Quiz detail", ref("QuizResponse")), ...commonErrorResponses },
      },
      patch: {
        tags: ["Quizzes"],
        summary: "Update a quiz",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Quiz id")],
        requestBody: { required: true, content: jsonContent(ref("QuizUpdateRequest")) },
        responses: { 200: response("Updated quiz", ref("QuizResponse")), ...commonErrorResponses },
      },
      delete: {
        tags: ["Quizzes"],
        summary: "Delete a quiz",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Quiz id")],
        responses: { 200: response("Delete confirmation", ref("MessageResponse")), ...commonErrorResponses },
      },
    },
    "/quizzes/{id}/attempts": {
      get: {
        tags: ["Quizzes"],
        summary: "List attempts for a quiz",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Quiz id")],
        responses: { 200: response("Quiz attempts", ref("QuizAttemptArrayResponse")), ...commonErrorResponses },
      },
    },
    "/quizzes/{id}/submit": {
      post: {
        tags: ["Quizzes"],
        summary: "Submit answers for a quiz",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Quiz id")],
        requestBody: { required: true, content: jsonContent(ref("QuizSubmitRequest")) },
        responses: { 200: response("Saved quiz attempt", ref("QuizAttemptResponse")), ...commonErrorResponses, 409: response("Attempt conflict", ref("ErrorResponse")) },
      },
    },
    "/assignments": {
      post: {
        tags: ["Assignments"],
        summary: "Create an assignment",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: jsonContent(ref("AssignmentCreateRequest")) },
        responses: { 201: response("Created assignment", ref("AssignmentResponse")), ...commonErrorResponses },
      },
    },
    "/assignments/course/{courseId}": {
      get: {
        tags: ["Assignments"],
        summary: "List assignments for a course",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("courseId", "Course id")],
        responses: { 200: response("Course assignments", ref("AssignmentArrayResponse")), ...commonErrorResponses },
      },
    },
    "/assignments/me/submissions": {
      get: {
        tags: ["Assignments"],
        summary: "List the current student assignment submissions",
        security: [{ bearerAuth: [] }],
        responses: { 200: response("Assignment submissions", ref("AssignmentSubmissionArrayResponse")), 401: response("Unauthorized", ref("ErrorResponse")), 403: response("Forbidden", ref("ErrorResponse")) },
      },
    },
    "/assignments/{id}": {
      get: {
        tags: ["Assignments"],
        summary: "Get an assignment by id",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Assignment id")],
        responses: { 200: response("Assignment detail", ref("AssignmentResponse")), ...commonErrorResponses },
      },
      patch: {
        tags: ["Assignments"],
        summary: "Update an assignment",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Assignment id")],
        requestBody: { required: true, content: jsonContent(ref("AssignmentUpdateRequest")) },
        responses: { 200: response("Updated assignment", ref("AssignmentResponse")), ...commonErrorResponses },
      },
      delete: {
        tags: ["Assignments"],
        summary: "Delete an assignment",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Assignment id")],
        responses: { 200: response("Delete confirmation", ref("MessageResponse")), ...commonErrorResponses },
      },
    },
    "/assignments/{id}/submissions": {
      get: {
        tags: ["Assignments"],
        summary: "List submissions for an assignment",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Assignment id")],
        responses: { 200: response("Assignment submissions", ref("AssignmentSubmissionArrayResponse")), ...commonErrorResponses },
      },
    },
    "/assignments/{id}/submit": {
      post: {
        tags: ["Assignments"],
        summary: "Submit an assignment",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("id", "Assignment id")],
        requestBody: { required: true, content: jsonContent(ref("AssignmentSubmissionRequest")) },
        responses: { 200: response("Saved assignment submission", ref("AssignmentSubmissionResponse")), ...commonErrorResponses, 409: response("Submission conflict", ref("ErrorResponse")) },
      },
    },
    "/assignments/submissions/{submissionId}/review": {
      patch: {
        tags: ["Assignments"],
        summary: "Review a student assignment submission",
        security: [{ bearerAuth: [] }],
        parameters: [pathParam("submissionId", "Assignment submission id")],
        requestBody: { required: true, content: jsonContent(ref("AssignmentReviewRequest")) },
        responses: { 200: response("Reviewed assignment submission", ref("AssignmentSubmissionResponse")), ...commonErrorResponses },
      },
    },
  },
});

const registerSwagger = (app) => {
  const spec = buildSwaggerSpec();

  app.get("/api-docs.json", (req, res) => {
    res.status(200).json(spec);
  });

  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(spec));
};

module.exports = registerSwagger;
