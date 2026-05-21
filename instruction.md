# LMS Project Instructions

## Source Analyzed
- Assignment file: `PROXIMA_JBD_ASSIGNMENT.pdf`
- Objective: Build a full-stack LMS with local runnable frontend and backend.
- Detailed architecture and flow guide: `technical-documentation.md`

## Mandatory Stack
- Backend: Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt
- Frontend: React, React Router, Axios
- UI: Responsive academy-style layout with custom CSS, motion polish, and mobile navigation

## Implemented Foundation
- Backend API with role-based auth and modular routes
- Frontend app with protected routes and role-based dashboards
- Course listing/detail and student enrollment flow
- Student lesson video links are gated behind enrollment on the course detail page
- Admin statistics endpoint and dashboard
- Admin course management screens for list, detail, edit, and delete actions
- Course asset upload in the admin course update flow
- Quiz and assignment APIs with student submission flows
- Activity logging for auth, courses, lessons, uploads, enrollments, quizzes, and assignments
- Swagger UI documentation
- Frontend pages for quizzes, assignments, and admin activity log viewing
- Demo seed script with presentation-ready accounts and sample data
- Field-level frontend validation on auth, course, lesson, quiz, and assignment forms
- Automated backend API tests with Jest, Supertest, and in-memory MongoDB
- Full frontend visual redesign inspired by academy-style training platforms
- Responsive mobile navigation and route-consistent page treatment across public and protected views
- Shared loading states, empty states, staggered reveal animations, and hero motion polish

## Local Run Instructions
1. Backend setup
- `cd backend`
- `copy .env.example .env`
- Update `MONGODB_URI` and `JWT_SECRET`
- Optional local CORS setting: `CORS_ORIGIN=http://localhost:5173`
- Optional demo seed: `npm run seed:demo`
- Automated API tests: `npm test`
- `npm run dev`

2. Frontend setup
- Open new terminal
- `cd frontend`
- Create `.env` with:
  - `VITE_API_BASE_URL=http://localhost:5000/api/v1`
- `npm run dev`

3. Access app
- Frontend: `http://localhost:5173` by default, or the next available Vite port if 5173 is already in use
- Backend health: `http://localhost:5000/api/v1/health`

## Deployment Setup
- Root Render manifest: `render.yaml`
- Backend production env vars:
  - `NODE_ENV=production`
  - `MONGODB_URI=<Atlas connection string>`
  - `JWT_SECRET=<strong secret>`
  - `CORS_ORIGIN=<deployed frontend origin>`
- Frontend production env var:
  - `VITE_API_BASE_URL=https://your-backend-domain/api/v1`
- SPA hosting helpers:
  - Netlify rewrite file: `frontend/public/_redirects`
  - Vercel rewrite config: `frontend/vercel.json`
  - Example production env file: `frontend/.env.production.example`

## Demo Deployment Flow
1. Deploy backend first and confirm `/api/v1/health` is reachable.
2. Run `npm run seed:demo` against the production database.
3. Deploy frontend with `VITE_API_BASE_URL` pointed at the backend.
4. Sign in with the demo accounts below.

## Demo Accounts
- Demo accounts are created by `npm run seed:demo` in the backend.
- Check the seed script console output for the current admin, instructor, and student login details.

## Frontend Experience Notes
- Public and protected routes now share one academy-style visual system
- Updated pages include landing, login, register, dashboard, student profile, course detail, instructor, admin, quizzes, assignments, activity logs, and 404
- Admin now has dedicated course management screens for browsing, editing, and deleting courses
- Course detail pages only expose lesson video links to enrolled students
- Utility states are now styled consistently with shared loading and empty-state components
- Button sizing, text wrapping, and card overflow behavior were normalized through shared CSS fixes
- Motion is decorative only; no core API or workflow behavior was changed during the redesign

## Current API Modules
- Auth: register, login, me
- Courses: create, update, delete, list, detail, instructor-owned course listing
- Lessons: add, update, delete lesson content inside a course
- Enrollment: enroll, my list, progress update
- Quizzes: create, list, detail, update, delete, submit, attempt listing
- Assignments: create, list, detail, update, delete, submit, review submissions
- Admin: platform stats, user list, activity logs, user detail, user edit, user delete
- Uploads: single file upload for instructor/admin assets

## API Documentation
- Swagger UI: `http://localhost:5000/api-docs`
- Swagger JSON: `http://localhost:5000/api-docs.json`
- Coverage: request and response schemas are now defined for the current API endpoints

## Next Implementation Steps
1. Add notifications and optional real-time updates
2. Add frontend integration tests if you want browser-level coverage
3. Add richer analytics or learner feedback features if you want more demo depth
