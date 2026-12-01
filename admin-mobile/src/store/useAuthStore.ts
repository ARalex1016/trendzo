import { create } from "zustand";
import { axiosInstance } from "./axios";

// Lib
import { tokenStorage } from "@/lib/token-storage";

// Types
import { IUser } from "@/types/user.types";
import { UserLoginType } from "@/validations/auth.validation";

interface AuthStore {
  user: IUser | null;
  isAuthenticated: boolean;
  isCheckingAuth: boolean;

  login: (userData: UserLoginType) => Promise<IUser | null>;
}

const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isCheckingAuth: false,

  login: async (userData) => {
    set({ user: null, isAuthenticated: false });

    try {
      const response = axiosInstance.post("/v1/auth/login-admin", userData);

      //   toast.promise(response, {
      //     loading: "Logging in...",
      //     success: (res) => {
      //       return res.data.message;
      //     },
      //     error: (err) => {
      //       return (
      //         err?.response?.data?.message || err.message || "Failed to log in"
      //       );
      //     },
      //   });

      await response;

      // Save token securely before navigating
      await tokenStorage.saveTokens((await response).data.data.token);

      set({ user: (await response).data.data.user, isAuthenticated: true });

      console.log("Logged in");

      return (await response).data.data.user;
    } catch (error: any) {
      console.log(error.message);

      console.log("Logged in Failed!");

      set({ user: null, isAuthenticated: false });

      throw new Error(error.message);
    }
  },
}));

export default useAuthStore;
