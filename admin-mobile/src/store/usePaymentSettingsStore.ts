import axios from "axios";
import { create } from "zustand";
import type { ImagePickerAsset } from "expo-image-picker";

import { axiosInstance } from "./axios";
import type { IAdminPaymentSetting } from "@/types/paymentSettings/paymentSettings.types";
import type { CreateAdminPaymentSettingInput } from "@/validations/admin-payment-settings.validation";

interface PaymentSettingsStore {
  paymentSettings: IAdminPaymentSetting[];
  isLoading: boolean;
  loadError: string | null;
  fetchAdminPaymentSettings: () => Promise<void>;
  createAdminPaymentSetting: (
    paymentSettingsData: CreateAdminPaymentSettingInput,
    qrImage?: ImagePickerAsset | null,
  ) => Promise<IAdminPaymentSetting>;

  removeAdminPaymentSetting: (paymentSettingId: string) => Promise<void>;
}

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return (
      error.response?.data?.message ??
      error.message ??
      "Unable to complete the request. Please try again."
    );
  }

  return error instanceof Error
    ? error.message
    : "Unable to complete the request. Please try again.";
};

const getImageMimeType = (asset: ImagePickerAsset) => {
  if (asset.mimeType) return asset.mimeType;

  const fileName = asset.fileName ?? asset.uri;
  const extension = fileName.split(".").pop()?.toLowerCase();
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  return "image/jpeg";
};

const usePaymentSettingsStore = create<PaymentSettingsStore>((set) => ({
  paymentSettings: [],
  isLoading: false,
  loadError: null,

  fetchAdminPaymentSettings: async () => {
    set({ isLoading: true, loadError: null });

    try {
      const response = await axiosInstance.get<{
        data: IAdminPaymentSetting[];
      }>("/v1/admin-payment-settings/");
      set({ paymentSettings: response.data.data, isLoading: false });
    } catch (error: unknown) {
      const message = getErrorMessage(error);
      set({ loadError: message, isLoading: false });
      throw new Error(message);
    }
  },

  createAdminPaymentSetting: async (paymentSettingsData, qrImage) => {
    const formData = new FormData();
    formData.append("code", String(paymentSettingsData.code));
    formData.append("displayName", String(paymentSettingsData.displayName));
    formData.append("type", String(paymentSettingsData.type));
    formData.append("currency", String(paymentSettingsData.currency));
    formData.append("isEnabled", String(paymentSettingsData.isEnabled));
    formData.append("sortOrder", String(paymentSettingsData.sortOrder ?? 0));
    formData.append("details", JSON.stringify(paymentSettingsData.details));

    if (paymentSettingsData.instructions) {
      formData.append("instructions", String(paymentSettingsData.instructions));
    }
    if (paymentSettingsData.qrCodeAltText) {
      formData.append(
        "qrCodeAltText",
        String(paymentSettingsData.qrCodeAltText),
      );
    }
    if (qrImage) {
      const extension = qrImage.fileName?.split(".").pop() ?? "jpg";
      formData.append("qrCode", {
        uri: qrImage.uri,
        name: qrImage.fileName ?? `payment-qr.${extension}`,
        type: getImageMimeType(qrImage),
      } as unknown as Blob);
    }

    try {
      const response = await axiosInstance.post<{
        data: IAdminPaymentSetting;
      }>("/v1/admin-payment-settings/", formData);
      return response.data.data;
    } catch (error: unknown) {
      throw new Error(getErrorMessage(error));
    }
  },

  removeAdminPaymentSetting: async (paymentSettingId) => {
    try {
      await axiosInstance.delete(
        `/v1/admin-payment-settings/${encodeURIComponent(paymentSettingId)}`,
      );

      set((state) => ({
        paymentSettings: state.paymentSettings.filter(
          (setting) => setting._id !== paymentSettingId,
        ),
      }));

      console.log("success");
    } catch (error: unknown) {
      console.log("error");
      throw new Error(getErrorMessage(error));
    }
  },
}));

export default usePaymentSettingsStore;
