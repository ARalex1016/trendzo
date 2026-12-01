import { Types } from "mongoose";
import type { Request, Response, NextFunction } from "express";
import crypto from "crypto";

// Services
import { AuthService } from "../Services/auth.service.ts";

// Utils
import { generateToken, clearCookie } from "../Utils/generateToken.utils.ts";
import { asyncHandler } from "../Utils/asyncHandler.ts";
// import { verifyToken } from "../Utils/generateToken.utils.ts";
import { hashPassword } from "../Utils/password.utils.ts";
import { generateOTPandSendVerificationEmail } from "../Utils/generateOTPandSendVerificationEmail.utils.ts";
import { sendEmail } from "../Utils/sendEmail.ts";
import AppError from "../Utils/AppError.ts";

// Lib
import { passwordResetTemplate } from "../Lib/emailTemplates.lib.ts";

const cooldownTime = 1 * 60 * 1000; // 1 minutes
export const expiresAt = 2 * 60 * 1000; // 2 minutes

// Register User
export const registerUser = asyncHandler(
  async (req: Request, res: Response) => {
    const user = await AuthService.registerUser(req.body);

    generateToken(user, res);

    const { password, ...userData } = user.toObject();

    res.status(201).json({
      status: "success",
      message: "User registered successfully",
      data: userData,
    });
  },
);

// Register Admin
export const registerAdmin = asyncHandler(
  async (req: Request, res: Response) => {
    const admin = await AuthService.registerAdmin(req.body);

    generateToken(admin, res);

    const { password, ...adminData } = admin.toObject();

    res.status(201).json({
      status: "success",
      message: "Admin created successfully",
      data: adminData,
    });
  },
);

// Login
export const loginUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await AuthService.loginUser(email, password);

  generateToken(user, res);
  const { password: _, ...userData } = user.toObject();

  res.status(200).json({
    status: "success",
    message: "Login successful",
    data: userData,
  });
});

export const loginAdminMobile = asyncHandler(
  async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await AuthService.loginAdmin(email, password);

    const token = generateToken(user, res);

    const { password: _, ...userData } = user.toObject();

    res.status(200).json({
      status: "success",
      message: "Login successful",
      data: {
        user: userData,
        token,
      },
    });
  },
);

// Logout
export const logoutUser = asyncHandler(async (req: Request, res: Response) => {
  clearCookie(res);
  res
    .status(200)
    .json({ status: "success", message: "Logged out successfully" });
});

export const refreshAccessToken = asyncHandler(
  async (req: Request, res: Response) => {
    // Success logic here
    res.status(200).json({
      status: "success",
      message: "",
    });
  },
);

export const checkAuth = asyncHandler(async (req: Request, res: Response) => {
  res.status(200).json({
    status: "success",
    data: req.user,
  });
});

// Password reset
export const forgotPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const { email } = req.body;

    if (!email) throw new AppError("Email is required", 400);

    const user = await AuthService.getUserByEmail(email);

    // Always return same response
    res.status(200).json({
      message: "If this email exists, we have sent a reset link.",
    });

    if (!user) return;

    const token = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;

    sendEmail(
      user.email,
      "Reset your password",
      passwordResetTemplate(resetUrl, user.name),
      "Password Reset",
    );
  },
);

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const { token } = req.params;
    const { newPassword } = req.body;

    if (!token) throw new AppError("Reset token is missing", 400);

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await AuthService.getUserByResetToken(hashedToken);

    if (!user) throw new AppError("Invalid or expired token", 400);

    user.password = await hashPassword(newPassword);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiresAt = undefined;

    await user.save();

    // ✅ Generate token & set cookie
    generateToken(user, res);

    // ✅ Return user info (without password) and token
    const { password: _, ...userData } = user.toObject();

    // Success logic here
    return res.status(200).json({
      status: "success",
      message: "Password reset successfully",
      data: userData,
    });
  },
);

// Verification
export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const { otp } = req.body;
  const user = req.user!;

  // Verify OTP
  const isMatch = String(user?.emailVerificationOTP!) === String(otp);

  if (!isMatch) throw new AppError("Invalid OTP", 400);

  // Check OTP expiration
  if (new Date() > user?.emailVerificationOTPExpiresAt!) {
    throw new AppError("Expired Verification Code", 400);
  }

  // Mark user as verified
  user.isEmailVerified = true;
  user.emailVerificationOTP = undefined;
  user.emailVerificationOTPExpiresAt = undefined;

  await user.save();

  // Success logic here
  res.status(200).json({
    status: "success",
    message: "OTP verified successfully",
    data: user,
  });
});

export const sendEmailOtp = asyncHandler(
  async (req: Request, res: Response) => {
    const user = req.user!;

    if (user.isEmailVerified) {
      return res.status(400).json({
        status: "fail",
        message: "Your email address has already been verified.",
      });
    }

    if (user?.emailVerificationOTP && user?.emailVerificationOTPExpiresAt) {
      const remainingMs =
        user.emailVerificationOTPExpiresAt.getTime() - Date.now();

      if (remainingMs > 0) {
        const remainingSeconds = Math.ceil(remainingMs / 1000);

        return res.status(400).json({
          status: "fail",
          message: `Please wait ${remainingSeconds} seconds before requesting a new OTP.`,
        });
      }
    }

    await generateOTPandSendVerificationEmail(user);

    // Success logic here
    res.status(200).json({
      status: "success",
      message: "Verification OTP has been sent to your email.",
      data: {
        expiresAt: new Date(Date.now() + cooldownTime).valueOf(),
      },
    });
  },
);

export const verifyPhone = asyncHandler(async (req: Request, res: Response) => {
  // Success logic here
  res.status(200).json({
    status: "success",
    message: "",
  });
});

export const sendPhoneOtp = asyncHandler(
  async (req: Request, res: Response) => {
    const user = req.user!;

    if (user.isPhoneVerified) {
      return res.status(400).json({
        status: "fail",
        message: "Your phone number has already been verified.",
      });
    }

    // Success logic here
    res.status(200).json({
      status: "success",
      message: "Email with OTP sent successfully",
    });
  },
);
