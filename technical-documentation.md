# LMS Technical Documentation

## Purpose

This document explains how the Learning System project is structured, how requests and UI flows move through the system, and which technical decisions shape the current implementation. It is intended for developers, reviewers, and demo presenters who want to understand both the product behavior and the code organization behind it.

## Repository Structure

- `backend/`: Express API, Mongoose models, middleware, controllers, seed script, Swagger config, and automated API tests.
- `frontend/`: React SPA built with Vite, role-based routes, shared auth context, reusable API client, and academy-style UI system.
- `instruction.md`: high-level implementation and run guide.
- `skill.md`: skills and requirement-coverage summary.
- `technical-documentation.md`: detailed architecture and flow guide.
- `render.yaml`: deployment manifest for Render.

## Technology Stack

### Backend

- Node.js
- Express 5
- MongoDB with Mongoose
- JWT authentication
- bcrypt password hashing
- express-validator request validation
- multer file upload support
- Swagger UI / OpenAPI documentation
- Jest + Supertest + mongodb-memory-server for API tests

### Frontend

- React 19
- React Router 7
- Axios
- Vite
- Custom CSS design system with responsive layout, motion polish, and role-aware navigation

## High-Level Architecture

The project is a split frontend-backend application.

1. The React frontend renders public and protected routes and sends HTTP requests to the backend API using Axios.
2. The Express backend validates the request, authenticates the user where required, checks role-based authorization, and then delegates to a controller.
3. Controllers coordinate with Mongoose models to read or update MongoDB documents.
4. The backend returns a structured JSON response used by the frontend to update state and render the appropriate view.
5. Cross-cutting concerns such as validation, auth, errors, uploads, Swagger docs, and activity logging are handled through shared middleware and utilities.
6. Frontend presentation rules such as enrollment-gated lesson video links and admin course management screens are enforced at the route/component layer.

## Runtime Entry Points

### Backend startup

- Entry file: `backend/src/server.js`
- App composition: `backend/src/app.js`

Backend startup flow:

1. Load environment variables.
2. Connect to MongoDB.
3. Create the Express app.
4. Apply CORS, JSON parsing, request logging, static upload serving, and Swagger registration.
5. Register versioned route groups under `/api/v1/...`.
6. Apply the not-found handler and global error handler.

### Frontend startup

- Entry file: `frontend/src/main.jsx`
- Route shell: `frontend/src/App.jsx`

Frontend startup flow:

1. Mount React with `BrowserRouter`.
2. Wrap the app in `AuthProvider`.
3. Render the shared layout with `Navbar`, route outlet content, and `SiteFooter`.
4. Use route guards for authenticated and role-restricted pages.

Notable current frontend routes include:

- public course browsing and detail: `/courses`, `/courses/:id`
- student hub: `/dashboard`, `/profile`
- instructor workspace: `/instructor`
- admin workspace: `/admin`, `/admin/courses`, `/admin/courses/:id`, `/admin/courses/:id/edit`, `/admin/users`, `/admin/users/:id`, `/admin/users/:id/edit`, `/admin/logs`

## Backend Request Lifecycle

The backend follows a predictable layered pattern:

1. Route receives the request.
2. Validation middleware checks params/body/query using `express-validator` rules defined near the controller.
3. `auth` middleware extracts the Bearer token, verifies it, and loads the user.
4. `authorize` middleware checks role permissions when needed.
5. Controller performs business logic and persistence.
6. Errors are forwarded to the global error handler.

Important middleware:

- `backend/src/middleware/auth.js`: validates JWT and attaches `req.user`.
- `backend/src/middleware/authorize.js`: restricts access by role.
- `backend/src/middleware/validate.js`: returns structured validation failures.
- `backend/src/middleware/errorHandler.js`: centralizes API error responses.

## Frontend State and Route Lifecycle

The frontend keeps state management intentionally lightweight.

### Auth state

`frontend/src/context/AuthContext.jsx` owns the authentication session.

Flow:

1. On app load, read `lms_token` from `localStorage`.
2. If a token exists, call `/auth/me` to hydrate the current user.
3. Expose `user`, `loading`, `isAuthenticated`, `login`, and `logout` to the rest of the app.
4. On logout, remove the token and clear the user.

### Protected routes

`frontend/src/components/ProtectedRoute.jsx` blocks access when:

- the user is unauthenticated, or
- the user is authenticated but does not match the required role list.

### API client

`frontend/src/api/client.js` centralizes API communication.

Behavior:

- uses `VITE_API_BASE_URL` if provided, otherwise defaults to `http://localhost:5000/api/v1`
- automatically injects the Bearer token from `localStorage`

## Core Domain Model

### User

Source: `backend/src/models/User.js`

Key fields:

- `name`
- `email`
- `password`
- `role` in `student | instructor | admin`

Implementation details:

- passwords are hashed in a Mongoose pre-save hook
- password comparison uses `bcrypt.compare`

### Course

Source: `backend/src/models/Course.js`

Key fields:

- `title`
- `description`
- `category`
- `thumbnailUrl`
- `price`
- `isPublished`
- `instructor`
- embedded `lessons[]`
- `enrollmentCount`

Each lesson stores:

- `title`
- `videoUrl`
- `notesUrl`
- `durationMinutes`

Current frontend behavior:

- lesson video links are only rendered as active watch links for enrolled students on the course detail page

### Enrollment

Source: `backend/src/models/Enrollment.js`

Key fields:

- `student`
- `course`
- `progress`
- `completedAt`

Important constraint:

- unique compound index on `(student, course)` prevents duplicate enrollments

Important behavior:

- the backend exposes a student-only progress update endpoint at `/enrollments/me/:enrollmentId/progress`

### Quiz and Quiz Attempt

Source models:

- `backend/src/models/Quiz.js`
- `backend/src/models/QuizAttempt.js`

Quiz concepts:

- belongs to one course
- owned by one instructor
- contains many questions

Each question stores:

- `prompt`
- `options[]`
- `correctOptionIndex`
- `points`

Quiz attempts store:

- selected answers per question
- `score`
- `maxScore`
- `submittedAt`

Important behavior:

- student-facing quiz reads sanitize correct answers so the right option is not leaked before submission

### Assignment and Assignment Submission

Source models:

- `backend/src/models/Assignment.js`
- `backend/src/models/AssignmentSubmission.js`

Assignment fields:

- `course`
- `instructor`
- `title`
- `description`
- `dueDate`
- `resourceUrl`
- `maxScore`
- `isPublished`

Submission fields:

- `submissionText`
- `fileUrl`
- `score`
- `feedback`
- `status`
- `submittedAt`

Important constraint:

- one submission per `(assignment, student)`

### Activity Log

Source: `backend/src/models/ActivityLog.js`

Purpose:

- record notable user and system actions for demos, audit visibility, and admin review

Captured values include:

- actor
- action name
- entity type and id
- details object
- IP address
- user agent

## Feature Flows

### 1. Authentication flow

#### Register

1. User submits the register form.
2. Frontend validates fields locally.
3. Backend validates request payload.
4. User document is created and password is hashed.
5. JWT token and sanitized user payload are returned.
6. Frontend stores the token and enters an authenticated state.

#### Login

1. User submits email and password.
2. Backend looks up the account by email.
3. Stored password hash is compared against the provided password.
4. JWT token is generated and returned with the user payload.
5. Frontend stores the token and refreshes protected routes.

#### Current user

1. Frontend loads and detects a saved token.
2. `/auth/me` verifies the token and returns the current user.
3. The app hydrates the session and shows the correct role-aware navigation.

### 2. Course discovery, detail, and enrolled lesson access flow

1. Public users or authenticated users open `/courses`.
2. Frontend requests `GET /courses` with optional search and category filters.
3. Backend returns course list data.
4. User opens `/courses/:id` for the detailed course view.
5. Frontend requests `GET /courses/:id`.
6. The detail page renders course metadata, lessons, and instructor information.
7. If the current user is a student but not enrolled, the lesson video control is replaced with a locked message.
8. If the student is enrolled, the lesson video link is rendered as an active watch link.

### 3. Student enrollment flow

1. Authenticated student opens a course detail page.
2. Student clicks the enroll button.
3. Frontend calls `POST /enrollments/:courseId`.
4. Backend upserts the enrollment document.
5. Enrollment progress starts at `0` unless an existing enrollment already exists.
6. The course enrollment count is reflected in the course data and student profile experience.

### 4. Instructor course and lesson management flow

1. Instructor opens `/instructor`.
2. Frontend loads instructor-owned courses from `/courses/mine/list`.
3. Instructor creates a new course through `POST /courses`.
4. Optional asset upload sends a multipart request to `/uploads/single`.
5. Instructor adds lessons through `POST /courses/:courseId/lessons`.
6. Existing lessons can be edited or deleted through lesson update/delete routes.

### 4b. Admin course management flow

1. Admin opens `/admin/courses` from the admin dashboard.
2. Frontend loads the course catalog through the instructor/admin-owned course list endpoint.
3. Each course row exposes View, Update, and Delete actions.
4. View opens the course detail page for inspection.
5. Update opens the course edit form, where the admin can change course metadata and upload a new asset through `/uploads/single`.
6. Delete removes the course and refreshes the list.

### 5. Quiz workflow

#### Instructor side

1. Instructor loads owned courses.
2. Instructor selects a course and creates a quiz with one or more questions.
3. Quiz is saved via `POST /quizzes`.
4. Instructor can review attempts for a quiz through `GET /quizzes/:id/attempts`.

#### Student side

1. Student loads enrolled courses.
2. Student selects a course and requests `GET /quizzes/course/:courseId`.
3. Quiz data is returned without the correct answers exposed.
4. Student submits selected answers to `POST /quizzes/:id/submit`.
5. Backend calculates the score, stores a quiz attempt, and returns the result.

### 6. Assignment workflow

#### Instructor side

1. Instructor loads owned courses.
2. Instructor creates an assignment with due date, max score, and optional resource URL.
3. Assignment is stored through `POST /assignments`.
4. Instructor opens submissions via `GET /assignments/:id/submissions`.
5. Instructor reviews a submission using `PATCH /assignments/submissions/:submissionId/review`.

#### Student side

1. Student loads assignments for enrolled courses.
2. Student submits `submissionText` and optional `fileUrl`.
3. Backend creates or updates the submission record.
4. Later, reviewed feedback and score are visible in the student submission history.

### 7. Admin analytics and logs flow

1. Admin opens `/admin`.
2. Frontend requests `/admin/stats`.
3. Backend aggregates totals for users, courses, enrollments, quizzes, assignments, and activity logs.
4. Admin opens `/admin/logs`.
5. Frontend requests `/admin/logs` and can filter the loaded result set client-side by search term and entity type.

### 8. Admin user management flow

1. Admin opens `/admin/users` or a role-filtered version such as `/admin/users?role=student`.
2. Frontend loads all users through the admin user list endpoint.
3. Each row exposes View, Update, and Delete actions.
4. View opens the user detail screen.
5. Update opens the admin user edit screen.
6. Delete is blocked for the currently signed-in admin account.

## Route Map Summary

### Backend route groups

- `/api/v1/auth`
- `/api/v1/courses`
- `/api/v1/enrollments`
- `/api/v1/admin`
- `/api/v1/uploads`
- `/api/v1/quizzes`
- `/api/v1/assignments`
- `/api/v1/admin/logs`

### Frontend route groups

- `/courses`
- `/courses/:id`
- `/login`
- `/register`
- `/dashboard`
- `/profile`
- `/instructor`
- `/admin`
- `/admin/courses`
- `/admin/courses/:id`
- `/admin/courses/:id/edit`
- `/admin/users`
- `/admin/users/:id`
- `/admin/users/:id/edit`
- `/admin/logs`
- `/quizzes`
- `/assignments`

## Validation, Errors, and UX Safeguards

### Backend validation

- request validation is defined near each controller and enforced through middleware
- invalid requests return structured errors instead of failing deeper in business logic

### Frontend validation

- major forms validate fields before the request is sent
- inline messages are rendered through shared field error components

### Error handling

- backend uses `HttpError` and the global error middleware for centralized failures
- frontend uses toast notifications for request failures and success feedback

### Utility states

- shared loading and empty-state components are used across multiple routes for consistency
- these states were added late in the project to remove plain-text placeholders and align all routes visually

## API Documentation Strategy

Swagger is registered at startup and exposed through:

- `/api-docs`
- `/api-docs.json`

Purpose:

- make the backend easier to test manually
- provide a machine-readable contract for endpoints, request shapes, and response shapes
- support demo and onboarding workflows without reading controller code first

## Demo Seed Strategy

Source: `backend/src/scripts/seedDemoData.js`

The demo seed is designed to make the system presentation-ready quickly.

It creates or refreshes:

- demo admin, instructor, and student users
- sample courses with lessons
- student enrollments
- one seeded quiz and quiz attempt
- one seeded assignment and reviewed submission
- activity log entries

This approach allows repeated seeding without creating an uncontrolled amount of duplicate data.

## Automated Test Coverage

Primary API tests live in:

- `backend/src/tests/setup.js`
- `backend/src/tests/api.test.js`

Current automated coverage includes:

- register, login, and current user retrieval
- instructor course creation and student enrollment
- quiz creation and submission
- assignment creation, submission, and review
- admin statistics and logs access
- admin user detail, edit, and delete coverage

Testing approach:

- tests run against an in-memory MongoDB instance
- this keeps tests isolated from the local seeded database
- `npm test` can be run repeatedly without requiring a local manual reset

## Frontend Design System and UI Strategy

The frontend was evolved from a simple functional UI into a more presentation-friendly academy-style interface.

Important design choices:

- shared design tokens and layout rules live in `frontend/src/index.css`
- navigation, footer, motion, empty states, and loading states are centralized
- public and protected routes now use one cohesive visual language
- motion remains decorative only and does not change data flow or backend behavior
- the current brand copy uses LMS Academy wording

Recent frontend implementation themes:

- mobile-aware navigation
- shared action sizing and text wrapping fixes
- route-consistent empty states and loading states
- staggered reveal and hero motion effects with reduced-motion fallbacks
- admin course management with course asset uploads and destructive delete actions
- admin user management with detail, edit, and delete actions
- course detail lesson video access gated by enrollment state

## Configuration and Environment Variables

### Backend

- `PORT`
- `NODE_ENV`
- `MONGODB_URI`
- `JWT_SECRET`
- `CORS_ORIGIN`

### Frontend

- `VITE_API_BASE_URL`

## Local Development Flow

### Backend

```bash
cd backend
copy .env.example .env
npm run seed:demo
npm test
npm run dev
```

### Frontend

```bash
cd frontend
echo VITE_API_BASE_URL=http://localhost:5000/api/v1 > .env
npm run dev
```

## Deployment Notes

- backend deployment is prepared for Render via `render.yaml`
- frontend supports static hosting with SPA fallback for Netlify and Vercel
- production CORS is restricted via `CORS_ORIGIN`
- frontend should point to the deployed API base URL using `VITE_API_BASE_URL`

## Extension Points

The current codebase is a strong assignment-ready foundation, but the natural next technical expansions are:

- notifications or real-time updates
- frontend integration or browser-level tests
- broader analytics depth
- additional hosting providers beyond the current deployment scaffolding
- more granular admin filtering and operational tooling

## Suggested Reading Order For New Developers

If you are new to the codebase, this order gives the fastest understanding:

1. Read `instruction.md` for setup and current status.
2. Read this document for architecture and flow details.
3. Inspect `backend/src/app.js` to see the API composition.
4. Inspect `frontend/src/App.jsx` and `frontend/src/context/AuthContext.jsx` to understand the UI shell and session model.
5. Review one feature vertically end to end, such as quizzes or assignments, by following route -> controller -> model -> page.