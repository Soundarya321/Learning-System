import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import client from "../api/client";
import AcademyIcon from "../components/AcademyIcon";
import EmptyState from "../components/EmptyState";
import FieldError from "../components/FieldError";
import LoadingState from "../components/LoadingState";
import { useAuth } from "../context/AuthContext";
import { academyImages } from "../siteContent";
import { validateAssignment, validateAssignmentReview, validateAssignmentSubmission } from "../utils/validation";

const emptyAssignment = {
  courseId: "",
  title: "",
  description: "",
  dueDate: "",
  resourceUrl: "",
  maxScore: 100,
  isPublished: true,
};

const assignmentHighlights = [
  { icon: "award", title: "Coursework publishing", text: "Create assignments with due dates, scoring, and resource links." },
  { icon: "compass", title: "Student submission flow", text: "Students can submit notes and file links inside a clearer, more guided layout." },
  { icon: "chart", title: "Review and feedback", text: "Instructors can inspect submissions and grade them in the same assessment space." },
];

const AssignmentsPage = () => {
  const { user } = useAuth();
  const isStudent = user?.role === "student";
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [submissionsByAssignment, setSubmissionsByAssignment] = useState({});
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(emptyAssignment);
  const [submissionForms, setSubmissionForms] = useState({});
  const [reviewForms, setReviewForms] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [submissionErrors, setSubmissionErrors] = useState({});
  const [reviewErrors, setReviewErrors] = useState({});
  const submittedAssignmentIds = new Set(submissions.map((submission) => submission.assignment?._id).filter(Boolean));

  const loadBaseData = async () => {
    setLoading(true);
    try {
      if (isStudent) {
        const [enrollmentResponse, submissionResponse] = await Promise.all([
          client.get("/enrollments/me/list"),
          client.get("/assignments/me/submissions"),
        ]);
        const courseItems = enrollmentResponse.data.data.map((enrollment) => enrollment.course).filter(Boolean);
        setCourses(courseItems);
        setSubmissions(submissionResponse.data.data);
        setSelectedCourseId(courseItems[0]?._id || "");
      } else {
        const response = await client.get("/courses/mine/list");
        setCourses(response.data.data);
        setSelectedCourseId(response.data.data[0]?._id || "");
        setForm((prev) => ({ ...prev, courseId: response.data.data[0]?._id || "" }));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load assignment workspace");
    } finally {
      setLoading(false);
    }
  };

  const loadAssignments = async (courseId) => {
    if (!courseId) {
      setAssignments([]);
      return;
    }

    try {
      const response = await client.get(`/assignments/course/${courseId}`);
      setAssignments(response.data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load assignments");
    }
  };

  useEffect(() => {
    loadBaseData();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      loadAssignments(selectedCourseId);
    }
  }, [selectedCourseId]);

  const handleCreateAssignment = async (event) => {
    event.preventDefault();
    const nextErrors = validateAssignment(form);
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setIsSaving(true);
    try {
      await client.post("/assignments", form);
      toast.success("Assignment created");
      setForm((prev) => ({ ...emptyAssignment, courseId: prev.courseId }));
      await loadAssignments(form.courseId);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not create assignment");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAssignmentSubmit = async (assignmentId) => {
    const payload = submissionForms[assignmentId] || { submissionText: "", fileUrl: "" };
    const nextErrors = validateAssignmentSubmission(payload);
    setSubmissionErrors((prev) => ({ ...prev, [assignmentId]: nextErrors }));
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    try {
      await client.post(`/assignments/${assignmentId}/submit`, payload);
      toast.success("Assignment submitted");
      await loadBaseData();
      await loadAssignments(selectedCourseId);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not submit assignment");
    }
  };

  const loadAssignmentSubmissions = async (assignmentId) => {
    try {
      const response = await client.get(`/assignments/${assignmentId}/submissions`);
      setSubmissionsByAssignment((prev) => ({ ...prev, [assignmentId]: response.data.data }));
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load submissions");
    }
  };

  const handleReview = async (submissionId) => {
    const payload = reviewForms[submissionId] || { score: 0, feedback: "", status: "reviewed" };
    const nextErrors = validateAssignmentReview(payload);
    setReviewErrors((prev) => ({ ...prev, [submissionId]: nextErrors }));
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    try {
      await client.patch(`/assignments/submissions/${submissionId}/review`, payload);
      toast.success("Submission reviewed");
      const assignmentId = Object.keys(submissionsByAssignment).find((key) =>
        submissionsByAssignment[key].some((submission) => submission._id === submissionId),
      );
      if (assignmentId) {
        await loadAssignmentSubmissions(assignmentId);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not review submission");
    }
  };

  if (loading) {
    return (
      <section className="panel reveal-up">
        <LoadingState label="Loading assignment workspace..." />
      </section>
    );
  }

  return (
    <div className="page-stack">
      <section className="dashboard-hero reveal-up">
        <div className="dashboard-copy stack-lg">
          <span className="eyebrow">Assignment studio</span>
          <div>
            <h1>{isStudent ? "Submit coursework inside a cleaner learner-friendly workspace." : "Publish and review assignments with a more credible academy presentation."}</h1>
            <p>{isStudent ? "Browse assignment tasks by course, submit your work, and track review status." : "Manage assignment briefs, due dates, scoring, and reviews from one polished instructor workflow."}</p>
          </div>

          <div className="hero-metrics compact-metrics">
            <div className="metric-card">
              <strong>{courses.length}</strong>
              <span>Available courses</span>
            </div>
            <div className="metric-card">
              <strong>{assignments.length}</strong>
              <span>Visible assignments</span>
            </div>
            <div className="metric-card">
              <strong>{isStudent ? submissions.length : Object.keys(submissionsByAssignment).length}</strong>
              <span>{isStudent ? "My submissions" : "Loaded reviews"}</span>
            </div>
          </div>

          <div className="feature-grid compact-grid reveal-up delay-1">
            {assignmentHighlights.map((item) => (
              <article key={item.title} className="feature-card">
                <AcademyIcon name={item.icon} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="dashboard-media-card reveal-up delay-2">
          <img src={academyImages.assignment} alt="Learner organizing coursework and written assignments" />
          <div className="dashboard-floating-card">
            <span className="eyebrow">Coursework flow</span>
            <h3>Bring assignments into the same premium academy shell.</h3>
            <p>This route now feels connected to the rest of the platform instead of functioning as a utility screen.</p>
          </div>
        </div>
      </section>

      <section className="panel stack-lg reveal-up delay-1">
        <div className="panel-head panel-head-spacious">
        <div>
          <span className="eyebrow">Workspace</span>
          <h2>Assignments</h2>
          <p>{isStudent ? "Submit coursework for your enrolled classes." : "Publish assignments and review student submissions."}</p>
        </div>
        <label className="inline-field">
          Course
          <select value={selectedCourseId} onChange={(event) => setSelectedCourseId(event.target.value)}>
            <option value="">Select course</option>
            {courses.map((course) => (
              <option key={course._id} value={course._id}>
                {course.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!isStudent && (
        <section className="course-card academy-card stack-md reveal-up delay-2">
          <h2>Create Assignment</h2>
          <form className="form-grid" onSubmit={handleCreateAssignment}>
            <label>
              Course
              <select
                value={form.courseId}
                onChange={(event) => {
                  const nextValues = { ...form, courseId: event.target.value };
                  setForm(nextValues);
                  setFormErrors(validateAssignment(nextValues));
                }}
                required
              >
                <option value="">Select course</option>
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))}
              </select>
              <FieldError message={formErrors.courseId} />
            </label>
            <label>
              Title
              <input value={form.title} onChange={(event) => {
                const nextValues = { ...form, title: event.target.value };
                setForm(nextValues);
                setFormErrors(validateAssignment(nextValues));
              }} required />
              <FieldError message={formErrors.title} />
            </label>
            <label>
              Description
              <textarea value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} />
            </label>
            <div className="split-grid">
              <label>
                Due Date
                <input type="datetime-local" value={form.dueDate} onChange={(event) => setForm((prev) => ({ ...prev, dueDate: event.target.value }))} />
              </label>
              <label>
                Max Score
                <input type="number" min={0} value={form.maxScore} onChange={(event) => setForm((prev) => ({ ...prev, maxScore: Number(event.target.value) }))} />
                <FieldError message={formErrors.maxScore} />
              </label>
            </div>
            <label>
              Resource URL
              <input value={form.resourceUrl} onChange={(event) => {
                const nextValues = { ...form, resourceUrl: event.target.value };
                setForm(nextValues);
                setFormErrors(validateAssignment(nextValues));
              }} />
              <FieldError message={formErrors.resourceUrl} />
            </label>
            <button className="solid" type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Create Assignment"}
            </button>
          </form>
        </section>
      )}

      <section className="course-grid academy-grid reveal-up delay-2">
        {assignments.map((assignment) => (
          <article key={assignment._id} className="course-card academy-card stack-sm">
            <span className="course-tag">Assignment</span>
            <h3>{assignment.title}</h3>
            <p>{assignment.description || "No description"}</p>
            <small>
              Due: {assignment.dueDate ? new Date(assignment.dueDate).toLocaleString() : "No due date"}
            </small>
            <small>Max score: {assignment.maxScore}</small>

            {isStudent ? (
              submittedAssignmentIds.has(assignment._id) ? (
                <div className="nested-card stack-sm">
                  <strong>Assignment Already Submitted</strong>
                  <span>Your submission for this assignment has already been recorded.</span>
                </div>
              ) : (
                <div className="stack-sm">
                  <label>
                    Submission Notes
                    <textarea
                      value={submissionForms[assignment._id]?.submissionText || ""}
                      onChange={(event) =>
                        setSubmissionForms((prev) => ({
                          ...prev,
                          [assignment._id]: { ...(prev[assignment._id] || {}), submissionText: event.target.value },
                        }))
                      }
                    />
                    <FieldError message={submissionErrors[assignment._id]?.submissionText} />
                  </label>
                  <label>
                    File URL
                    <input
                      value={submissionForms[assignment._id]?.fileUrl || ""}
                      onChange={(event) =>
                        setSubmissionForms((prev) => ({
                          ...prev,
                          [assignment._id]: { ...(prev[assignment._id] || {}), fileUrl: event.target.value },
                        }))
                      }
                    />
                    <FieldError message={submissionErrors[assignment._id]?.fileUrl} />
                  </label>
                  <button className="solid" type="button" onClick={() => handleAssignmentSubmit(assignment._id)}>
                    Submit Assignment
                  </button>
                </div>
              )
            ) : (
              <div className="stack-sm">
                <button className="ghost" type="button" onClick={() => loadAssignmentSubmissions(assignment._id)}>
                  View Submissions
                </button>
                {submissionsByAssignment[assignment._id] && (
                  <div className="scroll-list">
                    {submissionsByAssignment[assignment._id].map((submission) => (
                      <div key={submission._id} className="nested-card stack-sm">
                        <strong>{submission.student?.name}</strong>
                        <span>{submission.submissionText || "No submission text"}</span>
                        {submission.fileUrl && (
                          <a href={submission.fileUrl} target="_blank" rel="noreferrer">
                            Open file
                          </a>
                        )}
                        <div className="split-grid">
                          <label>
                            Score
                            <input
                              type="number"
                              min={0}
                              value={reviewForms[submission._id]?.score ?? submission.score ?? 0}
                              onChange={(event) =>
                                setReviewForms((prev) => ({
                                  ...prev,
                                  [submission._id]: {
                                    ...(prev[submission._id] || {}),
                                    score: Number(event.target.value),
                                    status: "reviewed",
                                  },
                                }))
                              }
                            />
                            <FieldError message={reviewErrors[submission._id]?.score} />
                          </label>
                          <label>
                            Feedback
                            <input
                              value={reviewForms[submission._id]?.feedback ?? submission.feedback ?? ""}
                              onChange={(event) =>
                                setReviewForms((prev) => ({
                                  ...prev,
                                  [submission._id]: {
                                    ...(prev[submission._id] || {}),
                                    feedback: event.target.value,
                                    status: "reviewed",
                                  },
                                }))
                              }
                            />
                          </label>
                        </div>
                        <button className="solid" type="button" onClick={() => handleReview(submission._id)}>
                          Save Review
                        </button>
                      </div>
                    ))}
                    {!submissionsByAssignment[assignment._id].length && (
                      <EmptyState
                        icon="award"
                        title="No submissions yet"
                        description="Student submissions for this assignment will appear here once work is submitted."
                      />
                    )}
                  </div>
                )}
              </div>
            )}
          </article>
        ))}
        {!assignments.length && (
          <EmptyState
            icon="book"
            title="No assignments available"
            description="Choose another course or publish a new assignment to populate this workspace."
          />
        )}
      </section>

      {isStudent && (
        <section className="course-card academy-card stack-sm reveal-up delay-3">
          <h2>Your Submissions</h2>
          <div className="scroll-list">
            {submissions.map((submission) => (
              <div key={submission._id} className="list-row">
                <span>{submission.assignment?.title}</span>
                <span>{submission.course?.title}</span>
                <strong>{submission.status}</strong>
              </div>
            ))}
            {!submissions.length && (
              <EmptyState
                icon="compass"
                title="No assignment submissions yet"
                description="Your submitted coursework will appear here once you send your first assignment."
              />
            )}
          </div>
        </section>
      )}
      </section>
    </div>
  );
};

export default AssignmentsPage;
