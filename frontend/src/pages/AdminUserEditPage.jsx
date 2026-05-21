import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import FieldError from "../components/FieldError";
import LoadingState from "../components/LoadingState";

const roleOptions = ["student", "instructor", "admin"];

const AdminUserEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", role: "student" });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const loadUser = async () => {
      setLoading(true);
      try {
        const response = await client.get(`/admin/users/${id}`);
        const nextUser = response.data.data;
        setUser(nextUser);
        setForm({ name: nextUser.name || "", email: nextUser.email || "", role: nextUser.role || "student" });
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not load user");
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Name is required.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Email is required.";
    }

    if (!roleOptions.includes(form.role)) {
      nextErrors.role = "Choose a valid role.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const response = await client.patch(`/admin/users/${id}`, form);
      toast.success("User updated");
      const nextRole = response.data.data.role || form.role;
      navigate(`/admin/users?role=${encodeURIComponent(nextRole)}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update user");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="panel reveal-up">
        <LoadingState label="Loading user..." />
      </section>
    );
  }

  if (!user) {
    return (
      <section className="panel reveal-up stack-md">
        <h1>User not found</h1>
        <Link className="ghost soft-ghost" to="/admin/users">
          Back to users
        </Link>
      </section>
    );
  }

  return (
    <div className="page-stack">
      <section className="panel stack-lg reveal-up">
        <div className="panel-head panel-head-spacious">
          <div>
            <span className="eyebrow">Admin users</span>
            <h1>Edit user</h1>
            <p>Update the selected account details.</p>
          </div>
          <div className="hero-actions">
            <Link className="ghost soft-ghost" to={`/admin/users/${user._id}`}>
              View
            </Link>
            <Link className="ghost soft-ghost" to="/admin/users">
              Back to users
            </Link>
          </div>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} />
            <FieldError message={errors.name} />
          </label>
          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={handleChange} />
            <FieldError message={errors.email} />
          </label>
          <label>
            Role
            <select name="role" value={form.role} onChange={handleChange}>
              {roleOptions.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
            <FieldError message={errors.role} />
          </label>

          <div className="quick-links">
            <button className="solid" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default AdminUserEditPage;
