import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import FieldError from "../components/FieldError";
import AcademyIcon from "../components/AcademyIcon";
import { useAuth } from "../context/AuthContext";
import { academyImages, academyStats } from "../siteContent";
import { validateLogin } from "../utils/validation";

const loginHighlights = [
  { icon: "compass", title: "Role-based journeys", text: "Switch between student, instructor, and admin experiences for demos." },
  { icon: "play", title: "Guided learning flow", text: "Access lessons, quizzes, assignments, and progress tracking in one place." },
  { icon: "shield", title: "Secure access", text: "JWT auth, protected routes, and controlled admin visibility are already built in." },
];

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const nextValues = { ...formData, [event.target.name]: event.target.value };
    setFormData(nextValues);
    setErrors(validateLogin(nextValues));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateLogin(formData);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await client.post("/auth/login", formData);
      login(response.data.data);
      toast.success("Login successful");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-layout">
      <article className="auth-visual-card">
        <div className="auth-media">
          <img src={academyImages.auth} alt="Students collaborating in a modern learning environment" />
        </div>
        <div className="auth-visual-content stack-lg">
          <span className="eyebrow">Welcome back</span>
          <div>
            <h1>Continue your academy-style learning journey.</h1>
            <p>
              Sign in to access your personalized LMS dashboard and manage your learning experience with ease.
            </p>
          </div>
        </div>
      </article>

      <article className="auth-card auth-form-card">
        <span className="eyebrow">Account access</span>
        <h2>Login</h2>
        <p>Use your account to continue into the platform.</p>

        <form onSubmit={handleSubmit} className="form-grid">
          <label>
            Email
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
            <FieldError message={errors.email} />
          </label>

          <label>
            Password
            <input type="password" name="password" value={formData.password} onChange={handleChange} required />
            <FieldError message={errors.password} />
          </label>

          <button type="submit" disabled={isSubmitting} className="solid">
            {isSubmitting ? "Signing in..." : "Login"}
          </button>
        </form>

        <small>
          No account? <Link to="/register">Create one</Link>
        </small>
      </article>
    </section>
  );
};

export default LoginPage;
