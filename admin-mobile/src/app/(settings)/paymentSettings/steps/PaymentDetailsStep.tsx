import { Controller, useFormContext } from "react-hook-form";
import { Switch, Text, View } from "react-native";

import type { CreateAdminPaymentSettingInput } from "@/validations/admin-payment-settings.validation";
import PaymentSettingTextField from "./PaymentSettingTextField";

type DetailErrors = Record<string, { message?: string } | undefined>;

export default function PaymentDetailsStep() {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext<CreateAdminPaymentSettingInput>();
  const type = watch("type");
  const detailErrors = errors.details as DetailErrors | undefined;
  const detailsRootMessage =
    typeof (detailErrors as unknown as { message?: unknown } | undefined)
      ?.message === "string"
      ? (detailErrors as unknown as { message: string }).message
      : undefined;

  return (
    <View className="gap-5">
      <View className="gap-1">
        <Text className="text-3xl font-bold text-white">Payment Details</Text>
        <Text className="text-base leading-6 text-[#aaa8b1]">
          Enter the account details customers will use.
        </Text>
      </View>

      <Controller
        control={control}
        name="displayName"
        render={({ field }) => (
          <PaymentSettingTextField
            autoCapitalize="words"
            error={errors.displayName?.message}
            label="Display Name *"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            placeholder={type === "esewa" ? "eSewa" : "Bank Transfer"}
            value={field.value ?? ""}
          />
        )}
      />

      <Controller
        control={control}
        name="details"
        render={({ field }) => {
          const details =
            field.value && typeof field.value === "object"
              ? (field.value as Record<string, unknown>)
              : {};

          const updateDetail = (
            key: string,
            value: string,
            optional = false,
          ) => {
            const nextDetails = { ...details };
            if (optional && value.trim() === "") {
              delete nextDetails[key];
            } else {
              nextDetails[key] = value;
            }
            field.onChange(nextDetails);
          };

          if (type === "esewa") {
            return (
              <View className="gap-5">
                <PaymentSettingTextField
                  autoCapitalize="characters"
                  error={detailErrors?.merchantCode?.message}
                  label="Merchant Code (optional)"
                  onBlur={field.onBlur}
                  onChangeText={(value) =>
                    updateDetail("merchantCode", value, true)
                  }
                  placeholder="EPAYTEST"
                  value={String(details.merchantCode ?? "")}
                />
                <PaymentSettingTextField
                  error={detailErrors?.accountName?.message}
                  label="Account Name (optional)"
                  onBlur={field.onBlur}
                  onChangeText={(value) =>
                    updateDetail("accountName", value, true)
                  }
                  placeholder="Trendzo Store"
                  value={String(details.accountName ?? "")}
                />
                <PaymentSettingTextField
                  error={detailErrors?.accountId?.message}
                  label="eSewa ID (optional)"
                  onBlur={field.onBlur}
                  onChangeText={(value) =>
                    updateDetail("accountId", value, true)
                  }
                  placeholder="e.g. 9841234567"
                  value={String(details.accountId ?? "")}
                />
              </View>
            );
          }

          return (
            <View className="gap-5">
              <PaymentSettingTextField
                error={detailErrors?.bankName?.message}
                label="Bank Name *"
                onBlur={field.onBlur}
                onChangeText={(value) => updateDetail("bankName", value)}
                placeholder="Example Commercial Bank"
                value={String(details.bankName ?? "")}
              />
              <PaymentSettingTextField
                error={detailErrors?.accountName?.message}
                label="Account Holder *"
                onBlur={field.onBlur}
                onChangeText={(value) => updateDetail("accountName", value)}
                placeholder="Trendzo Store Pvt. Ltd."
                value={String(details.accountName ?? "")}
              />
              <PaymentSettingTextField
                error={detailErrors?.accountNumber?.message}
                label="Account Number *"
                onBlur={field.onBlur}
                onChangeText={(value) => updateDetail("accountNumber", value)}
                placeholder="Enter the account number"
                value={String(details.accountNumber ?? "")}
              />
              <PaymentSettingTextField
                error={detailErrors?.branch?.message}
                label="Branch (optional)"
                onBlur={field.onBlur}
                onChangeText={(value) => updateDetail("branch", value, true)}
                placeholder="Kathmandu"
                value={String(details.branch ?? "")}
              />
              <PaymentSettingTextField
                autoCapitalize="characters"
                error={detailErrors?.swiftCode?.message}
                label="SWIFT Code (optional)"
                onBlur={field.onBlur}
                onChangeText={(value) =>
                  updateDetail("swiftCode", value, true)
                }
                placeholder="ABCDEFXX"
                value={String(details.swiftCode ?? "")}
              />
            </View>
          );
        }}
      />

      {detailsRootMessage ? (
        <Text className="text-xs leading-5 text-destructive">
          {detailsRootMessage}
        </Text>
      ) : null}

      <View className="mt-2 gap-5 rounded-3xl border border-[#303034] bg-[#19191c] p-5">
        <Text className="text-lg font-semibold text-white">Payment settings</Text>
        <Controller
          control={control}
          name="code"
          render={({ field }) => (
            <PaymentSettingTextField
              autoCapitalize="none"
              autoCorrect={false}
              error={errors.code?.message}
              label="Unique Code *"
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              placeholder={type === "esewa" ? "esewa" : "bank-transfer"}
              value={field.value ?? ""}
            />
          )}
        />
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Controller
              control={control}
              name="currency"
              render={({ field }) => (
                <PaymentSettingTextField
                  autoCapitalize="characters"
                  autoCorrect={false}
                  error={errors.currency?.message}
                  label="Currency *"
                  maxLength={3}
                  onBlur={field.onBlur}
                  onChangeText={field.onChange}
                  placeholder="NPR"
                  value={field.value ?? ""}
                />
              )}
            />
          </View>
          <View className="flex-1">
            <Controller
              control={control}
              name="sortOrder"
              render={({ field }) => (
                <PaymentSettingTextField
                  error={errors.sortOrder?.message as string | undefined}
                  keyboardType="number-pad"
                  label="Display Order"
                  onBlur={field.onBlur}
                  onChangeText={field.onChange}
                  placeholder="0"
                  value={field.value == null ? "" : String(field.value)}
                />
              )}
            />
          </View>
        </View>
        <View className="flex-row items-center justify-between rounded-2xl border border-[#35353a] bg-[#111113] px-4 py-4">
          <View className="flex-1 pr-4">
            <Text className="text-base font-semibold text-white">Enabled</Text>
            <Text className="mt-1 text-sm leading-5 text-[#aaa8b1]">
              Customers can choose this method at checkout.
            </Text>
          </View>
          <Controller
            control={control}
            name="isEnabled"
            render={({ field }) => (
              <Switch
                accessibilityLabel="Payment method enabled"
                onBlur={field.onBlur}
                onValueChange={field.onChange}
                trackColor={{ false: "#52525b", true: "#ad8ff5" }}
                value={Boolean(field.value)}
              />
            )}
          />
        </View>
      </View>
    </View>
  );
}
