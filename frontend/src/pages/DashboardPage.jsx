import { Link } from "react-router-dom";
import AcademyIcon from "../components/AcademyIcon";
import { useAuth } from "../context/AuthContext";
import { academyImages, academyStats } from "../siteContent";

const roleContent = {
  student: {
    title: "Stay on track with your enrolled programs.",
    text: "Review course progress, continue lessons, and complete assessments from one polished learner hub.",
    primaryLink: "/profile",
    primaryLabel: "Open profile",
  },
  instructor: {
    title: "Run a polished teaching workflow.",
    text: "Create programs, manage lessons, publish quizzes, and review assignments inside your instructor workspace.",
    primaryLink: "/instructor",
    primaryLabel: "Open instructor area",
  },
  admin: {
    title: "See platform performance at a glance.",
    text: "Monitor system activity, inspect logs, and present the full platform story from the admin view.",
    primaryLink: "/admin",
    primaryLabel: "Open admin overview",
  },
};

const quickActions = [
  { to: "/courses", label: "Browse Courses", icon: "compass" },
  { to: "/quizzes", label: "Quizzes", icon: "play" },
  { to: "/assignments", label: "Assignments", icon: "award" },
];

const DashboardPage = () => {
  const { user } = useAuth();
  const currentRole = roleContent[user?.role] || roleContent.student;
  const roleMetrics = [
    { value: user?.role || "student", label: "Active role" },
    academyStats[0],
    academyStats[3],
  ];

  return (
    <div className="page-stack">
      <section className="dashboard-hero">
        <div className="dashboard-copy stack-lg">
          <span className="eyebrow">Dashboard</span>
          <div>
            <h1>{user?.name}&apos;s workspace</h1>
            <p>
              You are logged in as <strong>{user?.role}</strong>. {currentRole.text}
            </p>
          </div>

          <div className="hero-actions">
            <Link className="solid" to={currentRole.primaryLink}>
              {currentRole.primaryLabel}
            </Link>
            <Link className="ghost soft-ghost" to="/courses">
              Explore courses
            </Link>
          </div>

          <div
            className={`hero-metrics compact-metrics${user?.role === "student" ? " student-role-metrics" : ""}`}
          >
            {roleMetrics.map((item) => (
              <div key={item.label} className="metric-card">
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-media-card">
          <img src={academyImages.dashboard} alt="Instructor presenting to a group of learners" />
          <div className="dashboard-floating-card">
            <span className="eyebrow">Focused next step</span>
            <h3>{currentRole.title}</h3>
            <p>{currentRole.text}</p>
          </div>
        </div>
      </section>

      <section className="feature-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">Quick access</span>
            <h2>Keep the most useful actions close</h2>
          </div>
        </div>

        <div className="feature-grid dashboard-grid">
          {quickActions.map((item) => (
            <Link key={item.to} to={item.to} className="feature-card action-card">
              <AcademyIcon name={item.icon} />
              <h3>{item.label}</h3>
              <p>Open the module and continue the flow without navigating through multiple screens.</p>
            </Link>
          ))}

          {user?.role === "student" && (
            <Link to="/profile" className="feature-card action-card">
              <AcademyIcon name="chart" />
              <h3>View Profile</h3>
              <p>Check enrollments, progress, and current learning momentum.</p>
            </Link>
          )}

          {user?.role === "instructor" && (
            <Link to="/instructor" className="feature-card action-card">
              <AcademyIcon name="book" />
              <h3>Instructor Dashboard</h3>
              <p>Manage programs, lessons, uploads, quizzes, and assignments in one place.</p>
            </Link>
          )}

          {user?.role === "admin" && (
            <>
              <Link to="/admin" className="feature-card action-card">
                <AcademyIcon name="shield" />
                <h3>Admin Dashboard</h3>
                <p>Review platform-level metrics and monitor operational health.</p>
              </Link>
              <Link to="/admin/logs" className="feature-card action-card">
                <AcademyIcon name="users" />
                <h3>Activity Logs</h3>
                <p>Audit important events across auth, courses, uploads, quizzes, and assignments.</p>
              </Link>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
