import { Navigate, Outlet } from 'react-router-dom';

/**
 * PrivateRoute — checks JWT token from localStorage.
 * If missing → redirect to /admin/login (no flicker, replace history).
 * If present  → render nested admin components via <Outlet />.
 */
const ProtectedRoute = () => {
  const token = localStorage.getItem('adminToken');

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
