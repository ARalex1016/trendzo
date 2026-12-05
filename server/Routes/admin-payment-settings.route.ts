import express from "express";

// Controllers
import {
  getAllAdminPaymentSettings,
  getPaymentSettingByType,
  createAdminPaymentSetting,
  removeAdminPaymentSetting,
} from "../Controllers/admin-payment-settings.controller.ts";

// Validations
import { createAdminPaymentSettingSchema } from "../Validations/admin-payment-settings.validation.ts";

// Middlewares
import { protect, authorize } from "../Middleware/auth.middleware.ts";
import { validateRequest } from "../Middleware/validateRequest.middleware.ts";
import {
  paymentSettingIdParamHandler,
  paymentSettingTypeParamHandler,
} from "../Middleware/param.middleware.ts";

// Middleware
import { upload } from "../Middleware/upload.middleware.ts";

const router = express.Router();

router.get("/", protect, authorize("admin"), getAllAdminPaymentSettings);

router.get(
  "/type/:type",
  protect,
  authorize("admin", "customer"),
  paymentSettingTypeParamHandler,
  getPaymentSettingByType,
);

router.post(
  "/",
  protect,
  authorize("admin"),
  upload.single("qrCode"),
  validateRequest(createAdminPaymentSettingSchema),
  createAdminPaymentSetting,
);

// router.patch("/", protect, authorize("admin"), updateAdminPaymentSetting);

router.delete(
  "/:paymentSettingId",
  protect,
  authorize("admin"),
  paymentSettingIdParamHandler,
  removeAdminPaymentSetting,
);

export default router;
