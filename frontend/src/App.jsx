import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import SiteFooter from "./components/SiteFooter";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminCoursesPage from "./pages/AdminCoursesPage";
import ActivityLogsPage from "./pages/ActivityLogsPage";
import AdminCourseDetailPage from "./pages/AdminCourseDetailPage";
import AdminCourseEditPage from "./pages/AdminCourseEditPage";
import AdminUserDetailPage from "./pages/AdminUserDetailPage";
import AdminUserEditPage from "./pages/AdminUserEditPage";
import AssignmentsPage from "./pages/AssignmentsPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import CourseDetailPage from "./pages/CourseDetailPage";
import CoursesPage from "./pages/CoursesPage";
import DashboardPage from "./pages/DashboardPage";
import InstructorDashboardPage from "./pages/InstructorDashboardPage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import QuizReviewPage from "./pages/QuizReviewPage";
import ProfilePage from "./pages/ProfilePage";
import QuizzesPage from "./pages/QuizzesPage";
import RegisterPage from "./pages/RegisterPage";
import ChatbotWidget from "./components/ChatbotWidget";

const App = () => {
  return (
    <div className="layout">
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/courses" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          <Route
            path="/quizzes"
            element={
              <ProtectedRoute roles={["student", "instructor", "admin"]}>
                <QuizzesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quizzes/attempts/:attemptId"
            element={
              <ProtectedRoute roles={["student"]}>
                <QuizReviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assignments"
            element={
              <ProtectedRoute roles={["student", "instructor", "admin"]}>
                <AssignmentsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute roles={["student"]}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/instructor"
            element={
              <ProtectedRoute roles={["instructor"]}>
                <InstructorDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/logs"
            element={
              <ProtectedRoute roles={["admin"]}>
                <ActivityLogsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminCoursesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses/:id"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminCourseDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses/:id/edit"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminCourseEditPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users/:id"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminUserDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users/:id/edit"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminUserEditPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <SiteFooter />
      <ChatbotWidget />
    </div>
  );
};

export default App;
