import mongoose, { Schema, type Model } from "mongoose";

export type PaymentMethodType = "esewa" | "bank_transfer";

export interface IPaymentQR {
  url: string;
  publicId?: string;
  altText?: string;
}

export interface IEsewaDetails {
  merchantCode?: string;
  accountName?: string;
  accountId?: string;
}

export interface IBankTransferDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  branch?: string;
  swiftCode?: string;
}

export interface IPaymentMethodBase {
  _id?: mongoose.Types.ObjectId;

  code: string;
  type: PaymentMethodType;

  displayName: string;

  isEnabled: boolean;
  sortOrder: number;

  currency: string;

  qrCode?: IPaymentQR;

  instructions?: string;

  updatedBy: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

export type IPaymentMethod =
  | (IPaymentMethodBase & {
      type: "esewa";
      details: IEsewaDetails;
    })
  | (IPaymentMethodBase & {
      type: "bank_transfer";
      details: IBankTransferDetails;
    });

const paymentMethodSchema = new Schema(
  {
    code: { type: String, required: true, trim: true, unique: true },
    type: {
      type: String,
      enum: ["esewa", "bank_transfer"],
      required: true,
      unique: true,
    },
    displayName: { type: String, required: true, trim: true },
    isEnabled: { type: Boolean, required: true, default: true },
    sortOrder: { type: Number, required: true, default: 0 },
    currency: { type: String, required: true, trim: true, uppercase: true },
    qrCode: {
      url: { type: String, required: true, trim: true },
      publicId: { type: String, trim: true },
      altText: { type: String, trim: true },
    },
    instructions: { type: String, trim: true },
    details: { type: Schema.Types.Mixed, required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

paymentMethodSchema.index({ isEnabled: 1, sortOrder: 1 });

const AdminPaymentSettings: Model<IPaymentMethod> =
  mongoose.models.AdminPaymentSettings ??
  mongoose.model<IPaymentMethod>("AdminPaymentSettings", paymentMethodSchema);

export type IAdminPaymentSettings = typeof AdminPaymentSettings;

export default AdminPaymentSettings;
