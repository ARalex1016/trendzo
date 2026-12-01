import axios from "axios";

// const serverUrl = process.env.EXPO_PUBLIC_SERVER_URL;
const serverUrl = "http://10.75.17.101:5000/api";
// const serverUrl = "https://trendzon.onrender.com/api";

export const axiosInstance = axios.create({
  baseURL: serverUrl,
  timeout: 15000,
  withCredentials: true,
});
