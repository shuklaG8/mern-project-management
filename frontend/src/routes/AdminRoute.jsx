import { Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return isAdmin ? children : <Navigate to="/" replace />;
};

export default AdminRoute;
