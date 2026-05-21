import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import AcademyIcon from "../components/AcademyIcon";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import { academyImages } from "../siteContent";
import { formatPrice } from "../utils/formatPrice";

const courseHighlights = [
  {
    icon: "book",
    title: "Catalog oversight",
    text: "Review every course from a single admin workspace and keep the catalog accurate.",
  },
  {
    icon: "chart",
    title: "Program visibility",
    text: "See course totals, lesson counts, and enrollment activity without leaving the admin area.",
  },
  {
    icon: "shield",
    title: "Controlled updates",
    text: "Open a course detail view or update an existing course using the same protected admin flow.",
  },
];

const AdminCoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingCourseId, setDeletingCourseId] = useState(null);

  useEffect(() => {
    const loadCourses = async () => {
      setLoading(true);
      try {
        const response = await client.get("/courses/mine/list");
        setCourses(response.data.data);
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not load courses");
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, []);

  const stats = useMemo(
    () => ({
      total: courses.length,
      lessons: courses.reduce((total, course) => total + (course.lessons?.length || 0), 0),
      enrolled: courses.reduce((total, course) => total + (course.enrollmentCount || 0), 0),
    }),
    [courses],
  );

  const handleDeleteCourse = async (course) => {
    const confirmed = window.confirm(`Delete ${course.title}? This action cannot be undone.`);
    if (!confirmed) {
      return;
    }

    setDeletingCourseId(course._id);
    try {
      await client.delete(`/courses/${course._id}`);
      setCourses((currentCourses) => currentCourses.filter((item) => item._id !== course._id));
      toast.success("Course deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete course");
    } finally {
      setDeletingCourseId(null);
    }
  };

  return (
    <div className="page-stack">
      <section className="dashboard-hero reveal-up">
        <div className="dashboard-copy stack-lg">
          <span className="eyebrow">Admin course management</span>
          <div>
            <h1>Manage courses from a dedicated admin workspace.</h1>
            <p>Open course details, update course information, and keep the catalog aligned with what the platform should present.</p>
          </div>

          <div className="hero-metrics compact-metrics">
            <div className="metric-card">
              <strong>{stats.total}</strong>
              <span>Courses</span>
            </div>
            <div className="metric-card">
              <strong>{stats.lessons}</strong>
              <span>Lessons</span>
            </div>
            <div className="metric-card">
              <strong>{stats.enrolled}</strong>
              <span>Enrollments</span>
            </div>
          </div>

          <div className="feature-grid compact-grid reveal-up delay-1">
            {courseHighlights.map((item) => (
              <article key={item.title} className="feature-card">
                <AcademyIcon name={item.icon} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="dashboard-media-card reveal-up delay-2">
          <img src={academyImages.admin} alt="Admin reviewing courses in the management console" />
          <div className="dashboard-floating-card">
            <span className="eyebrow">Course catalog</span>
            <h3>Everything needed to inspect and update a course sits here.</h3>
            <p>Use the admin detail and edit views to keep the LMS catalog polished and accurate.</p>
          </div>
        </div>
      </section>

      <section className="panel reveal-up delay-1">
        <div className="panel-head panel-head-spacious">
          <div>
            <h2>All courses</h2>
          </div>
          <div className="hero-actions">
            <Link className="ghost soft-ghost" to="/admin">
              Back to dashboard
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading courses..." />
        ) : courses.length ? (
          <div className="scroll-list">
            {courses.map((course) => (
              <div key={course._id} className="list-row admin-course-row">
                <div>
                  <strong>{course.title}</strong>
                  <p>{course.description}</p>
                </div>

                <div className="admin-course-meta">
                  <strong>{course.category || "Program"}</strong>
                </div>

                <div>
                  <strong>{course.instructor?.name || "TBA"}</strong>
                  <p>{course.instructor?.email || "No instructor assigned"}</p>
                </div>

                <div>
                  <strong>{formatPrice(course.price)}</strong>
                  <p>
                    {course.lessons?.length || 0} lessons · {course.enrollmentCount || 0} enrolled
                  </p>
                </div>

                <div className="quick-links admin-course-actions">
                  <Link className="ghost" to={`/admin/courses/${course._id}`}>
                    View
                  </Link>
                  <Link className="ghost" to={`/admin/courses/${course._id}/edit`}>
                    Update
                  </Link>
                  <button
                    type="button"
                    className="ghost admin-course-delete"
                    onClick={() => handleDeleteCourse(course)}
                    disabled={deletingCourseId === course._id}
                  >
                    {deletingCourseId === course._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="book"
            title="No courses found"
            description="Course records will appear here once the catalog contains published or draft programs."
          />
        )}
      </section>
    </div>
  );
};

export default AdminCoursesPage;