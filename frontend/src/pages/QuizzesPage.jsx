import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import AcademyIcon from "../components/AcademyIcon";
import EmptyState from "../components/EmptyState";
import FieldError from "../components/FieldError";
import LoadingState from "../components/LoadingState";
import { useAuth } from "../context/AuthContext";
import { academyImages } from "../siteContent";
import { validateQuiz, validateQuizSubmission } from "../utils/validation";

const emptyQuestion = {
  prompt: "",
  options: ["", ""],
  correctOptionIndex: 0,
  points: 1,
};

const quizHighlights = [
  { icon: "play", title: "Structured questions", text: "Build quizzes with multiple questions, options, points, and publish-ready flow." },
  { icon: "chart", title: "Track outcomes", text: "Students can submit attempts while instructors review scores and performance." },
  { icon: "award", title: "Assessment-led learning", text: "Quizzes become part of a more credible academy experience instead of a separate utility page." },
];

const QuizzesPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [activeQuizId, setActiveQuizId] = useState("");
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [attemptsByQuiz, setAttemptsByQuiz] = useState({});
  const [form, setForm] = useState({
    courseId: "",
    title: "",
    description: "",
    isPublished: true,
    questions: [{ ...emptyQuestion }],
  });
  const [formErrors, setFormErrors] = useState({});
  const [submissionErrors, setSubmissionErrors] = useState({});
  const quizDetailRef = useRef(null);
  const submittedQuizIds = useMemo(
    () => new Set(attempts.map((attempt) => attempt.quiz?._id).filter(Boolean)),
    [attempts]
  );

  const isStudent = user?.role === "student";
  const selectedQuiz = useMemo(() => quizzes.find((quiz) => quiz._id === activeQuizId), [activeQuizId, quizzes]);
  const selectedAttemptId = useMemo(
    () => attempts.find((attempt) => attempt.quiz?._id === selectedQuiz?._id)?._id,
    [attempts, selectedQuiz?._id]
  );

  const handleOpenQuiz = (quizId) => {
    setActiveQuizId(quizId);
    requestAnimationFrame(() => {
      quizDetailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const loadBaseData = async () => {
    setLoading(true);
    try {
      if (isStudent) {
        const [enrollmentResponse, attemptResponse] = await Promise.all([
          client.get("/enrollments/me/list"),
          client.get("/quizzes/me/attempts"),
        ]);

        const courseItems = enrollmentResponse.data.data.map((enrollment) => enrollment.course).filter(Boolean);
        setCourses(courseItems);
        setAttempts(attemptResponse.data.data);
        const initialCourseId = courseItems[0]?._id || "";
        setSelectedCourseId(initialCourseId);
      } else {
        const response = await client.get("/courses/mine/list");
        setCourses(response.data.data);
        setForm((prev) => ({ ...prev, courseId: response.data.data[0]?._id || "" }));
        setSelectedCourseId(response.data.data[0]?._id || "");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load quiz data");
    } finally {
      setLoading(false);
    }
  };

  const loadQuizzes = async (courseId) => {
    if (!courseId) {
      setQuizzes([]);
      setActiveQuizId("");
      return;
    }

    try {
      const response = await client.get(`/quizzes/course/${courseId}`);
      setQuizzes(response.data.data);
      setActiveQuizId(response.data.data[0]?._id || "");
      setAnswers({});
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load quizzes");
    }
  };

  useEffect(() => {
    loadBaseData();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      loadQuizzes(selectedCourseId);
    }
  }, [selectedCourseId]);

  const updateQuestion = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((question, questionIndex) =>
        questionIndex === index ? { ...question, [field]: value } : question,
      ),
    }));
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((question, currentIndex) =>
        currentIndex === questionIndex
          ? {
              ...question,
              options: question.options.map((option, currentOptionIndex) =>
                currentOptionIndex === optionIndex ? value : option,
              ),
            }
          : question,
      ),
    }));
  };

  const addQuestion = () => {
    setForm((prev) => ({
      ...prev,
      questions: [...prev.questions, { ...emptyQuestion, options: ["", ""] }],
    }));
  };

  const addOption = (questionIndex) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((question, currentIndex) =>
        currentIndex === questionIndex ? { ...question, options: [...question.options, ""] } : question,
      ),
    }));
  };

  const handleCreateQuiz = async (event) => {
    event.preventDefault();
    const nextErrors = validateQuiz(form);
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        ...form,
        questions: form.questions.map((question) => ({
          ...question,
          points: Number(question.points),
          correctOptionIndex: Number(question.correctOptionIndex),
        })),
      };

      await client.post("/quizzes", payload);
      toast.success("Quiz created");
      setForm({
        courseId: form.courseId,
        title: "",
        description: "",
        isPublished: true,
        questions: [{ ...emptyQuestion, options: ["", ""] }],
      });
      setSelectedCourseId(payload.courseId);
      await loadQuizzes(payload.courseId);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not create quiz");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmitQuiz = async (event) => {
    event.preventDefault();
    if (!activeQuizId) return;

    const nextErrors = validateQuizSubmission(selectedQuiz, answers);
    setSubmissionErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        answers: Object.entries(answers).map(([questionId, selectedOptionIndex]) => ({
          questionId,
          selectedOptionIndex: Number(selectedOptionIndex),
        })),
      };

      await client.post(`/quizzes/${activeQuizId}/submit`, payload);
      toast.success("Quiz submitted");
      await loadBaseData();
      await loadQuizzes(selectedCourseId);
    } catch (error) {
      if (error.response?.status === 409) {
        toast.info("Quiz already submitted");
        await loadBaseData();
        await loadQuizzes(selectedCourseId);
        return;
      }

      toast.error(error.response?.data?.message || "Could not submit quiz");
    } finally {
      setIsSaving(false);
    }
  };

  const loadQuizAttempts = async (quizId) => {
    try {
      const response = await client.get(`/quizzes/${quizId}/attempts`);
      setAttemptsByQuiz((prev) => ({ ...prev, [quizId]: response.data.data }));
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load attempts");
    }
  };

  if (loading) {
    return (
      <section className="panel reveal-up">
        <LoadingState label="Loading quiz workspace..." />
      </section>
    );
  }

  return (
    <div className="page-stack">
      <section className="dashboard-hero reveal-up">
        <div className="dashboard-copy stack-lg">
          <span className="eyebrow">Quiz center</span>
          <div>
            <h1>{isStudent ? "Attempt quizzes inside a clearer learner workspace." : "Create quizzes inside a richer instructor assessment studio."}</h1>
            <p>{isStudent ? "Choose an enrolled course, open a quiz, and submit attempts with a more polished assessment flow." : "Design question sets, review attempts, and present assessment readiness with the same academy-style treatment."}</p>
          </div>

          <div className="hero-metrics compact-metrics">
            <div className="metric-card">
              <strong>{courses.length}</strong>
              <span>Available courses</span>
            </div>
            <div className="metric-card">
              <strong>{quizzes.length}</strong>
              <span>Visible quizzes</span>
            </div>
            <div className="metric-card">
              <strong>{isStudent ? attempts.length : Object.keys(attemptsByQuiz).length}</strong>
              <span>{isStudent ? "My attempts" : "Reviewed sets"}</span>
            </div>
          </div>

          <div className="feature-grid compact-grid reveal-up delay-1">
            {quizHighlights.map((item) => (
              <article key={item.title} className="feature-card">
                <AcademyIcon name={item.icon} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="dashboard-media-card reveal-up delay-2">
          <img src={academyImages.quiz} alt="Professional reviewing quiz results and assessment data" />
          <div className="dashboard-floating-card">
            <span className="eyebrow">Assessment view</span>
            <h3>Make quizzes feel like part of the academy, not a plain tool page.</h3>
            <p>The quiz route now aligns visually with the public and role-based dashboards.</p>
          </div>
        </div>
      </section>

      <section className="panel stack-lg reveal-up delay-1">
        <div className="panel-head panel-head-spacious">
        <div>
          <span className="eyebrow">Workspace</span>
          <h2>Quizzes</h2>
          <p>{isStudent ? "Attempt quizzes from your enrolled courses." : "Create quizzes and review student attempts."}</p>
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
          <h2>Create Quiz</h2>
          <form className="form-grid" onSubmit={handleCreateQuiz}>
            <label>
              Course
              <select
                name="courseId"
                value={form.courseId}
                onChange={(event) => {
                  const nextValues = { ...form, courseId: event.target.value };
                  setForm(nextValues);
                  setFormErrors(validateQuiz(nextValues));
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
                setFormErrors(validateQuiz(nextValues));
              }} required />
              <FieldError message={formErrors.title} />
            </label>
            <label>
              Description
              <textarea value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} />
            </label>
            {form.questions.map((question, questionIndex) => (
              <div key={questionIndex} className="nested-card stack-sm">
                <label>
                  Question Prompt
                  <input
                    value={question.prompt}
                    onChange={(event) => {
                      updateQuestion(questionIndex, "prompt", event.target.value);
                      const nextValues = {
                        ...form,
                        questions: form.questions.map((currentQuestion, currentIndex) =>
                          currentIndex === questionIndex ? { ...currentQuestion, prompt: event.target.value } : currentQuestion,
                        ),
                      };
                      setFormErrors(validateQuiz(nextValues));
                    }}
                    required
                  />
                  <FieldError message={formErrors[`question-${questionIndex}-prompt`]} />
                </label>
                <div className="split-grid">
                  {question.options.map((option, optionIndex) => (
                    <label key={optionIndex}>
                      Option {optionIndex + 1}
                      <input
                        value={option}
                        onChange={(event) => {
                          updateOption(questionIndex, optionIndex, event.target.value);
                          const nextValues = {
                            ...form,
                            questions: form.questions.map((currentQuestion, currentIndex) =>
                              currentIndex === questionIndex
                                ? {
                                    ...currentQuestion,
                                    options: currentQuestion.options.map((currentOption, currentOptionIndex) =>
                                      currentOptionIndex === optionIndex ? event.target.value : currentOption,
                                    ),
                                  }
                                : currentQuestion,
                            ),
                          };
                          setFormErrors(validateQuiz(nextValues));
                        }}
                        required
                      />
                    </label>
                  ))}
                </div>
                <FieldError message={formErrors[`question-${questionIndex}-options`]} />
                <div className="quick-links">
                  <button className="ghost" type="button" onClick={() => addOption(questionIndex)}>
                    Add Option
                  </button>
                </div>
                <div className="split-grid">
                  <label>
                    Correct Option Index
                    <input
                      type="number"
                      min={0}
                      value={question.correctOptionIndex}
                      onChange={(event) => {
                        updateQuestion(questionIndex, "correctOptionIndex", event.target.value);
                        const nextValues = {
                          ...form,
                          questions: form.questions.map((currentQuestion, currentIndex) =>
                            currentIndex === questionIndex
                              ? { ...currentQuestion, correctOptionIndex: event.target.value }
                              : currentQuestion,
                          ),
                        };
                        setFormErrors(validateQuiz(nextValues));
                      }}
                    />
                    <FieldError message={formErrors[`question-${questionIndex}-correctOptionIndex`]} />
                  </label>
                  <label>
                    Points
                    <input
                      type="number"
                      min={1}
                      value={question.points}
                      onChange={(event) => {
                        updateQuestion(questionIndex, "points", event.target.value);
                        const nextValues = {
                          ...form,
                          questions: form.questions.map((currentQuestion, currentIndex) =>
                            currentIndex === questionIndex ? { ...currentQuestion, points: event.target.value } : currentQuestion,
                          ),
                        };
                        setFormErrors(validateQuiz(nextValues));
                      }}
                    />
                    <FieldError message={formErrors[`question-${questionIndex}-points`]} />
                  </label>
                </div>
              </div>
            ))}
            <div className="quick-links">
              <button className="ghost" type="button" onClick={addQuestion}>
                Add Question
              </button>
              <button className="solid" type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Create Quiz"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="course-grid academy-grid reveal-up delay-2">
        {quizzes.map((quiz) => (
          <article key={quiz._id} className={`course-card academy-card ${activeQuizId === quiz._id ? "selected-card" : ""}`}>
            <span className="course-tag">Quiz</span>
            <h3>{quiz.title}</h3>
            <p>{quiz.description || "No description"}</p>
            <small>{quiz.questions.length} questions</small>
            <div className="quick-links">
              <button className="ghost" type="button" onClick={() => handleOpenQuiz(quiz._id)}>
                Open
              </button>
              {!isStudent && (
                <button className="ghost" type="button" onClick={() => loadQuizAttempts(quiz._id)}>
                  View Attempts
                </button>
              )}
            </div>
            {!isStudent && attemptsByQuiz[quiz._id] && (
              <div className="scroll-list">
                {attemptsByQuiz[quiz._id].map((attempt) => (
                  <div key={attempt._id} className="list-row compact">
                    <span>{attempt.student?.name}</span>
                    <strong>{attempt.score}/{attempt.maxScore}</strong>
                  </div>
                ))}
                {!attemptsByQuiz[quiz._id].length && (
                  <EmptyState
                    icon="chart"
                    title="No attempts yet"
                    description="Student attempts for this quiz will appear here after the first submission."
                  />
                )}
              </div>
            )}
          </article>
        ))}
        {!quizzes.length && (
          <EmptyState
            icon="play"
            title="No quizzes available"
            description="Select another course or create a new quiz to populate this assessment workspace."
          />
        )}
      </section>

      {isStudent && selectedQuiz && (
        <section ref={quizDetailRef} className="course-card academy-card stack-md reveal-up delay-3">
          <h2>{selectedQuiz.title}</h2>
          {submittedQuizIds.has(selectedQuiz._id) ? (
            <div className="nested-card stack-sm">
              <strong>Quizze Already Submitted</strong>
              <span>Your attempt for this quiz has already been recorded.</span>
              {selectedAttemptId && (
                <div className="quick-links">
                  <Link className="ghost" to={`/quizzes/attempts/${selectedAttemptId}`}>
                    View Result
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form className="form-grid" onSubmit={handleSubmitQuiz}>
              {selectedQuiz.questions.map((question) => (
                <div key={question._id} className="nested-card stack-sm">
                  <strong>{question.prompt}</strong>
                  <div className="option-list">
                    {question.options.map((option, optionIndex) => (
                      <label key={optionIndex} className="option-item">
                        <input
                          type="radio"
                          name={question._id}
                          value={optionIndex}
                          checked={String(answers[question._id]) === String(optionIndex)}
                          onChange={(event) => setAnswers((prev) => ({ ...prev, [question._id]: event.target.value }))}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                  <FieldError message={submissionErrors[question._id]} />
                </div>
              ))}
              <button className="solid" type="submit" disabled={isSaving}>
                {isSaving ? "Submitting..." : "Submit Quiz"}
              </button>
            </form>
          )}
        </section>
      )}

      {isStudent && (
        <section className="course-card academy-card stack-sm reveal-up delay-3">
          <h2>Your Attempts</h2>
          <div className="scroll-list">
            {attempts.map((attempt) => (
              <div key={attempt._id} className="list-row quiz-attempt-row">
                <span>{attempt.quiz?.title}</span>
                <span>{attempt.course?.title}</span>
                <strong>{attempt.score}/{attempt.maxScore}</strong>
                <Link className="ghost" to={`/quizzes/attempts/${attempt._id}`}>
                  View Result
                </Link>
              </div>
            ))}
            {!attempts.length && (
              <EmptyState
                icon="award"
                title="No quiz attempts yet"
                description="Your completed quiz attempts will appear here once you submit your first assessment."
              />
            )}
          </div>
        </section>
      )}
      </section>
    </div>
  );
};

export default QuizzesPage;
