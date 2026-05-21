# Skill Matrix and Coverage

## Core Skills Demonstrated
- API Architecture: Express modular routing with middleware layering
- Auth Security: JWT token flow, bcrypt password hashing, protected routes
- Access Control: Role-based authorization (student/instructor/admin)
- Data Modeling: Mongoose models for users, courses, enrollments
- Integration: React + Axios integration with token interceptor
- UX Foundations: Responsive layout, loading states, toast notifications

## Backend Skill Coverage
- Input validation using `express-validator`
- Global error handler with structured HTTP errors
- Pagination + search/filter support in courses endpoint
- Aggregation for admin statistics by role
- Quiz scoring and assignment submission review flows
- Centralized activity logging for audit visibility
- Swagger-based API discoverability
- Automated API regression coverage with Jest + Supertest + in-memory MongoDB
- Production-ready CORS configuration for deployed frontend origins
- Admin user management flows with detail, edit, and delete actions
- Admin course management flows with list, detail, edit, delete, and course asset upload
- Enrollment-aware lesson video access on the course detail page

## Frontend Skill Coverage
- Route guards using role-based protected route wrapper
- Auth context for session state and login/logout management
- Feature pages aligned to assignment requirements
- Clean reusable API client with environment-driven base URL
- Role-aware quiz, assignment, and admin log pages connected to live APIs
- Inline field validation for high-traffic forms
- Admin course and user management pages connected to live APIs
- Uploaded course assets written back to course metadata through the shared upload endpoint
- SPA rewrite support for Netlify and Vercel deployment

## Assignment Fit Summary
- Login/Register: Done
- Dashboard: Done
- Course listing/detail: Done
- Student profile with enrollments: Done
- Instructor dashboard (course create + lesson/content management): Done
- Frontend quiz page: Done
- Frontend assignment page: Done
- Frontend admin log viewer: Done
- Quiz/assignment backend APIs: Done
- Activity logs: Done
- Swagger documentation: Done
- Admin dashboard (platform stats): Done
- Search/filter basics: Done
- Validation/error handling: Backend done, frontend baseline done
- Admin user management: Done
- Admin course management: Done
- Course asset upload: Done
- Enrolled-student-only lesson video access: Done

## Gaps to Complete for Final Submission
- Notifications
- Optional real-time updates
- Browser-level integration tests
