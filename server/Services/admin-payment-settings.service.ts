import type { Types } from "mongoose";
import type { Role } from "../Models/user.model.ts";

// Models
import type {
  IBankTransferDetails,
  IEsewaDetails,
  IPaymentMethod,
} from "../Models/admin-payment-settings.model.ts";

// Repositories
import { AdminPaymentSettingsRepository } from "../Repositories/admin-payment-settings.repository.ts";
import type { NewAdminPaymentSetting } from "../Repositories/admin-payment-settings.repository.ts";

// Services
import {
  deleteFromCloudinary,
  uploadToCloudinary,
} from "./cloudinary.service.ts";

// Types
import type { CreateAdminPaymentSettingParsed } from "../Validations/admin-payment-settings.validation.ts";

// Utils
import AppError from "../Utils/AppError.ts";

const CLOUDINARY_FOLDER = "admin-payment-settings";

const getDuplicateKeyField = (error: unknown): "code" | "type" | undefined => {
  if (
    typeof error !== "object" ||
    error === null ||
    !("code" in error) ||
    error.code !== 11000
  ) {
    return undefined;
  }

  const duplicateError = error as {
    keyPattern?: Record<string, unknown>;
    keyValue?: Record<string, unknown>;
  };

  if (duplicateError.keyPattern?.type || duplicateError.keyValue?.type) {
    return "type";
  }

  if (duplicateError.keyPattern?.code || duplicateError.keyValue?.code) {
    return "code";
  }

  return undefined;
};

const getOptionalDetail = (details: Record<string, unknown>, key: string) => {
  const value = details[key];
  return typeof value === "string" && value.trim()
    ? { [key]: value.trim() }
    : {};
};

const getEsewaDetails = (details: Record<string, unknown>): IEsewaDetails => ({
  ...getOptionalDetail(details, "merchantCode"),
  ...getOptionalDetail(details, "accountName"),
  ...getOptionalDetail(details, "accountId"),
});

const getBankTransferDetails = (
  details: Record<string, unknown>,
): IBankTransferDetails => ({
  bankName: String(details.bankName).trim(),
  accountName: String(details.accountName).trim(),
  accountNumber: String(details.accountNumber).trim(),
  ...getOptionalDetail(details, "branch"),
  ...getOptionalDetail(details, "swiftCode"),
});

const getCloudinaryPublicIdFromUrl = (imageUrl: string): string | undefined => {
  try {
    const url = new URL(imageUrl);
    if (url.hostname !== "res.cloudinary.com") return undefined;

    const pathParts = url.pathname.split("/").filter(Boolean);
    const uploadIndex = pathParts.indexOf("upload");
    if (uploadIndex === -1) return undefined;

    const assetParts = pathParts.slice(uploadIndex + 1);
    const versionIndex = assetParts.findIndex((part) => /^v\d+$/.test(part));
    const publicIdParts =
      versionIndex >= 0 ? assetParts.slice(versionIndex + 1) : assetParts;

    if (publicIdParts.length === 0) return undefined;

    const lastIndex = publicIdParts.length - 1;
    const lastPart = publicIdParts[lastIndex];
    if (!lastPart) return undefined;
    publicIdParts[lastIndex] = lastPart.replace(/\.[^/.]+$/, "");

    return publicIdParts.join("/") || undefined;
  } catch {
    return undefined;
  }
};

export const AdminPaymentSettingsService = {
  async getAllForAdmin(): Promise<IPaymentMethod[]> {
    return AdminPaymentSettingsRepository.findAll();
  },

  async getById(paymentSettingId: string): Promise<IPaymentMethod> {
    const paymentSetting =
      await AdminPaymentSettingsRepository.findById(paymentSettingId);

    if (!paymentSetting) {
      throw new AppError("Payment setting not found", 404);
    }

    return paymentSetting;
  },

  async getByType(
    type: IPaymentMethod["type"],
    role: Role,
  ): Promise<IPaymentMethod> {
    const paymentSetting =
      await AdminPaymentSettingsRepository.findByType(type);

    if (!paymentSetting || (role === "customer" && !paymentSetting.isEnabled)) {
      throw new AppError("Payment setting not found", 404);
    }

    return paymentSetting;
  },

  async create(
    input: CreateAdminPaymentSettingParsed,
    adminId: Types.ObjectId,
    qrFile?: Express.Multer.File,
  ): Promise<IPaymentMethod> {
    if (input.qrCodeAltText && !qrFile) {
      throw new AppError(
        "A QR code image is required when alt text is provided",
        400,
      );
    }

    const existingByType = await AdminPaymentSettingsRepository.findByType(
      input.type,
    );
    if (existingByType) {
      throw new AppError(
        `A payment setting for type '${input.type}' already exists`,
        409,
      );
    }

    const existingByCode = await AdminPaymentSettingsRepository.findByCode(
      input.code,
    );
    if (existingByCode) {
      throw new AppError(
        "A payment setting with this code already exists",
        409,
      );
    }

    let uploadedImage: { url: string; publicId: string } | undefined;

    if (qrFile) {
      try {
        uploadedImage = await uploadToCloudinary(
          qrFile.buffer,
          CLOUDINARY_FOLDER,
        );
      } catch {
        throw new AppError("Unable to upload the QR code image", 502);
      }
    }

    const sharedData = {
      code: input.code,
      displayName: input.displayName,
      isEnabled: input.isEnabled,
      sortOrder: input.sortOrder,
      currency: input.currency,
      ...(input.instructions ? { instructions: input.instructions } : {}),
      ...(uploadedImage
        ? {
            qrCode: {
              url: uploadedImage.url,
              publicId: uploadedImage.publicId,
              ...(input.qrCodeAltText ? { altText: input.qrCodeAltText } : {}),
            },
          }
        : {}),
      createdBy: adminId,
      updatedBy: adminId,
    };

    const paymentSetting: NewAdminPaymentSetting =
      input.type === "esewa"
        ? {
            ...sharedData,
            type: "esewa",
            details: getEsewaDetails(input.details),
          }
        : {
            ...sharedData,
            type: "bank_transfer",
            details: getBankTransferDetails(input.details),
          };

    try {
      return await AdminPaymentSettingsRepository.create(paymentSetting);
    } catch (error) {
      if (uploadedImage) {
        try {
          await deleteFromCloudinary(uploadedImage.publicId);
        } catch {
          throw new AppError(
            "Payment setting creation failed and the uploaded QR image could not be removed",
            500,
          );
        }
      }

      const duplicateField = getDuplicateKeyField(error);
      if (duplicateField === "type") {
        throw new AppError(
          `A payment setting for type '${input.type}' already exists`,
          409,
        );
      }

      if (duplicateField === "code") {
        throw new AppError(
          "A payment setting with this code already exists",
          409,
        );
      }

      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        throw new AppError(
          "A payment setting with this code or type already exists",
          409,
        );
      }

      throw error;
    }
  },

  async remove(paymentSetting: IPaymentMethod): Promise<{
    paymentSetting: IPaymentMethod;
    imageCleanupWarning?: string;
  }> {
    if (!paymentSetting._id) {
      throw new AppError("Payment setting has no ID", 500);
    }

    const deletedPaymentSetting =
      await AdminPaymentSettingsRepository.deleteById(paymentSetting._id);

    if (!deletedPaymentSetting) {
      throw new AppError("Payment setting not found", 404);
    }

    const qrCode = deletedPaymentSetting.qrCode;
    if (!qrCode) {
      return { paymentSetting: deletedPaymentSetting };
    }

    const publicId =
      qrCode.publicId ?? getCloudinaryPublicIdFromUrl(qrCode.url);
    if (!publicId) {
      return {
        paymentSetting: deletedPaymentSetting,
        imageCleanupWarning:
          "Payment setting was removed, but its QR image could not be identified for cleanup",
      };
    }

    try {
      await deleteFromCloudinary(publicId);
      return { paymentSetting: deletedPaymentSetting };
    } catch {
      return {
        paymentSetting: deletedPaymentSetting,
        imageCleanupWarning:
          "Payment setting was removed, but its QR image could not be deleted from Cloudinary",
      };
    }
  },
};
