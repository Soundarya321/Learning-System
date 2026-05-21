import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";

const formatSubmittedAt = (submittedAt) => {
  if (!submittedAt) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(submittedAt));
};

const QuizReviewPage = () => {
  const { attemptId } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const loadAttempt = async () => {
      setLoading(true);
      setNotFound(false);

      try {
        const response = await client.get(`/quizzes/attempts/${attemptId}`);
        setAttempt(response.data.data);
      } catch (error) {
        if (error.response?.status === 404) {
          setNotFound(true);
        } else {
          toast.error(error.response?.data?.message || "Could not load quiz review");
        }
      } finally {
        setLoading(false);
      }
    };

    if (attemptId) {
      loadAttempt();
    }
  }, [attemptId]);

  const answerMap = useMemo(
    () => new Map((attempt?.answers || []).map((answer) => [String(answer.questionId), Number(answer.selectedOptionIndex)])),
    [attempt]
  );

  const reviewItems = useMemo(() => {
    const questions = attempt?.quiz?.questions || [];

    return questions.map((question) => {
      const selectedOptionIndex = answerMap.get(String(question._id));
      const selectedAnswer =
        selectedOptionIndex !== undefined && question.options?.[selectedOptionIndex] !== undefined
          ? question.options[selectedOptionIndex]
          : "No answer selected";
      const correctAnswer = question.options?.[question.correctOptionIndex] || "Correct answer unavailable";
      const isCorrect = selectedOptionIndex !== undefined && Number(selectedOptionIndex) === Number(question.correctOptionIndex);

      return {
        question,
        selectedAnswer,
        correctAnswer,
        isCorrect,
      };
    });
  }, [answerMap, attempt]);

  const correctCount = reviewItems.filter((item) => item.isCorrect).length;
  const totalQuestions = reviewItems.length;
  const score = attempt?.score || 0;
  const maxScore = attempt?.maxScore || 0;
  const percentage = maxScore ? Math.round((score / maxScore) * 100) : 0;

  if (loading) {
    return (
      <section className="panel reveal-up">
        <LoadingState label="Loading quiz review..." />
      </section>
    );
  }

  if (notFound || !attempt) {
    return (
      <section className="panel reveal-up stack-md">
        <EmptyState
          icon="award"
          title="Quiz review not found"
          description="The submitted quiz attempt could not be loaded or you do not have access to it."
        />
        <Link className="ghost soft-ghost" to="/quizzes">
          Back to quizzes
        </Link>
      </section>
    );
  }

  return (
    <div className="page-stack">
      <section className="dashboard-hero reveal-up">
        <div className="dashboard-copy stack-lg">
          <span className="eyebrow">Quiz review</span>
          <div>
            <h1>{attempt.quiz?.title || "Quiz review"}</h1>
            <p>
              {attempt.course?.title || attempt.quiz?.course?.title || "Course"} · Submitted on {formatSubmittedAt(attempt.submittedAt)}
            </p>
          </div>

          <div className="hero-metrics compact-metrics quiz-review-metrics">
            <div className="metric-card">
              <strong>
                {score}/{maxScore}
              </strong>
              <span>Score</span>
            </div>
            <div className="metric-card">
              <strong>{percentage}%</strong>
              <span>Percentage</span>
            </div>
            <div className="metric-card">
              <strong>{correctCount}/{totalQuestions}</strong>
              <span>Correct answers</span>
            </div>
          </div>

          <div className="hero-actions">
            <Link className="solid" to="/quizzes">
              Back to quizzes
            </Link>
            <Link className="ghost soft-ghost" to="/dashboard">
              Back to dashboard
            </Link>
          </div>
        </div>

        <div className="dashboard-media-card">
          <div className="dashboard-floating-card">
            <span className="eyebrow">Review summary</span>
            <h3>See what was correct, what missed, and why.</h3>
            <p>Each question is shown with your selected answer and the right answer when a response was wrong.</p>
          </div>
        </div>
      </section>

      <section className="panel stack-lg reveal-up delay-1">
        <div className="section-head">
          <div>
            <span className="eyebrow">Question review</span>
            <h2>Result breakdown</h2>
          </div>
        </div>

        <div className="review-list">
          {reviewItems.map(({ question, selectedAnswer, correctAnswer, isCorrect }, index) => (
            <article key={question._id} className="nested-card review-question-card stack-sm">
              <div className="review-question-head">
                <h3>Question {index + 1}</h3>
                <span className={`review-status ${isCorrect ? "is-correct" : "is-wrong"}`}>
                  {isCorrect ? "Correct" : "Wrong"}
                </span>
              </div>
              <p>{question.prompt}</p>
              <div className="review-answer-grid">
                <div>
                  <span className="review-label">Your answer</span>
                  <strong>{selectedAnswer}</strong>
                </div>
                {!isCorrect && (
                  <div>
                    <span className="review-label">Correct answer</span>
                    <strong>{correctAnswer}</strong>
                  </div>
                )}
              </div>
            </article>
          ))}

          {!reviewItems.length && (
            <EmptyState
              icon="chart"
              title="No review data available"
              description="This attempt does not include any questions to review."
            />
          )}
        </div>
      </section>
    </div>
  );
};

export default QuizReviewPage;
