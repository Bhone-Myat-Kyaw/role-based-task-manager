import { useAuth } from "../auth/useAuthHook";
import { Link } from "react-router-dom";
import AdminActions from "../components/AdminAction";

const Dashboard = () => {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) {
    return <p className="p-6">Loading...</p>;
  }

  if (!user) {
    return <p className="p-6">Unauthorized. User Not Found.</p>;
  }

  if (!user.verified) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold mb-2">Verify your email</h1>
        <p className="mb-4">
          Please verify your email to access full features.
        </p>
        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          Resend verification email
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-2">Dashboard</h1>

      <p className="mb-4">
        Logged in as <b>{user.email}</b> ({user.role})
      </p>

      <div className="flex gap-4">
        <Link to="/tasks" className="px-4 py-2 bg-blue-600 text-white rounded">
          View Tasks
        </Link>

        <button
          onClick={logout}
          className="px-4 py-2 bg-red-600 text-white rounded"
        >
          Logout
        </button>

        <AdminActions />
      </div>
    </div>
  );
};

export default Dashboard;
