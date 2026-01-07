import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { config } from "process";

const axiosOptions = {
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
};
const api = axios.create(axiosOptions);
const TokenRefreshClient = axios.create(axiosOptions);
TokenRefreshClient.interceptors.response.use((response) => response.data);

api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  async (error) => {
    console.log("something went wrong: ", error);
    const { config, response } = error;
    const { status, data } = response || {};

    if (status === 401 && data?.errorCode === "InvalidAccessToken") {
      try {
        await TokenRefreshClient.get("/auth/refresh");
        return TokenRefreshClient(config);
      } catch (error) {
        const queryClient = useQueryClient();
        queryClient.clear();
        window.location.href = "/login";
        console.log("error refreshing access token=", error);
      }
    }
    return Promise.reject(error.response.data);
  }
);

export default api;
