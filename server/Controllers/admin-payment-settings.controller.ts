import type { Request, Response } from "express";

// Services
import { AdminPaymentSettingsService } from "../Services/admin-payment-settings.service.ts";

// Validation
import { createAdminPaymentSettingSchema } from "../Validations/admin-payment-settings.validation.ts";

// Utils
import { asyncHandler } from "../Utils/asyncHandler.ts";
import AppError from "../Utils/AppError.ts";

export const getAllAdminPaymentSettings = asyncHandler(
  async (req: Request, res: Response) => {
    const paymentSettings = await AdminPaymentSettingsService.getAllForAdmin();

    res.status(200).json({
      status: "success",
      results: paymentSettings.length,
      data: paymentSettings,
    });
  },
);

export const getPaymentSettingByType = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new AppError("Not authenticated", 401);

    const paymentSetting = req.targetPaymentSetting;

    if (!paymentSetting) {
      throw new AppError("Payment setting not found", 404);
    }

    if (req.user.role === "admin") {
      res.status(200).json({
        status: "success",
        data: paymentSetting,
      });
      return;
    }

    if (!paymentSetting._id) {
      throw new AppError("Payment setting has no ID", 500);
    }

    res.status(200).json({
      status: "success",
      data: {
        id: paymentSetting._id.toString(),
        code: paymentSetting.code,
        type: paymentSetting.type,
        displayName: paymentSetting.displayName,
        currency: paymentSetting.currency,
        qrCode: paymentSetting.qrCode
          ? {
              url: paymentSetting.qrCode.url,
              ...(paymentSetting.qrCode.altText
                ? { altText: paymentSetting.qrCode.altText }
                : {}),
            }
          : undefined,
        instructions: paymentSetting.instructions,
        details: paymentSetting.details,
      },
    });
  },
);

const getSingleUploadedFile = (
  req: Request,
): Express.Multer.File | undefined => {
  const requestFiles = req.files;
  const additionalFiles = Array.isArray(requestFiles)
    ? requestFiles
    : requestFiles
      ? Object.values(requestFiles).flat()
      : [];

  const files = [...(req.file ? [req.file] : []), ...additionalFiles];

  if (files.length > 1) {
    throw new AppError("Only one QR code image can be uploaded", 400);
  }

  return files[0];
};

export const createAdminPaymentSetting = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new AppError("Not authenticated", 401);

    // validateRequest verifies the body, but does not assign Zod's parsed output
    // back to req.body. Parse here so defaults and multipart conversions apply.
    const parsedBody = createAdminPaymentSettingSchema.safeParse(req.body);
    if (!parsedBody.success) {
      throw new AppError(
        parsedBody.error.issues[0]?.message ?? "Invalid request",
        400,
      );
    }

    const paymentSetting = await AdminPaymentSettingsService.create(
      parsedBody.data,
      req.user._id,
      getSingleUploadedFile(req),
    );

    res.status(201).json({
      status: "success",
      message: "Admin payment setting created",
      data: paymentSetting,
    });
  },
);

export const removeAdminPaymentSetting = asyncHandler(
  async (req: Request, res: Response) => {
    const paymentSetting = req.targetPaymentSetting;
    if (!paymentSetting) {
      throw new AppError("Payment setting not found", 404);
    }

    const result = await AdminPaymentSettingsService.remove(paymentSetting);

    res.status(200).json({
      status: "success",
      message: "Admin payment setting removed",
      data: result.paymentSetting,
      ...(result.imageCleanupWarning
        ? { warning: result.imageCleanupWarning }
        : {}),
    });
  },
);
