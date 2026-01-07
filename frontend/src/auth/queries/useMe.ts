import { useQuery } from "@tanstack/react-query";
import api from "../../api/axios";

const getMe = async () => {
  const res = await api.get("/user");
  return res.user;
};
export const useMe = () => {
  // return {data, isError, isLoading, error}
  // error is from backend
  return useQuery({
    queryKey: ["me"],
    queryFn: getMe,
  });
};
