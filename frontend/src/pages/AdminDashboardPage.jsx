import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import AcademyIcon from "../components/AcademyIcon";
import LoadingState from "../components/LoadingState";
import { academyImages } from "../siteContent";

const statCards = [
  { key: "users", label: "Users", icon: "users" },
  { key: "courses", label: "Courses", icon: "book" },
  { key: "enrollments", label: "Enrollments", icon: "compass" },
  { key: "quizzes", label: "Quizzes", icon: "play" },
  { key: "assignments", label: "Assignments", icon: "award" },
  { key: "activityLogs", label: "Activity Logs", icon: "shield" },
];

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await client.get("/admin/stats");
        setStats(response.data.data);
      } catch (error) {
        toast.error("Could not load admin statistics");
      }
    };

    fetchStats();
  }, []);

  if (!stats) {
    return (
      <section className="panel reveal-up">
        <LoadingState label="Loading admin statistics..." />
      </section>
    );
  }

  return (
    <div className="page-stack">
      <section className="dashboard-hero reveal-up">
        <div className="dashboard-copy stack-lg">
          <span className="eyebrow">Admin analytics</span>
          <div>
            <h1>Monitor platform health with a stronger executive-style dashboard.</h1>
            <p>See adoption, content volume, assessment activity, and audit visibility from one polished admin surface.</p>
          </div>

          <div className="hero-actions">
            <Link className="solid" to="/admin/logs">
              Open Activity Logs
            </Link>
            <Link className="ghost soft-ghost" to="/admin/courses">
              Manage Courses
            </Link>
          </div>
        </div>

        <div className="dashboard-media-card reveal-up delay-1">
          <img src={academyImages.admin} alt="Team reviewing analytics and performance dashboards" />
          <div className="dashboard-floating-card">
            <span className="eyebrow">Operations view</span>
            <h3>Tell the platform story through metrics, roles, and audit trails.</h3>
            <p>The admin path now looks deliberate enough for a presentation walkthrough.</p>
          </div>
        </div>
      </section>

      <section className="stats-grid stats-grid-wide reveal-up delay-1">
        {statCards.map((card) => (
          <article key={card.key} className="stat-box stat-box-rich">
            <AcademyIcon name={card.icon} />
            <h3>{stats.totals[card.key]}</h3>
            <p>{card.label}</p>
          </article>
        ))}
      </section>

      <section className="workspace-grid reveal-up delay-2">
        <section className="panel workspace-main">
          <h2>Manage Users</h2>
          <div className="scroll-list">
            {stats.usersByRole.map((item) => (
              <div key={item.role} className="list-row compact admin-role-row">
                <span>{item.role}</span>
                <strong>{item.count}</strong>
                <Link className="ghost admin-role-view" to={`/admin/users?role=${encodeURIComponent(item.role)}`}>
                  View
                </Link>
              </div>
            ))}
          </div>
        </section>

        <aside className="panel workspace-side">
          <h2>Best route for an LMS admin</h2>
          <div className="auth-highlight-list">
            <article className="auth-highlight-card">
              <AcademyIcon name="chart" />
              <div>
                <h3>Dashboard insights</h3>
                <p>Use the analytics widgets to highlight active learners, course completion rates, and platform engagement instantly.</p>
              </div>
            </article><br></br>
            <article className="auth-highlight-card">
              <AcademyIcon name="shield" />
              <div>
                <h3>Check user activity</h3>
                <p>Activity logs help demonstrate student participation, instructor updates, and recent system actions in real time.</p>
              </div>
            </article>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default AdminDashboardPage;
