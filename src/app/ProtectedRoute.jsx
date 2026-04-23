import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/app/providers';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function ProtectedRoute() {
  const { isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <LoadingScreen label="Checking your secure Firebase session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
