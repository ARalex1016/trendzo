export type PaymentMethodType = "esewa" | "bank_transfer";

export interface IPaymentQR {
  url: string;
  /** Present in admin responses; customer responses omit this field. */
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
  _id: string;
  code: string;
  type: PaymentMethodType;
  displayName: string;
  isEnabled: boolean;
  sortOrder: number;
  currency: string;
  qrCode?: IPaymentQR;
  instructions?: string;
  updatedBy: string;
  createdBy: string;
  /** API responses serialize MongoDB dates as ISO strings. */
  createdAt: string;
  updatedAt: string;
}

export type IAdminPaymentSetting =
  | (IPaymentMethodBase & {
      type: "esewa";
      details: IEsewaDetails;
    })
  | (IPaymentMethodBase & {
      type: "bank_transfer";
      details: IBankTransferDetails;
    });
