import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../utils/formatPrice";

const journeySteps = [
  {
    title: "Choose a program",
    description: "Pick a role-ready learning path aligned to your next career move.",
  },
  {
    title: "Learn from mentors",
    description: "Use structured lessons, quizzes, assignments, and guided practice.",
  },
  {
    title: "Apply skills",
    description: "Work through course tasks and build confidence with practical workflows.",
  },
  {
    title: "Track progress",
    description: "Follow your progress through enrollments, analytics, and course milestones.",
  },
];

const highlights = [
  "Industry-aligned curriculum",
  "Live instructor workflows",
  "Hands-on quizzes and assignments",
  "Dashboards for students, instructors, and admins",
  "Progress tracking and activity visibility",
  "Any-device access for continuous learning",
];

const testimonials = [
  {
    quote: "The platform feels structured like a real academy, but still keeps the core learning flow simple.",
    author: "Student view",
  },
  {
    quote: "Course publishing, lessons, quizzes, and assignments are all available in one instructor workflow.",
    author: "Instructor view",
  },
  {
    quote: "Admin analytics and activity logs make it easy to present the whole system in one walkthrough.",
    author: "Admin view",
  },
];

const CoursesPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [showMoreFeatures, setShowMoreFeatures] = useState(false);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await client.get("/courses", { params: { search: query, category } });
      setCourses(response.data.data.items);
    } catch (error) {
      toast.error("Could not load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const categories = [...new Set(courses.map((course) => course.category).filter(Boolean))].slice(0, 4);

  return (
    <div className="page-stack">
      <section className="hero-shell">
        <div className="hero-copy">
          <span className="eyebrow">Career-focused learning platform</span>
          <h1>Build practical skills with an academy-style LMS experience.</h1>
          <p>
            Explore structured programs, guided lessons, progress tracking, quizzes, assignments,
            and admin visibility in one presentation-ready learning system.
          </p>

          <div className="hero-actions">
            <a href="#programs" className="solid">
              Explore Programs
            </a>
          </div>

          <div className="hero-metrics">
            <div className="metric-card">
              <strong>{courses.length || 0}+</strong>
              <span>Programs live</span>
            </div>
            <div className="metric-card">
              <strong>50+</strong>
              <span>Expert Instructors</span>
            </div>
            <div className="metric-card">
              <strong>24/7</strong>
              <span>Anytime access</span>
            </div>
            <div className="metric-card">
              <strong>100+</strong>
              <span>Students Enrolled</span>
            </div>
          </div>
        </div>

        <aside className="hero-showcase">
          <div className="showcase-panel primary">
            <span className="eyebrow">Why learners choose this format</span>
            <h3>Trusted academy layout with product depth underneath.</h3>
            <ul className="feature-bullets">
              <li>Clear learning journey from discovery to course completion</li>
              <li>Dedicated workflows for students, instructors, and admins</li>
              <li>Assignments, quizzes, uploads, analytics, and audit logs</li>
            </ul>
          </div>
          <div className="showcase-grid">
            <div className="showcase-panel accent">
              <strong>{categories[0] || "General"}</strong>
              <span>Popular learning track</span>
            </div>
            <div className="showcase-panel light">
              <strong>{categories[1] || "Mentored"}</strong>
              <span>Flexible format</span>
            </div>
          </div>
        </aside>
      </section>

      <section className="trust-strip panel-muted">
        <span>Trusted learning structure</span>
        <span>Quizzes and assessments</span>
        <span>Instructor-led content</span>
        <span>Progress visibility</span>
        <span>Presentation-ready demo flows</span>
      </section>

      <section className="feature-section split-hero">
        <div className="section-copy">
          <span className="eyebrow">About the platform</span>
          <h2>Shaping a more credible learning experience than a plain dashboard.</h2>
          <p>
            The reference site works because it feels like an academy first and a product second.
            This redesign keeps your existing LMS capabilities, but frames them inside a more polished
            brand and trust-led presentation.
          </p>
        </div>

        <div className="feature-grid compact-grid" id="platform-features">
          {highlights.slice(0, showMoreFeatures ? highlights.length : 4).map((item) => (
            <article key={item} className="feature-card">
              <span className="feature-icon">+</span>
              <h3>{item}</h3>
            </article>
          ))}
        </div>

        <div className="feature-actions-row">
          <button
            type="button"
            className="ghost soft-ghost feature-toggle"
            onClick={() => setShowMoreFeatures((prev) => !prev)}
            aria-expanded={showMoreFeatures}
            aria-controls="platform-features"
          >
            {showMoreFeatures ? "Show fewer features" : "View more features"}
          </button>
        </div>
      </section>

      <section className="feature-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">How it works</span>
            <h2>Your journey to course completion</h2>
          </div>
        </div>

        <div className="journey-grid">
          {journeySteps.map((step, index) => (
            <article key={step.title} className="journey-card">
              <span className="step-badge">0{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel course-panel" id="programs">
        <div className="panel-head panel-head-spacious">
          <div>
            <span className="eyebrow">Programs</span>
            <h2>Explore courses</h2>
          </div>
          <div className="filters filters-wide">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title or description"
            />
            <input
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="Filter by category"
            />
            <button type="button" onClick={fetchCourses} className="solid">
              Apply
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading courses..." />
        ) : (
          <div className="course-grid academy-grid">
            {courses.map((course) => (
              <article key={course._id} className="course-card academy-card">
                <div className="course-card-body">
                  <span className="course-tag">{course.category || "Program"}</span>
                  <h3>{course.title}</h3>
                  <p className="course-description">{course.description}</p>
                </div>
                <div className="course-card-footer">
                  <div className="course-meta">
                    <span>{course.lessons?.length || 0} lessons</span>
                    <span>{course.enrollmentCount || 0} enrolled</span>
                    <span>{formatPrice(course.price)}</span>
                  </div>
                  <Link className="solid course-card-link" to={`/courses/${course._id}`}>
                    View details
                  </Link>
                </div>
              </article>
            ))}
            {!courses.length && (
              <EmptyState
                icon="compass"
                title="No courses found"
                description="Try a different search term or category filter to discover available programs."
              />
            )}
          </div>
        )}
      </section>

      <section className="feature-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">Success stories</span>
            <h2>Show the full system through believable user perspectives</h2>
          </div>
        </div>
        <div className="testimonial-grid">
          {testimonials.map((item) => (
            <article key={item.author} className="testimonial-card">
              <p>&ldquo;{item.quote}&rdquo;</p>
              <strong>{item.author}</strong>
            </article>
          ))}
        </div>
      </section>

      {!user && (
        <section className="cta-banner">
          <div>
            <span className="eyebrow">Ready to begin?</span>
            <h2>Learn smarter, build faster, and grow beyond limits.</h2>
            <p>
              Explore interactive courses, real-world assignments, and powerful learning tools
              designed for students, instructors, and future innovators.
            </p>
          </div>
          <div className="hero-actions">
            <Link to="/login" className="ghost soft-ghost light-ghost">
              Login to Access
            </Link>
            <Link to="/register" className="solid">
              Create Account
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};

export default CoursesPage;
