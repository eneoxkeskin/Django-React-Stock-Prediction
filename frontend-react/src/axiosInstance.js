
import axios from "axios";


const baseURL = import.meta.env.VITE_BACKEND_BASE_API;

const axiosInstance = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});


axiosInstance.interceptors.request.use(
  (config) => {
    const access = localStorage.getItem("accessToken");
    if (access) config.headers.Authorization = `Bearer ${access}`;
    return config;
  },
  (err) => Promise.reject(err)
);


let isRefreshing = false;
let queue = [];

axiosInstance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const resp = error?.response;
    const original = error?.config;
    if (!resp || !original) return Promise.reject(error);

    if (resp.status === 401 && !original._retry) {
      const refresh = localStorage.getItem("refreshToken");
      if (!refresh) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/login";
        return Promise.reject(error);
      }

      if (isRefreshing) {
    
        return new Promise((resolve, reject) => {
          queue.push({ resolve, reject });
        })
          .then((newAccess) => {
            original._retry = true;
            original.headers.Authorization = `Bearer ${newAccess}`;
            return axiosInstance(original);
          })
          .catch((e) => Promise.reject(e));
      }

      try {
        isRefreshing = true;
        original._retry = true;

        const { data } = await axios.post(
          `${baseURL}/token/refresh/`,
          { refresh },
          { headers: { "Content-Type": "application/json" } }
        );

        const newAccess = data?.access;
        if (!newAccess) throw new Error("No access token in refresh response");

        localStorage.setItem("accessToken", newAccess);
        queue.forEach((p) => p.resolve(newAccess));
        queue = [];
        isRefreshing = false;

        original.headers.Authorization = `Bearer ${newAccess}`;
        return axiosInstance(original);
      } catch (e) {
        queue.forEach((p) => p.reject(e));
        queue = [];
        isRefreshing = false;

        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/login";
        return Promise.reject(e);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
