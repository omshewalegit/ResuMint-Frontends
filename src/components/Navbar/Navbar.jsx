import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Home, Menu, X, LogOut, User, LayoutDashboard } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const isBuilder = location.pathname === "/builder";
  const isDashboard = location.pathname === "/dashboard";
  const isInnerPage = isBuilder || isDashboard;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  return (
    <nav className={`nav ${scrolled ? "nav-scrolled" : ""}`}>
      <div className="nav-inner">
        <Link to="/" className="nav-brand">
          <div className="nav-logo-mark">R</div>
          <span>
            Resu<span className="nav-brand-accent">Mint</span>
          </span>
        </Link>

        <div className="nav-right">
          {!isInnerPage && (
            <>
              <a href="#how" className="nav-link">
                How it works
              </a>
              <a href="#features" className="nav-link">
                Features
              </a>
            </>
          )}

          {!isInnerPage && (
            <button
              className="nav-burger"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          )}

          {isAuthenticated ? (
            /* ── Logged-in state ── */
            <div className="nav-user-group">
              {!isDashboard && (
                <Link to="/dashboard" className="nav-dash-link" title="Dashboard">
                  <LayoutDashboard size={15} />
                  <span className="nav-dash-link-text">Dashboard</span>
                </Link>
              )}
              <div className="nav-user-pill">
                <div className="nav-user-avatar">
                  {user?.fullName?.charAt(0)?.toUpperCase() || <User size={13} />}
                </div>
                <span className="nav-user-name">{user?.fullName?.split(" ")[0]}</span>
              </div>
              <button
                className="nav-logout-btn"
                onClick={handleLogout}
                title="Logout"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            /* ── Logged-out state ── */
            <div className="nav-auth-group">
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                <span>Get started</span>
                <span className="btn-icon">
                  <ArrowRight size={13} strokeWidth={2.5} />
                </span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {!isInnerPage && menuOpen && (
        <div className="nav-mobile-menu">
          <a
            href="#how"
            className="nav-mobile-link"
            onClick={() => setMenuOpen(false)}
          >
            How it works
          </a>
          <a
            href="#features"
            className="nav-mobile-link"
            onClick={() => setMenuOpen(false)}
          >
            Features
          </a>
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="nav-mobile-link"
                onClick={() => setMenuOpen(false)}
              >
                <LayoutDashboard size={14} />
                Dashboard
              </Link>
              <button
                className="nav-mobile-link nav-mobile-logout"
                onClick={handleLogout}
              >
                <LogOut size={14} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="nav-mobile-link"
                onClick={() => setMenuOpen(false)}
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="nav-mobile-link nav-mobile-cta"
                onClick={() => setMenuOpen(false)}
              >
                Create account
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
