import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import AcademyIcon from "./AcademyIcon";
import { formatPrice } from "../utils/formatPrice";

const starterMessages = [
  {
    id: 1,
    role: "assistant",
    text: "I can answer questions about courses, prices, enrollment, quizzes, assignments, and role-based access.",
  },
];

const quickPrompts = [
  "What courses are available?",
  "How much does a course cost?",
  "How do I enroll?",
  "Do you have quizzes and assignments?",
];

const normalizeText = (value) => value.toLowerCase().replace(/[^a-z0-9\s]/g, " ");

const buildLocalReply = (question, courses) => {
  const normalized = normalizeText(question);
  const matchedCourse = courses.find((course) => {
    const normalizedTitle = normalizeText(course.title || "");
    const normalizedCategory = normalizeText(course.category || "");

    if (normalizedTitle && normalized.includes(normalizedTitle)) {
      return true;
    }

    if (normalizedCategory && normalized.includes(normalizedCategory)) {
      return true;
    }

    return normalizedTitle
      .split(/\s+/)
      .filter((word) => word.length > 3)
      .some((word) => normalized.includes(word));
  });

  const catalogSummary = courses.length
    ? courses
        .slice(0, 3)
        .map((course) => `${course.title} (${formatPrice(course.price)})`)
        .join(", ")
    : "I can still help with enrollment, quizzes, assignments, and account questions while the catalog loads.";

  if (/(^|\s)(hi|hello|hey|help)(\s|$)/.test(normalized)) {
    return {
      reply: "Ask me about courses, prices, enrollment, quizzes, assignments, instructors, or admin access.",
      suggestions: ["What courses are available?", "How much does a course cost?", "Do you have quizzes and assignments?"],
    };
  }

  if (/(price|cost|fee|tuition|how much)/.test(normalized)) {
    if (matchedCourse) {
      return {
        reply: `${matchedCourse.title} costs ${formatPrice(matchedCourse.price)}. It belongs to the ${matchedCourse.category || "General"} category and includes ${matchedCourse.lessons?.length || 0} lesson(s).`,
        suggestions: ["Show me the course details", "What other courses are available?", "How do I enroll?"],
      };
    }

    if (courses.length) {
      const prices = courses.map((course) => Number(course.price || 0));
      return {
        reply: `The current catalog ranges from ${formatPrice(Math.min(...prices))} to ${formatPrice(Math.max(...prices))}. The available courses are ${catalogSummary}.`,
        suggestions: ["Which course is free?", "What courses are available?", "Tell me about lessons"],
      };
    }

    return {
      reply: "I could not load the catalog right now, but the platform supports both free and paid programs. Try again in a moment.",
      suggestions: ["How do I enroll?", "Do you have quizzes and assignments?"],
    };
  }

  if (/(course|program|catalog|available|list)/.test(normalized)) {
    return courses.length
      ? {
          reply: `Here are a few current programs: ${catalogSummary}. Visit the Courses page to browse the full catalog.`,
          suggestions: ["How much does a course cost?", "Which course is free?", "What lessons are included?"],
        }
      : {
          reply: "I can help with the course catalog once it finishes loading. You can still ask about enrollment, quizzes, and assignments.",
          suggestions: ["How do I enroll?", "Do you have quizzes and assignments?"],
        };
  }

  if (/(lesson|lessons|content|duration)/.test(normalized)) {
    if (matchedCourse) {
      return {
        reply: `${matchedCourse.title} has ${matchedCourse.lessons?.length || 0} lesson(s) and ${matchedCourse.enrollmentCount || 0} enrollment(s). ${matchedCourse.lessons?.length ? `The first lesson is ${matchedCourse.lessons[0].title}.` : "No lesson content has been added yet."}`,
        suggestions: ["Tell me about enrollment", "How much does this course cost?", "What is the course category?"],
      };
    }

    return {
      reply: courses.length
        ? `Across the catalog there are ${courses.reduce((sum, course) => sum + (course.lessons?.length || 0), 0)} total lesson(s) in ${courses.length} published course(s).`
        : "There are no published courses yet, so I cannot summarize lessons.",
      suggestions: ["What courses are available?", "How much does a course cost?"],
    };
  }

  if (/(enroll|register|join|signup|sign up)/.test(normalized)) {
    return {
      reply: "Open a course page and choose Enroll in this course. If you are not signed in yet, create a student account or log in first.",
      suggestions: ["Do you have quizzes and assignments?", "What courses are available?"],
    };
  }

  if (/(quiz|assignment|assessment|submit)/.test(normalized)) {
    return {
      reply: "Enrolled users can work through quizzes and assignments from the protected LMS areas. Instructors and admins also have role-based tools for reviewing activity and submissions.",
      suggestions: ["How do I enroll?", "Who can create courses?", "What courses are available?"],
    };
  }

  if (/(instructor|teacher|admin|portal|dashboard|role)/.test(normalized)) {
    return {
      reply: "Instructors can create courses, lessons, quizzes, and assignments. Admins can review analytics and activity logs. Students use dashboards for progress, quizzes, and submissions.",
      suggestions: ["What courses are available?", "How much does a course cost?", "How do I enroll?"],
    };
  }

  return {
    reply: courses.length
      ? `I can help with ${courses.length} published course(s), pricing, enrollment, quizzes, assignments, and role-based access. Ask me for a course name or say "show courses".`
      : "I can help with enrollment, quizzes, assignments, and role-based access once courses are added.",
    suggestions: courses.length
      ? ["What courses are available?", "How much does a course cost?", "Do you have quizzes and assignments?"]
      : ["How do I enroll?", "Who can create courses?"],
  };
};

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(starterMessages);
  const [input, setInput] = useState("");
  const [courses, setCourses] = useState([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(false);
  const [suggestions, setSuggestions] = useState(quickPrompts);
  const messagesEndRef = useRef(null);
  const messageIdRef = useRef(2);

  useEffect(() => {
    let active = true;

    const loadCatalog = async () => {
      setIsLoadingCatalog(true);
      try {
        const response = await client.get("/courses", { params: { limit: 50 } });
        if (active) {
          setCourses(response.data.data.items || []);
        }
      } catch {
        if (active) {
          setCourses([]);
        }
      } finally {
        if (active) {
          setIsLoadingCatalog(false);
        }
      }
    };

    loadCatalog();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isOpen]);

  const appendAssistantMessage = (reply, nextSuggestions = []) => {
    const assistantMessage = {
      id: messageIdRef.current++,
      role: "assistant",
      text: reply,
    };

    setMessages((current) => [...current, assistantMessage]);
    setSuggestions(nextSuggestions.length ? nextSuggestions : quickPrompts);
  };

  const sendMessage = async (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return;
    }

    const userMessage = { id: messageIdRef.current++, role: "user", text: trimmed };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsOpen(true);

    try {
      const response = await client.post("/chat", { message: trimmed });
      appendAssistantMessage(response.data.data.reply, response.data.data.suggestions);
    } catch {
      const fallback = buildLocalReply(trimmed, courses);
      appendAssistantMessage(fallback.reply, fallback.suggestions);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="chatbot-shell">
      {isOpen && (
        <section className="chatbot-panel panel" aria-label="Course assistant">
          <header className="chatbot-header">
            <div className="chatbot-title">
              <AcademyIcon name="spark" />
              <div>
                <strong>Course Assistant</strong>
                <p>{isLoadingCatalog ? "Loading course catalog..." : "Ask about courses and pricing."}</p>
              </div>
            </div>
            <button type="button" className="ghost chatbot-close" onClick={() => setIsOpen(false)} aria-label="Close chatbot">
              Close
            </button>
          </header>

          <div className="chatbot-prompts" aria-label="Quick questions">
            {suggestions.map((prompt) => (
              <button key={prompt} type="button" className="chatbot-chip" onClick={() => sendMessage(prompt)}>
                {prompt}
              </button>
            ))}
          </div>

          <div className="chatbot-messages" role="log" aria-live="polite" aria-relevant="additions text">
            {messages.map((message) => (
              <article key={message.id} className={`chatbot-message ${message.role}`}>
                {message.text}
              </article>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form className="chatbot-form" onSubmit={handleSubmit}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about a course, price, or enrollment"
              aria-label="Ask the course assistant"
            />
            <button type="submit" className="solid chatbot-send">
              Send
            </button>
          </form>

          <div className="chatbot-footer-links">
            <Link to="/courses" onClick={() => setIsOpen(false)}>
              Browse courses
            </Link>
            <Link to="/register" onClick={() => setIsOpen(false)}>
              Create account
            </Link>
          </div>
        </section>
      )}

      <button
        type="button"
        className="chatbot-launcher solid"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Hide course assistant" : "Open course assistant"}
      >
        <AcademyIcon name="spark" />
        <span>{isOpen ? "Close assistant" : "Ask about courses"}</span>
      </button>
    </div>
  );
};

export default ChatbotWidget;