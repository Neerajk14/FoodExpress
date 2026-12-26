import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
    const saveAuth =sessionStorage.getItem('auth');
    if(saveAuth) {
      const {token} = JSON.parse(saveAuth);
      if(token) {
        config.headers.Authorization = `Bearer ${token}`;
      }    
}
return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.toLowerCase().includes("/auth/login");

    if (error.response?.status === 401 && !isLogin) {
      sessionStorage.removeItem("auth");
      window.location.href = "/login";

   
    }

    return Promise.reject(error);
  }
);
export default api;