import { z } from "zod";

const parseMultipartJson = (value: unknown) => {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value) as unknown;
  } catch {
    return value;
  }
};

const multipartBooleanSchema = z.preprocess((value) => {
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
}, z.boolean());

const multipartNumberSchema = z.preprocess(
  (value) => {
    if (typeof value === "string" && value.trim() !== "") {
      return Number(value);
    }
    return value;
  },
  z
    .number()
    .int("Sort order must be a whole number")
    .min(0, "Sort order cannot be negative"),
);

const esewaDetailsSchema = z.object({
  merchantCode: z
    .string()
    .trim()
    .min(1, "Merchant code cannot be empty")
    .max(100, "Merchant code cannot exceed 100 characters")
    .optional(),
  accountName: z
    .string()
    .trim()
    .min(1, "Account name cannot be empty")
    .max(100, "Account name cannot exceed 100 characters")
    .optional(),
  accountId: z
    .string()
    .trim()
    .min(1, "Account ID cannot be empty")
    .max(100, "Account ID cannot exceed 100 characters")
    .optional(),
});

const bankTransferDetailsSchema = z.object({
  bankName: z
    .string()
    .trim()
    .min(1, "Bank name is required")
    .max(100, "Bank name cannot exceed 100 characters"),
  accountName: z
    .string()
    .trim()
    .min(1, "Account name is required")
    .max(100, "Account name cannot exceed 100 characters"),
  accountNumber: z
    .string()
    .trim()
    .min(1, "Account number is required")
    .max(50, "Account number cannot exceed 50 characters"),
  branch: z
    .string()
    .trim()
    .min(1, "Branch cannot be empty")
    .max(100, "Branch cannot exceed 100 characters")
    .optional(),
  swiftCode: z
    .string()
    .trim()
    .min(1, "SWIFT code cannot be empty")
    .max(20, "SWIFT code cannot exceed 20 characters")
    .optional(),
});

const paymentMethodBaseSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Payment method code is required")
    .max(50, "Payment method code cannot exceed 50 characters")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Payment method code must be lowercase kebab-case",
    ),
  displayName: z
    .string()
    .trim()
    .min(1, "Display name is required")
    .max(100, "Display name cannot exceed 100 characters"),
  type: z.enum(["esewa", "bank_transfer"], {
    error: "Invalid payment method type",
  }),
  isEnabled: multipartBooleanSchema.optional().default(true),
  sortOrder: multipartNumberSchema.optional().default(0),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, "Currency must be a 3-letter currency code")
    .transform((value) => value.toUpperCase()),
  // The actual QR image arrives as a Multer file, not as a URL in req.body.
  qrCodeAltText: z
    .string()
    .trim()
    .min(1, "QR code alt text cannot be empty")
    .max(150, "QR code alt text cannot exceed 150 characters")
    .optional(),
  instructions: z
    .string()
    .trim()
    .min(1, "Instructions cannot be empty")
    .max(1000, "Instructions cannot exceed 1000 characters")
    .optional(),
  details: z.preprocess(parseMultipartJson, z.record(z.string(), z.unknown())),
});

export const createAdminPaymentSettingSchema =
  paymentMethodBaseSchema.superRefine((data, ctx) => {
    const detailsSchema =
      data.type === "esewa" ? esewaDetailsSchema : bankTransferDetailsSchema;
    const result = detailsSchema.safeParse(data.details);

    if (!result.success) {
      for (const issue of result.error.issues) {
        ctx.addIssue({
          ...issue,
          path: ["details", ...issue.path],
        });
      }
    }
  });

export type CreateAdminPaymentSettingInput = z.input<
  typeof createAdminPaymentSettingSchema
>;
export type CreateAdminPaymentSettingParsed = z.output<
  typeof createAdminPaymentSettingSchema
>;
