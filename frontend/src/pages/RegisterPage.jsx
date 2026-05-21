import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import AcademyIcon from "../components/AcademyIcon";
import FieldError from "../components/FieldError";
import { useAuth } from "../context/AuthContext";
import { academyImages } from "../siteContent";
import { validateRegister } from "../utils/validation";

const roleHighlights = [
  {
    icon: "book",
    title: "Students",
    text: "Enroll in courses, track progress, attempt quizzes, and submit assignments.",
  },
  {
    icon: "users",
    title: "Instructors",
    text: "Create courses, manage lessons, publish quizzes, and review submissions.",
  },
  {
    icon: "chart",
    title: "Admins",
    text: "View platform metrics, audit activity logs, and oversee the whole system.",
  },
];

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const nextValues = { ...formData, [event.target.name]: event.target.value };
    setFormData(nextValues);
    setErrors(validateRegister(nextValues));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateRegister(formData);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await client.post("/auth/register", formData);
      login(response.data.data);
      toast.success("Registration successful");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-layout reverse-auth-layout">
      <article className="auth-card auth-form-card">
        <span className="eyebrow">New learner</span>
        <h2>Create account</h2>
        <p>Join as a student, instructor, or admin.</p>

        <form onSubmit={handleSubmit} className="form-grid">
          <label>
            Full Name
            <input type="text" name="name" value={formData.name} onChange={handleChange} required />
            <FieldError message={errors.name} />
          </label>

          <label>
            Email
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
            <FieldError message={errors.email} />
          </label>

          <label>
            Password
            <input type="password" name="password" value={formData.password} onChange={handleChange} minLength={6} required />
            <FieldError message={errors.password} />
          </label>

          <label>
            Role
            <select name="role" value={formData.role} onChange={handleChange}>
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
            </select>
          </label>

          <button type="submit" disabled={isSubmitting} className="solid">
            {isSubmitting ? "Creating..." : "Register"}
          </button>
        </form>

        <small>
          Already registered? <Link to="/login">Login</Link>
        </small>
      </article>

      <article className="auth-visual-card secondary-visual-card">
        <div className="auth-media">
          <img src={academyImages.register} alt="Students studying and collaborating with laptops" />
        </div>
        <div className="auth-visual-content stack-lg">
          <span className="eyebrow">Choose your path</span>
          <div>
            <h1>Start with the role that fits your workflow.</h1>
            <p>
              Registration now matches the academy-style shell, so onboarding feels aligned with the
              rest of the platform instead of looking like a separate utility screen.
            </p>
          </div>

          <div className="auth-highlight-list">
            {roleHighlights.map((item) => (
              <article key={item.title} className="auth-highlight-card">
                <AcademyIcon name={item.icon} />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
};

export default RegisterPage;
