import React from "react";
import api from "../api/axios";
import { AuthContext } from "./useAuthHook";
import { useMe } from "./queries/useMe";
import { useQueryClient } from "@tanstack/react-query";

// export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthContextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const queryClient = useQueryClient();
  const { data, isError, isLoading } = useMe();

  const logout = async () => {
    await api.get("/auth/logout");
    queryClient.clear();

    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider
      value={{
        user: isError ? null : data ?? null,
        isLoading,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
