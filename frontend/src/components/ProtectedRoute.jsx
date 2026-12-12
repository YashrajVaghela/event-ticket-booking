import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Shows the page only to logged-in users.
// With adminOnly, only admins can see it.
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAdmin } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}
