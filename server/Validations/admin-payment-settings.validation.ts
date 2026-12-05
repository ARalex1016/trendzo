import { z } from "zod";

const parseMultipartJson = (value: unknown) => {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value) as unknown;
  } catch {
    return value;
  }
};

const emptyStringToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalTrimmedString = (maxLength: number, maxLengthMessage: string) =>
  z.preprocess(
    emptyStringToUndefined,
    z.string().trim().min(1).max(maxLength, maxLengthMessage).optional(),
  );

const multipartBooleanSchema = z.preprocess(
  (value) => {
    if (typeof value === "string") {
      const normalizedValue = value.trim().toLowerCase();
      if (normalizedValue === "") return undefined;
      if (normalizedValue === "true") return true;
      if (normalizedValue === "false") return false;
    }
    return value;
  },
  z.boolean().optional(),
).transform((value) => value ?? true);

const multipartNumberSchema = z.preprocess(
  (value) => {
    if (typeof value === "string") {
      const normalizedValue = value.trim();
      if (normalizedValue === "") return undefined;
      return Number(normalizedValue);
    }
    return value;
  },
  z
    .number()
    .int("Sort order must be a whole number")
    .min(0, "Sort order cannot be negative")
    .optional(),
).transform((value) => value ?? 0);

const esewaDetailsSchema = z.object({
  merchantCode: optionalTrimmedString(
    100,
    "Merchant code cannot exceed 100 characters",
  ),
  accountName: optionalTrimmedString(
    100,
    "Account name cannot exceed 100 characters",
  ),
  accountId: optionalTrimmedString(
    100,
    "Account ID cannot exceed 100 characters",
  ),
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
  branch: optionalTrimmedString(100, "Branch cannot exceed 100 characters"),
  swiftCode: optionalTrimmedString(
    20,
    "SWIFT code cannot exceed 20 characters",
  ),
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
  qrCodeAltText: optionalTrimmedString(
    150,
    "QR code alt text cannot exceed 150 characters",
  ),
  instructions: optionalTrimmedString(
    1000,
    "Instructions cannot exceed 1000 characters",
  ),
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
