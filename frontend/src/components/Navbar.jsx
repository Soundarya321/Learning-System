import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import AcademyIcon from "./AcademyIcon";
import { useAuth } from "../context/AuthContext";

const roleNavItems = {
  student: [
    { to: "/quizzes", label: "Quizzes" },
    { to: "/assignments", label: "Assignments" },
    { to: "/profile", label: "Profile" },
  ],
  instructor: [
    { to: "/instructor", label: "Instructor" },
    { to: "/quizzes", label: "Quizzes" },
    { to: "/assignments", label: "Assignments" },
  ],
  admin: [
    { to: "/admin", label: "Admin" },
    { to: "/admin/logs", label: "Logs" },
    { to: "/admin/users", label: "Users" },
  ],
};

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMenuOpen(false);
  };

  return (
    <header className={`navbar ${menuOpen ? "menu-open" : ""}`}>
      <Link className="brand" to="/">
        <span className="brand-mark">LF</span>
        <span>
          <strong>LMS Academy</strong>
          <small>Career-focused learning academy</small>
        </span>
      </Link>

      <button
        type="button"
        className="mobile-menu-toggle"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-label="Toggle navigation menu"
      >
        <span />
        <span />
        <span />
      </button>

      <div className={`nav-shell ${menuOpen ? "open" : ""}`}>
        <nav className="nav-links">
          <NavLink to="/courses">Courses</NavLink>
          {isAuthenticated && <NavLink to="/dashboard">Dashboard</NavLink>}
          {isAuthenticated && <NavLink to="/quizzes">Quizzes</NavLink>}
          {isAuthenticated && <NavLink to="/assignments">Assignments</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin/logs">Logs</NavLink>}
        </nav>

        <div className="nav-mobile-highlight mobile-only">
          <AcademyIcon name="spark" />
          <div>
            <strong>Learning flows, analytics, and assessments</strong>
            <p>Navigate the full academy demo from one mobile-friendly menu.</p>
          </div>
        </div>

        <div className="actions">
          {isAuthenticated ? (
            <div className="profile-menu" ref={profileRef}>
              <button
                type="button"
                className="profile-button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
              >
                <AcademyIcon name="users" className="profile-icon" />
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <strong>{user?.name}</strong>
                    <span>{user?.role}</span>
                  </div>
                  <center>
                  {user?.role === "student" && <NavLink to="/profile"><b>View Profile</b></NavLink>}
                  {user?.role === "instructor" && <NavLink to="/instructor"><b>View Profile</b></NavLink>}
                  {user?.role === "admin" && <NavLink to="/admin"><b>View Profile</b></NavLink>}<br></br>
                  </center>
                  <button type="button" className="ghost profile-logout" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="ghost">
                Login
              </Link>
              <Link to="/register" className="solid nav-cta">
                Start Learning
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
