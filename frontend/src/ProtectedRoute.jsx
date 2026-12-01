import { Navigate } from "react-router-dom";
import { hasRole } from "./services/auth";

function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && !hasRole(requiredRole)) {
    return <Navigate to="/profile" replace />;
  }

  return children;
}

export default ProtectedRoute;
