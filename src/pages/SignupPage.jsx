import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  UserPlus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import "./LoginPage.css"; /* Shared auth styles */

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score: 1, label: "Weak", cls: "weak" };
  if (score <= 2) return { score: 2, label: "Fair", cls: "fair" };
  if (score <= 3) return { score: 3, label: "Good", cls: "good" };
  return { score: 4, label: "Strong", cls: "strong" };
}

export default function SignupPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [focused, setFocused] = useState(null);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) navigate("/dashboard", { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      await register(fullName.trim(), email.trim(), password);
      toast.success("Account created! Welcome aboard 🎉");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data ||
        "Registration failed. Please try again.";
      toast.error(typeof msg === "string" ? msg : "Registration failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Ambient effects */}
      <div className="noise-overlay" />
      <div className="ambient-orb ambient-orb-1" />
      <div className="ambient-orb ambient-orb-2" />
      <div className="ambient-grid" />
      <div className="auth-scanline" />

      {/* Floating particles */}
      <div className="auth-particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="auth-particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${2 + Math.random() * 3}px`,
              height: `${2 + Math.random() * 3}px`,
              opacity: 0.15 + Math.random() * 0.25,
              animationDuration: `${4 + Math.random() * 6}s`,
              animationDelay: `${Math.random() * 4}s`,
            }}
          />
        ))}
      </div>

      <div className="auth-container">
        {/* Brand */}
        <Link to="/" className="auth-brand">
          <div className="auth-logo-mark">R</div>
          <span>
            Resu<span className="auth-brand-accent">Mint</span>
          </span>
        </Link>

        {/* Card */}
        <div className="auth-card">
          <div className="auth-card-glow" />

          <div className="auth-header">
            <div className="auth-icon-wrap">
              <UserPlus size={20} />
            </div>
            <h1 className="auth-title">Create your account</h1>
            <p className="auth-subtitle">
              Start building professional resumes in seconds
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {/* Full Name */}
            <div
              className={`auth-field ${focused === "name" ? "focused" : ""} ${fullName ? "filled" : ""}`}
            >
              <label className="auth-label" htmlFor="signup-name">
                Full name
              </label>
              <div className="auth-input-wrap">
                <User size={16} className="auth-input-icon" />
                <input
                  id="signup-name"
                  type="text"
                  className="auth-input"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  onFocus={() => setFocused("name")}
                  onBlur={() => setFocused(null)}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div
              className={`auth-field ${focused === "email" ? "focused" : ""} ${email ? "filled" : ""}`}
            >
              <label className="auth-label" htmlFor="signup-email">
                Email address
              </label>
              <div className="auth-input-wrap">
                <Mail size={16} className="auth-input-icon" />
                <input
                  id="signup-email"
                  type="email"
                  className="auth-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused(null)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div
              className={`auth-field ${focused === "password" ? "focused" : ""} ${password ? "filled" : ""}`}
            >
              <label className="auth-label" htmlFor="signup-password">
                Password
              </label>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  className="auth-input"
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                  autoComplete="new-password"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  className="auth-toggle-pw"
                  onClick={() => setShowPassword((s) => !s)}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Password strength meter */}
              {password && (
                <>
                  <div className="auth-strength">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`auth-strength-bar ${level <= strength.score ? `active ${strength.cls}` : ""}`}
                      />
                    ))}
                  </div>
                  <span className={`auth-strength-text ${strength.cls}`}>
                    {strength.label}
                  </span>
                </>
              )}
            </div>

            {/* Confirm Password */}
            <div
              className={`auth-field ${focused === "confirm" ? "focused" : ""} ${confirmPassword ? "filled" : ""}`}
            >
              <label className="auth-label" htmlFor="signup-confirm">
                Confirm password
              </label>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" />
                <input
                  id="signup-confirm"
                  type={showConfirm ? "text" : "password"}
                  className="auth-input"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onFocus={() => setFocused("confirm")}
                  onBlur={() => setFocused(null)}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="auth-toggle-pw"
                  onClick={() => setShowConfirm((s) => !s)}
                  tabIndex={-1}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className={`btn btn-primary auth-submit ${isLoading ? "loading" : ""}`}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="auth-spinner" />
                  Creating account…
                </>
              ) : (
                <>
                  Create account
                  <span className="btn-icon">
                    <ArrowRight size={15} strokeWidth={2.5} />
                  </span>
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span className="auth-divider-line" />
            <span className="auth-divider-text">or</span>
            <span className="auth-divider-line" />
          </div>

          <p className="auth-switch">
            Already have an account?{" "}
            <Link to="/login" className="auth-switch-link">
              Sign in
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="auth-footer">
          <span className="auth-footer-dot" />
          Secured with JWT encryption
        </p>
      </div>
    </div>
  );
}
