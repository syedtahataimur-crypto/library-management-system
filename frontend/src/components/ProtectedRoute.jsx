import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function ProtectedRoute({ children, staffOnly = false }) {
  const { auth } = useAuth();

  if (!auth) return <Navigate to="/login" replace />;
  if (staffOnly && !auth.is_staff) return <Navigate to="/" replace />;

  return children;
}