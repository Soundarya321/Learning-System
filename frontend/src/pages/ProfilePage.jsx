import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import AcademyIcon from "../components/AcademyIcon";
import EmptyState from "../components/EmptyState";
import { academyImages } from "../siteContent";

const profileHighlights = [
  {
    icon: "compass",
    title: "Track your path",
    text: "See enrolled programs, stay aware of your current progress, and continue learning without context switching.",
  },
  {
    icon: "play",
    title: "Jump into assessments",
    text: "Move directly from your profile into quizzes and assignments connected to your enrolled courses.",
  },
  {
    icon: "chart",
    title: "Present student momentum",
    text: "The profile now looks like a real learner hub rather than a plain list of enrollments.",
  },
];

const ProfilePage = () => {
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const response = await client.get("/enrollments/me/list");
        setEnrollments(response.data.data);
      } catch (error) {
        toast.error("Could not load enrolled courses");
      }
    };

    fetchEnrollments();
  }, []);

  const averageProgress = enrollments.length
    ? Math.round(enrollments.reduce((total, item) => total + (item.progress || 0), 0) / enrollments.length)
    : 0;

  return (
    <div className="page-stack">
      <section className="dashboard-hero parallax-hero reveal-up">
        <div className="dashboard-copy stack-lg parallax-copy">
          <span className="eyebrow">Student profile</span>
          <div>
            <h1>Your learning momentum in one polished student hub.</h1>
            <p>Review enrolled courses, monitor progress, and jump straight into quizzes or assignments from a profile page that matches the rest of the academy experience.</p>
          </div>

          <div className="hero-actions">
            <Link className="solid" to="/quizzes">
              Open Quizzes
            </Link>
            <Link className="ghost soft-ghost" to="/assignments">
              Open Assignments
            </Link>
          </div>

          <div className="hero-metrics compact-metrics">
            <div className="metric-card">
              <strong>{enrollments.length}</strong>
              <span>Enrolled courses</span>
            </div>
            <div className="metric-card">
              <strong>{averageProgress}%</strong>
              <span>Average progress</span>
            </div>
            <div className="metric-card">
              <strong>{enrollments.filter((item) => (item.progress || 0) >= 100).length}</strong>
              <span>Completed</span>
            </div>
          </div>
        </div>

        <div className="dashboard-media-card parallax-media reveal-up delay-1">
          <img src={academyImages.profile} alt="Students collaborating and learning together" />
          <div className="dashboard-floating-card parallax-float">
            <span className="eyebrow">Learner view</span>
            <h3>See progress without losing the academy-style feel.</h3>
            <p>The student profile now fits the same visual system as the course discovery and dashboard routes.</p>
          </div>
        </div>
      </section>

      <section className="feature-section reveal-up delay-1">
        <div className="section-head">
          <div>
            <span className="eyebrow">Highlights</span>
            <h2>What this learner page now communicates better</h2>
          </div>
        </div>

        <div className="feature-grid compact-grid cascade-grid">
          {profileHighlights.map((item) => (
            <article key={item.title} className="feature-card">
              <AcademyIcon name={item.icon} />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel reveal-up delay-2">
        <div className="section-head">
          <div>
            <span className="eyebrow">Enrollment overview</span>
            <h2>Your enrolled courses</h2>
          </div>
        </div>

        <div className="course-grid academy-grid cascade-grid">
          {enrollments.map((enrollment) => (
            <article key={enrollment._id} className="course-card academy-card stack-sm">
              <span className="course-tag">{enrollment.course?.category || "Program"}</span>
              <h3>{enrollment.course?.title}</h3>
              <p>Instructor: {enrollment.course?.instructor?.name || "TBA"}</p>
              <div className="progress-shell">
                <div className="progress-track">
                  <span style={{ width: `${Math.min(enrollment.progress || 0, 100)}%` }} />
                </div>
                <strong>{enrollment.progress}% complete</strong>
              </div>
            </article>
          ))}
          {!enrollments.length && (
            <EmptyState
              icon="compass"
              title="No enrollments yet"
              description="Browse the course catalog and enroll in your first program to begin tracking progress here."
              actionLabel="Browse Courses"
              actionTo="/courses"
            />
          )}
        </div>
      </section>
    </div>
  );
};

export default ProfilePage;
