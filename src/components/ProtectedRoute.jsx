import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const token = localStorage.getItem('token');

  if (loading) return <div>Loading...</div>;

  return (user || token) ? children : <Navigate to="/login" />;
};

export default ProtectedRoute;
