import type { IUser } from "../Models/user.model.ts";
import type { IPaymentMethod } from "../Models/payment-method.model.ts";
import type { IProduct } from "../Models/product.model.ts";
import type { ICategory } from "../Models/category.model.ts";
import type { ISize } from "../Models/size.model.ts";
import type { IColor } from "../Models/color.model.ts";
import type { ICoupon, CouponDocument } from "../Models/coupon.model.ts";
import type { IOrder } from "../Models/order.model.ts";
import type { IWithdrawal } from "../Models/withdraw.model.ts";
import type { IReview } from "../Models/review.model.ts";
import type { IPaymentMethod as IAdminPaymentSetting } from "../Models/admin-payment-settings.model.ts";

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
      targetUser?: IUser;
      targetPaymentMethod?: IPaymentMethod;
      targetProduct?: IProduct;
      targetCategory?: ICategory;
      targetCoupon?: CouponDocument;
      targetOrder?: IOrder;
      targetWithdrawal?: IWithdrawal;
      targetReview?: IReview;
      targetSize?: ISize;
      targetColor?: IColor;
      targetPaymentSetting?: IAdminPaymentSetting;

      file?: Express.Multer.File;
      files?: Express.Multer.File[];
    }
  }
}

export {};
