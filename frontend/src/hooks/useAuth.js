import { useSelector } from 'react-redux';

export const useAuth = () => {
  const { user, token, loading, error, success } = useSelector((state) => state.auth);

  return {
    user,
    token,
    isAuthenticated: !!token,
    isAdmin: user?.role === 'Admin',
    loading,
    error,
    success,
  };
};

export default useAuth;
