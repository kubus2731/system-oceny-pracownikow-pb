import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import AdminUsers from "./pages/AdminUsers";
import AdminEvaluationSystems from "./pages/AdminEvaluationSystems";
import AdminEvaluationPeriods from "./pages/AdminEvaluationPeriods";
import ProtectedRoute from "./ProtectedRoute";
import EvaluationSystem from "./pages/EvaluationSystem";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <ProtectedRoute requiredRole="ROLE_ADMIN">
            <AdminUsers />
          </ProtectedRoute>
        }
      />

      <Route
        <Route
          path="/admin/evaluation-systems"
          element={
            <ProtectedRoute requiredRole="ROLE_ADMIN">
              <AdminEvaluationSystems />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/evaluation-periods"
          element={
            <ProtectedRoute requiredRole="ROLE_ADMIN">
              <AdminEvaluationPeriods />
            </ProtectedRoute>
          }
        />

        <Route
          path="/evaluation-system"
          element={<EvaluationSystem />}
        />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
