import { Link } from "react-router-dom";
import { useUsers, useUpdateRole } from "../auth/queries/useUsers";
import { useAuth, type Role, type User } from "../auth/useAuthHook";

const AdminUsers = () => {
  const { user } = useAuth();
  const { data: users, isLoading, isError } = useUsers();
  const updateRole = useUpdateRole();

  // UI-level guard
  if (!user || user.role !== "manager") {
    // return window.history.back();
    return <p className="p-6 text-red-500">Forbidden</p>;
  }

  if (isLoading) return <p className="p-6">Loading users...</p>;
  if (isError) return <p className="p-6 text-red-500">Failed to load users</p>;

  return (
    <div className="p-6">
      <div className="flex justify-between mb-5">
        <h1 className="text-xl font-semibold mb-4">User Management</h1>
        <Link
          to="/dashboard"
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Dashboard
        </Link>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b text-left">
            <th className="p-2">Email</th>
            <th className="p-2">Role</th>
            <th className="p-2">Verified</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u: User) => {
            return (
              <tr key={u._id} className="border-b">
                <td className="p-2">{u.email}</td>

                <td className="p-2">
                  <select
                    value={u.role}
                    disabled={u._id === user._id} // prevent self-demotion
                    onChange={(e) => {
                      const role = e.target.value;
                      console.log("userId=", u._id);
                      console.log("e.target.value=", role);
                      updateRole.mutate({
                        userId: u._id,
                        role: role.toLowerCase() as Role,
                      });
                    }}
                    className="border rounded p-1"
                  >
                    <option value="user">User</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>

                <td className="p-2">{u.verified ? "✅" : "❌"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AdminUsers;
