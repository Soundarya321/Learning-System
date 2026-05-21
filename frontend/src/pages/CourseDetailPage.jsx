import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import AcademyIcon from "../components/AcademyIcon";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import { useAuth } from "../context/AuthContext";
import { academyImages } from "../siteContent";
import { formatPrice } from "../utils/formatPrice";

const courseBenefits = [
  { icon: "play", title: "Structured lessons", text: "Each course is organized into clear learning steps and reusable content blocks." },
  { icon: "award", title: "Assessment ready", text: "Quizzes and assignments can be attached to support practical learning outcomes." },
  { icon: "chart", title: "Progress tracking", text: "Students can monitor completion and return to their learning path anytime." },
];

const CourseDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);

  const fetchCourse = async () => {
    try {
      const response = await client.get(`/courses/${id}`);
      setCourse(response.data.data);
    } catch (error) {
      toast.error("Could not load course");
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [id]);

  useEffect(() => {
    const loadEnrollmentState = async () => {
      if (user?.role !== "student") {
        setIsEnrolled(false);
        return;
      }

      try {
        const response = await client.get("/enrollments/me/list");
        const enrolled = response.data.data.some(
          (enrollment) => String(enrollment.course?._id || enrollment.course) === String(id)
        );
        setIsEnrolled(enrolled);
      } catch (error) {
        setIsEnrolled(false);
      }
    };

    loadEnrollmentState();
  }, [id, user]);

  const handleEnroll = async () => {
    try {
      setIsEnrolling(true);
      await client.post(`/enrollments/${id}`);
      setIsEnrolled(true);
      toast.success("Enrolled successfully");
    } catch (error) {
      if (error.response?.status === 409) {
        setIsEnrolled(true);
        toast.info("You are already enrolled in this course");
        return;
      }

      toast.error(error.response?.data?.message || "Enrollment failed");
    } finally {
      setIsEnrolling(false);
    }
  };

  if (!course) {
    return (
      <section className="panel reveal-up">
        <LoadingState label="Loading course..." />
      </section>
    );
  }

  return (
    <div className="page-stack">
      <section className="course-detail-hero feature-section">
        <div className="course-detail-copy stack-lg course-detail-summary">
          <span className="eyebrow">{course.category || "Program"}</span>
          <div>
            <h1>{course.title}</h1>
            <p>{course.description}</p>
          </div>

          <div className="hero-metrics compact-metrics course-detail-metrics">
            <div className="metric-card">
              <strong>{course.lessons?.length || 0}</strong>
              <span>Lessons</span>
            </div>
            <div className="metric-card">
              <strong>{course.enrollmentCount || 0}</strong>
              <span>Enrollments</span>
            </div>
            <div className="metric-card">
              <strong>{formatPrice(course.price)}</strong>
              <span>Price</span>
            </div>
            <div className="metric-card course-instructor-card">
              <strong className="course-instructor-name">{course.instructor?.name || "TBA"}</strong>
              <span>Instructor</span>
            </div>
          </div>

          <div className="hero-actions">
            {user?.role === "student" && (
              <button
                type="button"
                className={`solid course-enroll-button${isEnrolled ? " is-enrolled" : ""}`}
                onClick={handleEnroll}
                disabled={isEnrolling || isEnrolled}
              >
                {isEnrolling ? "Enrolling..." : isEnrolled ? "Enrolled" : "Enroll in this Course"}
              </button>
            )}
            <Link className="ghost soft-ghost" to="/courses">
              Back to courses
            </Link>
          </div>
        </div>

        <div className="dashboard-media-card course-image-card course-detail-media">
          <img src={course.thumbnailUrl || academyImages.course} alt={course.title} />
          <div className="dashboard-floating-card">
            <span className="eyebrow">Program snapshot</span>
            <h3>Learn with a stronger academy presentation.</h3>
            <p>Course details now sit inside the same premium visual system as the landing and auth pages.</p>
          </div>
        </div>
      </section>

      <section className="feature-section split-hero">
        <div className="section-copy">
          <span className="eyebrow">Overview</span>
          <h2>What learners can expect from this course</h2>
          <p>
            This course is designed to fit into a guided LMS workflow, combining content delivery,
            progress visibility, and assessment-ready structure.
          </p>
        </div>

        <div className="feature-grid compact-grid">
          {courseBenefits.map((item) => (
            <article key={item.title} className="feature-card">
              <AcademyIcon name={item.icon} />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="feature-section split-hero course-body-grid">
        <article className="panel lesson-panel course-detail-panel">
          <span className="eyebrow">Lessons</span>
          <h2>Course content</h2>
          <div className="lesson-list course-detail-lesson-list">
            {course.lessons?.length ? (
              course.lessons.map((lesson, index) => (
                <div key={lesson._id || `${lesson.title}-${index}`} className="lesson-card">
                  <div className="lesson-index">{String(index + 1).padStart(2, "0")}</div>
                  <div>
                    <h3>{lesson.title}</h3>
                    <p>
                      {lesson.durationMinutes ? `${lesson.durationMinutes} min lesson` : "Self-paced lesson"}
                    </p>
                    <div className="lesson-links">
                      {lesson.videoUrl &&
                        (isEnrolled ? (
                          <a href={lesson.videoUrl} target="_blank" rel="noreferrer">
                            Watch video
                          </a>
                        ) : (
                          <span className="locked-link">Enroll to watch video</span>
                        ))}
                      {lesson.notesUrl && (
                        <a href={lesson.notesUrl} target="_blank" rel="noreferrer">
                          Open notes
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                icon="book"
                title="No lessons added yet"
                description="This course is ready to enroll, but lesson content has not been published yet."
              />
            )}
          </div>
        </article>

        <aside className="panel instructor-panel course-detail-panel">
          <span className="eyebrow">Instructor</span>
          <h2>{course.instructor?.name || "Instructor to be announced"}</h2>
          <p>
            This course is part of a role-aware LMS experience designed for guided delivery and clear
            progress tracking.
          </p>

          <div className="instructor-meta course-detail-instructor-meta">
            <div className="demo-pill instructor-meta-card">
              <strong>{course.category || "General"}</strong>
            </div>
            <div className="demo-pill instructor-meta-card">
              <strong>{course.isPublished ? "Published" : "Draft"}</strong>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default CourseDetailPage;
