import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function ProtectedAdminRoute() {
  const { loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="admin-login-page">
        <div className="admin-loading" style={{ color: '#fff' }}>
          Verifying administrator session...
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
