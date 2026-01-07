import { useAuth } from "../auth/useAuthHook";

const AdminActions = () => {
  const { user } = useAuth();

  if (!user || user.role !== "manager") {
    return null;
  }

  return (
    <button
      className="px-4 py-2 bg-purple-600 text-white rounded"
      onClick={() => (window.location.href = "/admin")}
    >
      Admin Panel
    </button>
  );
};

export default AdminActions;
