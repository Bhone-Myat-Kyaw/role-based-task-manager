import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuthHook";

const PublicRoute = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <p className="p-6">Loading...</p>;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
