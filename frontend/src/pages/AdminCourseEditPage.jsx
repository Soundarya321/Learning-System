import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import FieldError from "../components/FieldError";
import LoadingState from "../components/LoadingState";
import { validateCourse } from "../utils/validation";

const emptyCourse = {
  title: "",
  description: "",
  category: "",
  price: 0,
  thumbnailUrl: "",
};

const AdminCourseEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [course, setCourse] = useState(null);
  const [form, setForm] = useState(emptyCourse);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const loadCourse = async () => {
      setLoading(true);
      try {
        const response = await client.get(`/courses/${id}`);
        const nextCourse = response.data.data;
        setCourse(nextCourse);
        setForm({
          title: nextCourse.title || "",
          description: nextCourse.description || "",
          category: nextCourse.category || "",
          price: nextCourse.price ?? 0,
          thumbnailUrl: nextCourse.thumbnailUrl || "",
        });
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not load course");
      } finally {
        setLoading(false);
      }
    };

    loadCourse();
  }, [id]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    const nextForm = {
      ...form,
      [name]: type === "checkbox" ? checked : value,
    };

    setForm(nextForm);
    setErrors(validateCourse(nextForm));
  };

  const handleAssetUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const payload = new FormData();
    payload.append("file", file);

    setUploading(true);
    try {
      const response = await client.post("/uploads/single", payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setForm((prev) => {
        const nextForm = { ...prev, thumbnailUrl: response.data.data.url };
        setErrors(validateCourse(nextForm));
        return nextForm;
      });
      toast.success("Asset uploaded");
    } catch (error) {
      toast.error(error.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateCourse(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const response = await client.patch(`/courses/${id}`, {
        ...form,
        price: Number(form.price),
      });

      toast.success("Course updated");
      navigate(`/admin/courses/${response.data.data._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update course");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="panel reveal-up">
        <LoadingState label="Loading course..." />
      </section>
    );
  }

  if (!course) {
    return (
      <section className="panel reveal-up stack-md">
        <h1>Course not found</h1>
        <Link className="ghost soft-ghost" to="/admin/courses">
          Back to courses
        </Link>
      </section>
    );
  }

  return (
    <div className="page-stack">
      <section className="panel stack-lg reveal-up">
        <div className="panel-head panel-head-spacious">
          <div>
            <span className="eyebrow">Admin courses</span>
            <h1>Edit course</h1>
            <p>Update the selected course details and course asset.</p>
          </div>
          <div className="hero-actions">
            <Link className="ghost soft-ghost" to={`/admin/courses/${course._id}`}>
              View
            </Link>
            <Link className="ghost soft-ghost" to="/admin/courses">
              Back to courses
            </Link>
          </div>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Title
            <input name="title" value={form.title} onChange={handleChange} />
            <FieldError message={errors.title} />
          </label>

          <label>
            Description
            <textarea name="description" value={form.description} onChange={handleChange} />
            <FieldError message={errors.description} />
          </label>

          <label>
            Category
            <input name="category" value={form.category} onChange={handleChange} />
            <FieldError message={errors.category} />
          </label>

          <label>
            Price
            <input name="price" type="number" min={0} value={form.price} onChange={handleChange} />
            <FieldError message={errors.price} />
          </label>

          <label>
            Course Asset Upload
            <input
              type="file"
              accept=".pdf,image/*,video/mp4,video/webm"
              onChange={handleAssetUpload}
              disabled={uploading}
            />
          </label>

          <label>
            Thumbnail URL
            <input name="thumbnailUrl" value={form.thumbnailUrl} onChange={handleChange} placeholder="https://..." />
            <FieldError message={errors.thumbnailUrl} />
          </label>

          {form.thumbnailUrl && (
            <p>
              Uploaded asset ready: <a href={form.thumbnailUrl} target="_blank" rel="noreferrer">open asset</a>
            </p>
          )}

          <div className="quick-links admin-course-actions">
            <button className="solid" type="submit" disabled={saving || uploading}>
              {saving ? "Saving..." : uploading ? "Uploading..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default AdminCourseEditPage;