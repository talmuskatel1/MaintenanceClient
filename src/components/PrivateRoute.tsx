import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CircularProgress, Box } from '@mui/material';

const PrivateRoute: React.FC = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    console.log('PrivateRoute - Current user:', user);
    console.log('PrivateRoute - Loading:', loading);
    console.log('PrivateRoute - Current path:', location.pathname);
  }, [user, loading, location]);

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    console.log('PrivateRoute - No user found, redirecting to login');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const path = location.pathname;
  const userRole = user.role;

  // Check role-based access
  if (path.startsWith('/soldier') && userRole !== 'soldier') {
    console.log('PrivateRoute - Wrong role for /soldier, redirecting');
    return <Navigate to={`/${userRole}`} replace />;
  }
  if (path.startsWith('/commander') && userRole !== 'commander') {
    console.log('PrivateRoute - Wrong role for /commander, redirecting');
    return <Navigate to={`/${userRole}`} replace />;
  }
  if (path.startsWith('/maintenance') && userRole !== 'maintenance') {
    console.log('PrivateRoute - Wrong role for /maintenance, redirecting');
    return <Navigate to={`/${userRole}`} replace />;
  }

  console.log('PrivateRoute - Access granted');
  return <Outlet />;
};

export default PrivateRoute;