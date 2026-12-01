import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(6, "Password must be more than 6 characters")
    .max(20, "Password must be less than 20 characters"),
});

export type UserLoginType = z.infer<typeof loginSchema>;
