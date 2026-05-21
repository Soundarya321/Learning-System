import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import client from "../api/client";
import AcademyIcon from "../components/AcademyIcon";
import EmptyState from "../components/EmptyState";
import FieldError from "../components/FieldError";
import LoadingState from "../components/LoadingState";
import { academyImages } from "../siteContent";
import { validateCourse, validateLesson } from "../utils/validation";

const defaultCourse = {
  title: "",
  description: "",
  category: "",
  price: 0,
  thumbnailUrl: "",
};

const defaultLesson = {
  title: "",
  videoUrl: "",
  notesUrl: "",
  durationMinutes: 0,
};

const instructorHighlights = [
  { icon: "book", title: "Create programs", text: "Build presentation-ready courses with categories, descriptions, and media." },
  { icon: "play", title: "Structure lessons", text: "Add video and notes links so each course has a guided learning path." },
  { icon: "award", title: "Support assessments", text: "Use the same instructor workspace alongside quizzes and assignments." },
];

const InstructorDashboardPage = () => {
  const [form, setForm] = useState(defaultCourse);
  const [courses, setCourses] = useState([]);
  const [lessonForms, setLessonForms] = useState({});
  const [courseErrors, setCourseErrors] = useState({});
  const [lessonErrors, setLessonErrors] = useState({});
  const [editingLessons, setEditingLessons] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);

  const handleChange = (event) => {
    const nextValues = { ...form, [event.target.name]: event.target.value };
    setForm(nextValues);
    setCourseErrors(validateCourse(nextValues));
  };

  const loadCourses = async () => {
    setIsLoadingCourses(true);
    try {
      const response = await client.get("/courses/mine/list");
      setCourses(response.data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load your courses");
    } finally {
      setIsLoadingCourses(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const setLessonFormValue = (courseId, name, value) => {
    setLessonForms((prev) => {
      const nextValues = {
        ...(prev[courseId] || defaultLesson),
        [name]: value,
      };

      setLessonErrors((prevErrors) => ({
        ...prevErrors,
        [courseId]: validateLesson(nextValues),
      }));

      return {
        ...prev,
        [courseId]: {
          ...nextValues,
        },
      };
    });
  };

  const startLessonEdit = (courseId, lesson) => {
    setEditingLessons((prev) => ({
      ...prev,
      [courseId]: lesson._id,
    }));

    setLessonForms((prev) => ({
      ...prev,
      [courseId]: {
        title: lesson.title || "",
        videoUrl: lesson.videoUrl || "",
        notesUrl: lesson.notesUrl || "",
        durationMinutes: lesson.durationMinutes || 0,
      },
    }));
  };

  const resetLessonForm = (courseId) => {
    setLessonForms((prev) => ({ ...prev, [courseId]: defaultLesson }));
    setEditingLessons((prev) => ({ ...prev, [courseId]: null }));
    setLessonErrors((prev) => ({ ...prev, [courseId]: {} }));
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const payload = new FormData();
    payload.append("file", file);

    setIsUploading(true);
    try {
      const response = await client.post("/uploads/single", payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setForm((prev) => ({ ...prev, thumbnailUrl: response.data.data.url }));
      toast.success("File uploaded");
    } catch (error) {
      toast.error(error.response?.data?.message || "Upload failed");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateCourse(form);
    setCourseErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setIsSubmitting(true);

    try {
      await client.post("/courses", { ...form, price: Number(form.price) });
      toast.success("Course created");
      setForm(defaultCourse);
      await loadCourses();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not create course");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLessonSubmit = async (event, courseId) => {
    event.preventDefault();

    const lessonForm = lessonForms[courseId] || defaultLesson;
    const nextErrors = validateLesson(lessonForm);
    setLessonErrors((prev) => ({ ...prev, [courseId]: nextErrors }));
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    const editingLessonId = editingLessons[courseId];
    const payload = {
      ...lessonForm,
      durationMinutes: Number(lessonForm.durationMinutes || 0),
    };

    try {
      if (editingLessonId) {
        await client.patch(`/courses/${courseId}/lessons/${editingLessonId}`, payload);
        toast.success("Lesson updated");
      } else {
        await client.post(`/courses/${courseId}/lessons`, payload);
        toast.success("Lesson added");
      }

      resetLessonForm(courseId);
      await loadCourses();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save lesson");
    }
  };

  const handleLessonDelete = async (courseId, lessonId) => {
    try {
      await client.delete(`/courses/${courseId}/lessons/${lessonId}`);
      toast.success("Lesson deleted");
      if (editingLessons[courseId] === lessonId) {
        resetLessonForm(courseId);
      }
      await loadCourses();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete lesson");
    }
  };

  return (
    <div className="page-stack">
      <section className="dashboard-hero reveal-up">
        <div className="dashboard-copy stack-lg">
          <span className="eyebrow">Instructor workspace</span>
          <div>
            <h1>Design and manage learning programs with a branded academy workflow.</h1>
            <p>Create courses, upload assets, and manage lesson content from a more polished teaching console.</p>
          </div>

          <div className="hero-metrics compact-metrics">
            <div className="metric-card">
              <strong>{courses.length}</strong>
              <span>Courses created</span>
            </div>
            <div className="metric-card">
              <strong>{courses.reduce((total, course) => total + (course.lessons?.length || 0), 0)}</strong>
              <span>Total lessons</span>
            </div>
            <div className="metric-card">
              <strong>{isUploading ? "Live" : "Ready"}</strong>
              <span>Asset workflow</span>
            </div>
          </div>

          <div className="feature-grid compact-grid reveal-up delay-1">
            {instructorHighlights.map((item) => (
              <article key={item.title} className="feature-card">
                <AcademyIcon name={item.icon} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="dashboard-media-card reveal-up delay-2">
          <img src={academyImages.instructor} alt="Instructor using a laptop to design course material" />
          <div className="dashboard-floating-card">
            <span className="eyebrow">Teaching flow</span>
            <h3>Move from course creation to lesson planning in one pass.</h3>
            <p>The instructor view now matches the same academy-style presentation as the public pages.</p>
          </div>
        </div>
      </section>

      <section className="workspace-grid reveal-up delay-1">
        <section className="panel workspace-main">
          <div className="section-head">
            <div>
              <span className="eyebrow">Create</span>
              <h2>Create New Course</h2>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Title
              <input name="title" value={form.title} onChange={handleChange} required />
              <FieldError message={courseErrors.title} />
            </label>

            <label>
              Description
              <textarea name="description" value={form.description} onChange={handleChange} required />
              <FieldError message={courseErrors.description} />
            </label>

            <label>
              Category
              <input name="category" value={form.category} onChange={handleChange} required />
              <FieldError message={courseErrors.category} />
            </label>

            <label>
              Price
              <input name="price" type="number" min={0} value={form.price} onChange={handleChange} />
              <FieldError message={courseErrors.price} />
            </label>

            <label>
              Course Asset Upload
              <input
                type="file"
                accept=".pdf,image/*,video/mp4,video/webm"
                onChange={handleFileUpload}
                disabled={isUploading}
              />
            </label>

            <label>
              Thumbnail or Resource URL
              <input
                name="thumbnailUrl"
                value={form.thumbnailUrl}
                onChange={handleChange}
                placeholder="Uploaded file URL appears here"
              />
              <FieldError message={courseErrors.thumbnailUrl} />
            </label>

            {form.thumbnailUrl && (
              <p>
                Uploaded file ready: <a href={form.thumbnailUrl} target="_blank" rel="noreferrer">open asset</a>
              </p>
            )}

            <button className="solid" disabled={isSubmitting || isUploading} type="submit">
              {isSubmitting ? "Saving..." : isUploading ? "Uploading..." : "Create Course"}
            </button>
          </form>
        </section>

        <aside className="panel workspace-side">
          <span className="eyebrow">Studio guide</span>
          <h2>What makes this instructor demo stronger</h2>
          <div className="auth-highlight-list">
            <article className="auth-highlight-card">
              <AcademyIcon name="compass" />
              <div>
                <h3>Branded hero and metrics</h3>
                <p>Starts with a confident academy-style presentation instead of a plain form block.</p>
              </div>
            </article>
            <article className="auth-highlight-card">
              <AcademyIcon name="chart" />
              <div>
                <h3>Clear content management</h3>
                <p>Courses and lessons are separated into creation and management surfaces.</p>
              </div>
            </article>
          </div>
        </aside>
      </section>

      <section className="panel reveal-up delay-2">
        <div className="section-head">
          <div>
            <span className="eyebrow">Library</span>
            <h2>Your Courses</h2>
          </div>
        </div>
        {isLoadingCourses ? (
          <LoadingState label="Loading your course library..." />
        ) : courses.length ? (
          <div className="course-grid academy-grid instructor-course-grid">
            {courses.map((course) => {
              const lessonForm = lessonForms[course._id] || defaultLesson;
              const isEditing = Boolean(editingLessons[course._id]);

              return (
                <article key={course._id} className="course-card academy-card instructor-course-card reveal-up">
                  <div className="instructor-course-summary">
                    <span className="course-tag">{course.category || "Program"}</span>
                    <h3>{course.title}</h3>
                    <p className="course-description">{course.description}</p>
                    <div className="course-meta instructor-course-meta">
                      <span>{course.lessons?.length || 0} lessons</span>
                      <span>{course.enrollmentCount || 0} enrolled</span>
                    </div>
                  </div>

                  <div className="instructor-course-body">
                    <form className="form-grid" onSubmit={(event) => handleLessonSubmit(event, course._id)}>
                      <label>
                        Lesson Title
                        <input
                          value={lessonForm.title}
                          onChange={(event) => setLessonFormValue(course._id, "title", event.target.value)}
                          required
                        />
                        <FieldError message={lessonErrors[course._id]?.title} />
                      </label>

                      <label>
                        Video URL
                        <input
                          value={lessonForm.videoUrl}
                          onChange={(event) => setLessonFormValue(course._id, "videoUrl", event.target.value)}
                          placeholder="https://..."
                        />
                        <FieldError message={lessonErrors[course._id]?.videoUrl} />
                      </label>

                      <label>
                        Notes URL
                        <input
                          value={lessonForm.notesUrl}
                          onChange={(event) => setLessonFormValue(course._id, "notesUrl", event.target.value)}
                          placeholder="https://..."
                        />
                        <FieldError message={lessonErrors[course._id]?.notesUrl} />
                      </label>

                      <label>
                        Duration (minutes)
                        <input
                          type="number"
                          min={0}
                          value={lessonForm.durationMinutes}
                          onChange={(event) => setLessonFormValue(course._id, "durationMinutes", event.target.value)}
                        />
                        <FieldError message={lessonErrors[course._id]?.durationMinutes} />
                      </label>

                      <div className="quick-links">
                        <button className="solid" type="submit">
                          {isEditing ? "Update Lesson" : "Add Lesson"}
                        </button>
                        {isEditing && (
                          <button className="ghost" type="button" onClick={() => resetLessonForm(course._id)}>
                            Cancel Edit
                          </button>
                        )}
                      </div>
                    </form>

                    <div className="form-grid instructor-course-lessons">
                      {course.lessons.map((lesson) => (
                        <div key={lesson._id} className="stat-box elevated-box">
                          <strong>{lesson.title}</strong>
                          <span>{lesson.durationMinutes} min</span>
                          {lesson.videoUrl && (
                            <a href={lesson.videoUrl} target="_blank" rel="noreferrer">
                              Open video
                            </a>
                          )}
                          {lesson.notesUrl && (
                            <a href={lesson.notesUrl} target="_blank" rel="noreferrer">
                              Open notes
                            </a>
                          )}
                          <div className="quick-links">
                            <button className="ghost" type="button" onClick={() => startLessonEdit(course._id, lesson)}>
                              Edit
                            </button>
                            <button
                              className="ghost"
                              type="button"
                              onClick={() => handleLessonDelete(course._id, lesson._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                      {!course.lessons.length && (
                        <EmptyState
                          icon="play"
                          title="No lessons added yet"
                          description="Add the first lesson to turn this course into a guided learning journey."
                        />
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon="book"
            title="No courses created yet"
            description="Create your first course to start building the instructor showcase and lesson workflow."
          />
        )}
      </section>
    </div>
  );
};

export default InstructorDashboardPage;