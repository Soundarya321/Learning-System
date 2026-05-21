import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import AcademyIcon from "../components/AcademyIcon";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import { academyImages } from "../siteContent";
import { formatPrice } from "../utils/formatPrice";

const AdminCourseDetailPage = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCourse = async () => {
      setLoading(true);
      try {
        const response = await client.get(`/courses/${id}`);
        setCourse(response.data.data);
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not load course");
      } finally {
        setLoading(false);
      }
    };

    loadCourse();
  }, [id]);

  if (loading) {
    return (
      <section className="panel reveal-up">
        <LoadingState label="Loading course..." />
      </section>
    );
  }

  if (!course) {
    return (
      <section className="panel reveal-up stack-md">
        <EmptyState icon="book" title="Course not found" description="The selected course could not be loaded." />
        <Link className="ghost soft-ghost" to="/admin/courses">
          Back to courses
        </Link>
      </section>
    );
  }

  return (
    <div className="page-stack">
      <section className="course-detail-hero feature-section">
        <div className="course-detail-copy stack-lg course-detail-summary">
          <span className="eyebrow">Admin course details</span>
          <div>
            <h1>{course.title}</h1>
            <p>{course.description}</p>
          </div>

          <div className="hero-metrics compact-metrics course-detail-metrics">
            <div className="metric-card">
              <strong>{course.category || "Program"}</strong>
              <span>Category</span>
            </div>
            <div className="metric-card">
              <strong>{formatPrice(course.price)}</strong>
              <span>Price</span>
            </div>
            <div className="metric-card">
              <strong>{course.lessons?.length || 0}</strong>
              <span>Lessons</span>
            </div>
            <div className="metric-card">
              <strong>{course.enrollmentCount || 0}</strong>
              <span>Enrollments</span>
            </div>
          </div>

          <div className="hero-actions">
            <Link className="ghost soft-ghost" to="/admin/courses">
              Back to courses
            </Link>
            <Link className="solid" to={`/admin/courses/${course._id}/edit`}>
              Update course
            </Link>
          </div>
        </div>

        <div className="dashboard-media-card course-image-card course-detail-media">
          <img src={course.thumbnailUrl || academyImages.course} alt={course.title} />
          <div className="dashboard-floating-card">
            <span className="eyebrow">Program snapshot</span>
            <h3>Review the course the same way learners see it.</h3>
            <p>Admin course details keep the public information, content structure, and status visible in one place.</p>
          </div>
        </div>
      </section>

      <section className="feature-section split-hero">
        <div className="section-copy">
          <span className="eyebrow">Summary</span>
          <h2>Course overview</h2>
          <p>
            This detail view surfaces the metadata admins need to validate a course before editing or publishing updates.
          </p>
        </div>

        <div className="feature-grid compact-grid">
          <article className="feature-card">
            <AcademyIcon name="users" />
            <h3>Instructor</h3>
            <p>{course.instructor?.name || "TBA"}</p>
          </article>
          <article className="feature-card">
            <AcademyIcon name="chart" />
            <h3>Created</h3>
            <p>{new Date(course.createdAt).toLocaleDateString()}</p>
          </article>
          <article className="feature-card">
            <AcademyIcon name="shield" />
            <h3>Updated</h3>
            <p>{new Date(course.updatedAt).toLocaleDateString()}</p>
          </article>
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
                    <p>{lesson.durationMinutes ? `${lesson.durationMinutes} min lesson` : "Self-paced lesson"}</p>
                    <div className="lesson-links">
                      {lesson.videoUrl && (
                        <a href={lesson.videoUrl} target="_blank" rel="noreferrer">
                          Watch video
                        </a>
                      )}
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
                description="This course is ready for editing, but lesson content has not been published yet."
              />
            )}
          </div>
        </article>

        <aside className="panel instructor-panel course-detail-panel">
          <span className="eyebrow">Metadata</span>
          <h2>{course.category || "General"}</h2>
          <p>
            Admins can inspect this course before opening the edit form and applying updates to the record.
          </p>

          <div className="instructor-meta course-detail-instructor-meta">
            <div className="demo-pill instructor-meta-card">
              <strong>{formatPrice(course.price)}</strong>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default AdminCourseDetailPage;