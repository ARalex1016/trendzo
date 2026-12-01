import axios from "axios";

// const serverUrl = process.env.EXPO_PUBLIC_SERVER_URL;
const serverUrl = "https://trendzon.onrender.com/api";

if (!serverUrl) {
  throw new Error("EXPO_PUBLIC_SERVER_URL is not set for this environment.");
}

export const axiosInstance = axios.create({
  baseURL: serverUrl,
  timeout: 15000,
  withCredentials: true,
});
