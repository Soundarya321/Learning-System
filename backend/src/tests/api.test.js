const request = require("supertest");
const app = require("../app");

const registerUser = async ({ name, email, password = "Demo@123", role }) => {
  const response = await request(app).post("/api/v1/auth/register").send({
    name,
    email,
    password,
    role,
  });

  return response.body.data;
};

describe("LMS API", () => {
  test("registers, logs in, and returns current user", async () => {
    const registerResponse = await request(app).post("/api/v1/auth/register").send({
      name: "Student User",
      email: "student@test.dev",
      password: "Demo@123",
      role: "student",
    });

    expect(registerResponse.statusCode).toBe(201);
    expect(registerResponse.body.data.user.email).toBe("student@test.dev");

    const loginResponse = await request(app).post("/api/v1/auth/login").send({
      email: "student@test.dev",
      password: "Demo@123",
    });

    expect(loginResponse.statusCode).toBe(200);
    expect(loginResponse.body.data.token).toBeTruthy();

    const meResponse = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${loginResponse.body.data.token}`);

    expect(meResponse.statusCode).toBe(200);
    expect(meResponse.body.data.role).toBe("student");
  });

  test("allows instructor to create a course and student to enroll", async () => {
    const instructor = await registerUser({
      name: "Instructor User",
      email: "instructor@test.dev",
      role: "instructor",
    });
    const student = await registerUser({
      name: "Student User",
      email: "student@test.dev",
      role: "student",
    });

    const courseResponse = await request(app)
      .post("/api/v1/courses")
      .set("Authorization", `Bearer ${instructor.token}`)
      .send({
        title: "API Testing Course",
        description: "Course created inside automated tests.",
        category: "Testing",
        price: 0,
      });

    expect(courseResponse.statusCode).toBe(201);
    expect(courseResponse.body.data.title).toBe("API Testing Course");

    const listResponse = await request(app).get("/api/v1/courses");
    expect(listResponse.statusCode).toBe(200);
    expect(listResponse.body.data.items).toHaveLength(1);

    const enrollmentResponse = await request(app)
      .post(`/api/v1/enrollments/${courseResponse.body.data._id}`)
      .set("Authorization", `Bearer ${student.token}`)
      .send();

    expect(enrollmentResponse.statusCode).toBe(200);
    expect(enrollmentResponse.body.data.progress).toBe(0);
  });

  test("supports quiz and assignment workflows for enrolled student", async () => {
    const instructor = await registerUser({
      name: "Instructor User",
      email: "instructor@test.dev",
      role: "instructor",
    });
    const student = await registerUser({
      name: "Student User",
      email: "student@test.dev",
      role: "student",
    });

    const courseResponse = await request(app)
      .post("/api/v1/courses")
      .set("Authorization", `Bearer ${instructor.token}`)
      .send({
        title: "Assessment Course",
        description: "Assessment workflow test course.",
        category: "Backend",
        price: 20,
      });

    await request(app)
      .post(`/api/v1/enrollments/${courseResponse.body.data._id}`)
      .set("Authorization", `Bearer ${student.token}`)
      .send();

    const quizResponse = await request(app)
      .post("/api/v1/quizzes")
      .set("Authorization", `Bearer ${instructor.token}`)
      .send({
        courseId: courseResponse.body.data._id,
        title: "Quiz One",
        description: "Test quiz",
        questions: [
          {
            prompt: "2 + 2 = ?",
            options: ["3", "4"],
            correctOptionIndex: 1,
            points: 2,
          },
        ],
      });

    expect(quizResponse.statusCode).toBe(201);

    const quizListResponse = await request(app)
      .get(`/api/v1/quizzes/course/${courseResponse.body.data._id}`)
      .set("Authorization", `Bearer ${student.token}`);

    expect(quizListResponse.statusCode).toBe(200);
    expect(quizListResponse.body.data[0].questions[0].correctOptionIndex).toBeUndefined();

    const submitQuizResponse = await request(app)
      .post(`/api/v1/quizzes/${quizResponse.body.data._id}/submit`)
      .set("Authorization", `Bearer ${student.token}`)
      .send({
        answers: [
          {
            questionId: quizResponse.body.data.questions[0]._id,
            selectedOptionIndex: 1,
          },
        ],
      });

    expect(submitQuizResponse.statusCode).toBe(200);
    expect(submitQuizResponse.body.data.score).toBe(2);

    const quizReviewResponse = await request(app)
      .get(`/api/v1/quizzes/attempts/${submitQuizResponse.body.data._id}`)
      .set("Authorization", `Bearer ${student.token}`);

    expect(quizReviewResponse.statusCode).toBe(200);
    expect(quizReviewResponse.body.data.quiz.questions[0].correctOptionIndex).toBe(1);
    expect(quizReviewResponse.body.data.answers[0].selectedOptionIndex).toBe(1);

    const assignmentResponse = await request(app)
      .post("/api/v1/assignments")
      .set("Authorization", `Bearer ${instructor.token}`)
      .send({
        courseId: courseResponse.body.data._id,
        title: "Assignment One",
        description: "Write a short answer",
        maxScore: 100,
      });

    expect(assignmentResponse.statusCode).toBe(201);

    const submissionResponse = await request(app)
      .post(`/api/v1/assignments/${assignmentResponse.body.data._id}/submit`)
      .set("Authorization", `Bearer ${student.token}`)
      .send({
        submissionText: "Here is the answer.",
      });

    expect(submissionResponse.statusCode).toBe(200);

    const reviewResponse = await request(app)
      .patch(`/api/v1/assignments/submissions/${submissionResponse.body.data._id}/review`)
      .set("Authorization", `Bearer ${instructor.token}`)
      .send({
        score: 88,
        feedback: "Good work",
        status: "reviewed",
      });

    expect(reviewResponse.statusCode).toBe(200);
    expect(reviewResponse.body.data.status).toBe("reviewed");
  });

  test("lets admin access stats and logs", async () => {
    const admin = await registerUser({
      name: "Admin User",
      email: "admin@test.dev",
      role: "admin",
    });

    const statsResponse = await request(app)
      .get("/api/v1/admin/stats")
      .set("Authorization", `Bearer ${admin.token}`);

    expect(statsResponse.statusCode).toBe(200);
    expect(statsResponse.body.data.totals.users).toBeGreaterThanOrEqual(1);

    const logsResponse = await request(app)
      .get("/api/v1/admin/logs")
      .set("Authorization", `Bearer ${admin.token}`);

    expect(logsResponse.statusCode).toBe(200);
    expect(Array.isArray(logsResponse.body.data)).toBe(true);
    expect(logsResponse.body.data.length).toBeGreaterThan(0);
  });

  test("lets admin delete a user", async () => {
    const admin = await registerUser({
      name: "Admin User",
      email: "admin-delete@test.dev",
      role: "admin",
    });
    const student = await registerUser({
      name: "Student User",
      email: "student-delete@test.dev",
      role: "student",
    });

    const deleteResponse = await request(app)
      .delete(`/api/v1/admin/users/${student.user.id}`)
      .set("Authorization", `Bearer ${admin.token}`);

    expect(deleteResponse.statusCode).toBe(200);
    expect(deleteResponse.body.message).toBe("User deleted");

    const getDeletedUserResponse = await request(app)
      .get(`/api/v1/admin/users/${student.user.id}`)
      .set("Authorization", `Bearer ${admin.token}`);

    expect(getDeletedUserResponse.statusCode).toBe(404);
  });

  test("returns a course-aware chat response without an API key", async () => {
    const instructor = await registerUser({
      name: "Instructor User",
      email: "instructor@test.dev",
      role: "instructor",
    });

    await request(app)
      .post("/api/v1/courses")
      .set("Authorization", `Bearer ${instructor.token}`)
      .send({
        title: "Chatbot Ready Course",
        description: "Course created for chat endpoint coverage.",
        category: "Support",
        price: 49,
      });

    const chatResponse = await request(app).post("/api/v1/chat").send({
      message: "How much does the chatbot ready course cost?",
    });

    expect(chatResponse.statusCode).toBe(200);
    expect(chatResponse.body.data.reply).toContain("Chatbot Ready Course");
    expect(chatResponse.body.data.reply).toContain("$49");
    expect(Array.isArray(chatResponse.body.data.suggestions)).toBe(true);
  });
});
