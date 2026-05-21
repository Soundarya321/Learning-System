# LMS Assignment Starter (Proxima JBD)

This repository contains a working starter for the Proxima Junior Backend Developer LMS assignment.

## Project Structure
- `backend` - Node.js + Express + MongoDB API
- `frontend` - React + Vite client app
- `instruction.md` - implementation and run guide
- `skill.md` - skills and coverage mapping
- `technical-documentation.md` - architecture, flow, and implementation guide

## Quick Start

### 1) Backend
```bash
cd backend
copy .env.example .env
npm run seed:demo
npm test
npm run dev
```

### 2) Frontend
```bash
cd frontend
echo VITE_API_BASE_URL=http://localhost:5000/api/v1 > .env
npm run dev
```

## Deployment

This repo is ready for a simple demo deployment.

### Backend on Render
Use the root `render.yaml` or configure a web service manually with:
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/api/v1/health`

Required environment variables:
- `NODE_ENV=production`
- `MONGODB_URI=<Atlas connection string>`
- `JWT_SECRET=<strong secret>`
- `CORS_ORIGIN=<your frontend URL>`

### Frontend on Render, Netlify, or Vercel
- Set `VITE_API_BASE_URL=https://your-backend-domain/api/v1`
- Netlify SPA fallback is included in `frontend/public/_redirects`
- Vercel SPA fallback is included in `frontend/vercel.json`
- Production env template: `frontend/.env.production.example`

### Presentation Flow
1. Deploy the backend and verify `/api/v1/health`.
2. Run `npm run seed:demo` in the backend environment.
3. Deploy the frontend with `VITE_API_BASE_URL` set to the backend API.
4. Log in with the demo accounts below.

## Core Endpoints
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `GET /api/v1/courses`
- `POST /api/v1/courses`
- `GET /api/v1/courses/mine/list`
- `POST /api/v1/courses/:courseId/lessons`
- `PATCH /api/v1/courses/:courseId/lessons/:lessonId`
- `DELETE /api/v1/courses/:courseId/lessons/:lessonId`
- `POST /api/v1/quizzes`
- `GET /api/v1/quizzes/course/:courseId`
- `POST /api/v1/quizzes/:id/submit`
- `POST /api/v1/assignments`
- `GET /api/v1/assignments/course/:courseId`
- `POST /api/v1/assignments/:id/submit`
- `PATCH /api/v1/assignments/submissions/:submissionId/review`
- `POST /api/v1/enrollments/:courseId`
- `GET /api/v1/enrollments/me/list`
- `GET /api/v1/admin/stats`
- `GET /api/v1/admin/logs`
- `POST /api/v1/uploads/single`

## Demo Accounts
- `admin@lmsforge.dev` / `Demo@123`
- `instructor@lmsforge.dev` / `Demo@123`
- `student@lmsforge.dev` / `Demo@123`

## Notes
- Create users with roles (`student`, `instructor`, `admin`) during registration.
- Use MongoDB local instance or Atlas connection string in `backend/.env`.
- Swagger docs are available at `http://localhost:5000/api-docs`.
- Full request/response coverage is available in Swagger JSON at `http://localhost:5000/api-docs.json`.
- The seed command requires `MONGODB_URI` to be present in `backend/.env`.
- Backend API tests run with `npm test` inside `backend`.
- Production CORS is controlled through `CORS_ORIGIN`.
