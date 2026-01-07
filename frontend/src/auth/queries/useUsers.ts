import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axios";
import type { User } from "../useAuthHook";

export const getUsers = async () => {
  const res = await api.get("/admin/users");
  return res.users;
};

export const useUsers = () => {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: getUsers,
  });
};

export type UpdateRoleParams = {
  userId: string;
  role: "admin" | "manager" | "user";
};

const updateRole = async ({ userId, role }: UpdateRoleParams) => {
  const res = await api.patch(`/admin/${userId}/${role}`);
  return res.user as User[];
};
export const useUpdateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRole,

    onMutate: async ({ userId, role }) => {
      // stop any outgoing refetch - i don't get this
      await queryClient.cancelQueries({ queryKey: ["admin-users"] });

      // old data for roll back
      const previousUsers = queryClient.getQueryData<User[]>(["admin-users"]);

      // optimistic update - by assumption
      queryClient.setQueryData<User[]>(["admin-users"], (oldData) =>
        oldData?.map((prevUser) =>
          prevUser._id === userId ? { ...prevUser, role } : prevUser
        )
      );
      // return context for roll back
      return { previousUsers };
    },

    // if backend fails => roll back
    onError: (_err, _vars, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(["admin-users"], context.previousUsers);
      }
    },

    // regardless of success or error, always resync with backend
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });
};
