import { useContext, createContext } from "react";

export type Role = "admin" | "manager" | "user";

export type User = {
  _id: string;
  email: string;
  role: Role;
  verified: boolean;
};

export type AuthContextType = {
  user: User | null;
  //   login: (user: User) => void; // fetch immediately with useEffect
  logout: () => void;
  isLoading: boolean;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthContextProvider");
  }
  return context;
};
