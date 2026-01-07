import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuthHook";

type ProtectedRoutesProps = {
  allowedRoles?: Array<"admin" | "manager" | "user">;
};

const ProtectedRoute = ({ allowedRoles }: ProtectedRoutesProps) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Checking authentication...</div>;
  }

  // is this user authorized?
  if (!user) {
    return <Navigate to={"/login"} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={"/403"} replace />;
  }

  return <Outlet />;
};
export default ProtectedRoute;
