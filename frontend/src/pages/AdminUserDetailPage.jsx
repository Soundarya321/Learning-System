import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";

const AdminUserDetailPage = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      setLoading(true);
      try {
        const response = await client.get(`/admin/users/${id}`);
        setUser(response.data.data);
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not load user");
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [id]);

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
        <EmptyState icon="users" title="User not found" description="The user record could not be loaded." />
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
            <h1>{user.name}</h1>
            <p>{user.email}</p>
          </div>
          <div className="hero-actions">
            <Link className="ghost soft-ghost" to="/admin/users">
              Back to users
            </Link>
            <Link className="solid" to={`/admin/users/${user._id}/edit`}>
              Edit
            </Link>
          </div>
        </div>

        <div className="feature-grid compact-grid">
          <article className="feature-card">
            <span className="feature-icon">Role</span>
            <h3>{user.role}</h3>
            <p>Current platform role</p>
          </article>
          <article className="feature-card">
            <span className="feature-icon">Joined</span>
            <h3>{new Date(user.createdAt).toLocaleDateString()}</h3>
            <p>Account creation date</p>
          </article>
          <article className="feature-card">
            <span className="feature-icon">Updated</span>
            <h3>{new Date(user.updatedAt).toLocaleDateString()}</h3>
            <p>Last updated</p>
          </article>
        </div>
      </section>
    </div>
  );
};

export default AdminUserDetailPage;
