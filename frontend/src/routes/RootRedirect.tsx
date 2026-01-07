import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuthHook";

const RootRedirect = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <p className="p-6">Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to="/dashboard" replace />;
};

export default RootRedirect;
