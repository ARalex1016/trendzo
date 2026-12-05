// Models
import AdminPaymentSettings, {
  type PaymentMethodType,
  type IBankTransferDetails,
  type IEsewaDetails,
  type IPaymentMethod,
  type IPaymentMethodBase,
} from "../Models/admin-payment-settings.model.ts";
import type { Types } from "mongoose";

export type NewAdminPaymentSetting = Omit<
  IPaymentMethodBase,
  "_id" | "createdAt" | "updatedAt"
> &
  (
    | { type: "esewa"; details: IEsewaDetails }
    | { type: "bank_transfer"; details: IBankTransferDetails }
  );

export const AdminPaymentSettingsRepository = {
  async findAll(): Promise<IPaymentMethod[]> {
    return AdminPaymentSettings.find().sort({ sortOrder: 1, createdAt: 1 }).exec();
  },

  async findByCode(code: string): Promise<IPaymentMethod | null> {
    return AdminPaymentSettings.findOne({ code }).exec();
  },

  async findById(paymentSettingId: string | Types.ObjectId) {
    return AdminPaymentSettings.findById(paymentSettingId).exec();
  },

  async findByType(type: PaymentMethodType): Promise<IPaymentMethod | null> {
    return AdminPaymentSettings.findOne({ type }).exec();
  },

  async create(data: NewAdminPaymentSetting): Promise<IPaymentMethod> {
    const paymentSetting = new AdminPaymentSettings(data);
    return paymentSetting.save();
  },

  async deleteById(paymentSettingId: string | Types.ObjectId) {
    return AdminPaymentSettings.findByIdAndDelete(paymentSettingId).exec();
  },
};
