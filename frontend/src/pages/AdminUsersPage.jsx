import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import client from "../api/client";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";

const AdminUsersPage = () => {
  const [searchParams] = useSearchParams();
  const roleFilter = searchParams.get("role") || "all";
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingUserId, setDeletingUserId] = useState(null);

  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      try {
        const response = await client.get("/admin/users");
        setUsers(response.data.data);
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not load users");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const filteredUsers = useMemo(
    () => users.filter((user) => roleFilter === "all" || user.role === roleFilter),
    [roleFilter, users]
  );

  const handleDeleteUser = async (user) => {
    const confirmed = window.confirm(`Delete ${user.name}? This action cannot be undone.`);
    if (!confirmed) {
      return;
    }

    setDeletingUserId(user._id);
    try {
      await client.delete(`/admin/users/${user._id}`);
      setUsers((currentUsers) => currentUsers.filter((item) => item._id !== user._id));
      toast.success("User deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete user");
    } finally {
      setDeletingUserId(null);
    }
  };

  return (
    <div className="page-stack">
      <section className="panel stack-lg reveal-up">
        <div className="panel-head panel-head-spacious">
          <div>
            <h1>{roleFilter === "all" ? "All users" : `${roleFilter}`}</h1>
          </div>
          <div className="hero-actions">
            <Link className="ghost soft-ghost" to="/admin">
              Back
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading users..." />
        ) : (
          <div className="scroll-list">
            {filteredUsers.map((user) => (
              <div key={user._id} className="list-row admin-user-row">
                <div>
                  <strong>{user.name}</strong>
                  <p>{user.email}</p>
                </div>
                <span>{user.role}</span>
                <span>{new Date(user.createdAt).toLocaleDateString()}</span>
                <div className="quick-links admin-user-actions">
                  <Link className="ghost" to={`/admin/users/${user._id}`}>
                    View
                  </Link>
                  <Link className="ghost" to={`/admin/users/${user._id}/edit`}>
                    Update
                  </Link>
                  <button
                    type="button"
                    className="ghost admin-user-delete"
                    onClick={() => handleDeleteUser(user)}
                    disabled={deletingUserId === user._id}
                  >
                    {deletingUserId === user._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
            {!filteredUsers.length && (
              <EmptyState
                icon="users"
                title="No users match this role"
                description="Try switching to another role from the admin dashboard or open the full users list."
              />
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminUsersPage;
