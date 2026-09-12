import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="pr-loading">
        <div className="pr-spinner" />
        <p className="pr-loading-text">Authenticating…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Save the intended destination so we can redirect after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
