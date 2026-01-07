import { useQuery } from "@tanstack/react-query";
import {
  useTasks,
  useUpdateTaskStatus,
  type Task,
  type TaskStatus,
} from "../auth/queries/useTask";
import { Link } from "react-router-dom";

const Tasks = () => {
  const { data: tasks, isLoading, isError, error } = useTasks();
  const updateStatus = useUpdateTaskStatus();

  if (isLoading) return <p className="p-6">Loading tasks...</p>;
  if (isError)
    return (
      <div className="flex justify-between">
        {error.message === "Task not found" ? (
          <p className="p-6 text-green-500">No Task has been assigned to you</p>
        ) : (
          <p className="p-6 text-red-500">
            {error.message}
            {/* {error.message ?? "Failed to load tasks"} */}
          </p>
        )}

        <Link
          to="/dashboard"
          className="px-2 py-2 my-2 bg-blue-600 text-white rounded"
        >
          Dashboard
        </Link>
      </div>
    );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-4">
        <h1 className="text-xl font-semibold mb-4">My Tasks</h1>
        <Link
          to="/dashboard"
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Dashboard
        </Link>
      </div>

      <ul className="space-y-2">
        {tasks.map((task: Task) => (
          <li
            key={task._id}
            className="border p-3 rounded flex flex-col  justify-between  h-auto"
          >
            <div className="flex justify-between">
              <span className="font-bold">{task.title}</span>

              <select
                value={task.status}
                onChange={(e) =>
                  updateStatus.mutate({
                    taskId: task._id,
                    status: e.target.value as TaskStatus,
                  })
                }
                className="border rounded p-1"
              >
                <option value="todo">Todo</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <h3 className="italic">Description</h3>
              <p>{task.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Tasks;
