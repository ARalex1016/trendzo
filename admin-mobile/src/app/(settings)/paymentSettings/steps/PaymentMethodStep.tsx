import { Controller, useFormContext } from "react-hook-form";
import { Pressable, Switch, Text, View } from "react-native";
import { Landmark, Wallet } from "@/constants/icons";

import type { PaymentMethodType } from "@/types/paymentSettings/paymentSettings.types";
import type { CreateAdminPaymentSettingInput } from "@/validations/admin-payment-settings.validation";
import PaymentSettingTextField from "./PaymentSettingTextField";

interface PaymentMethodStepProps {
  onTypeChange: (type: PaymentMethodType) => void;
}

export default function PaymentMethodStep({
  onTypeChange,
}: PaymentMethodStepProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext<CreateAdminPaymentSettingInput>();

  return (
    <View className="gap-5">
      <View className="gap-4">
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <View className="gap-3">
              {([
                ["esewa", "eSewa", "Pay with eSewa"],
                ["bank_transfer", "Bank transfer", "Direct bank payment"],
              ] as const).map(([value, title, description]) => {
                const selected = field.value === value;

                return (
                  <Pressable
                    key={value}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    className={`min-h-24 flex-row items-center gap-4 rounded-3xl border px-4 py-4 ${selected ? "border-[#ad8ff5] bg-[#211b2a]" : "border-[#303034] bg-[#1c1c20]"}`}
                    onPress={() => onTypeChange(value)}
                  >
                    <View className={`h-16 w-16 items-center justify-center rounded-2xl ${value === "esewa" ? "bg-[#1d3a2f]" : "bg-[#252c4d]"}`}>
                      {value === "esewa" ? (
                        <Wallet color="#89efb0" size={30} strokeWidth={1.8} />
                      ) : (
                        <Landmark color="#aab7ff" size={30} strokeWidth={1.8} />
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-lg font-semibold text-white">{title}</Text>
                      <Text className="mt-1 text-base leading-6 text-[#aaa8b1]">{description}</Text>
                    </View>
                    <View className={`h-6 w-6 items-center justify-center rounded-full border-2 ${selected ? "border-[#ad8ff5] bg-[#ad8ff5]" : "border-[#85858b]"}`}>
                      {selected ? <Text className="text-xs font-bold text-[#17151d]">✓</Text> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        />
        {errors.type?.message ? <Text className="text-xs text-destructive">{errors.type.message}</Text> : null}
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
            placeholder="eSewa"
            value={field.value ?? ""}
          />
        )}
      />

      <Controller
        control={control}
        name="isEnabled"
        render={({ field }) => (
          <View className="flex-row items-center justify-between rounded-2xl border border-[#35353a] bg-[#19191c] px-4 py-4">
            <View className="flex-1 pr-4">
              <Text className="text-base font-semibold text-white">Enabled</Text>
              <Text className="mt-1 text-sm leading-5 text-[#aaa8b1]">
                Customers can choose this method at checkout.
              </Text>
            </View>
            <Switch
              accessibilityLabel="Payment method enabled"
              onBlur={field.onBlur}
              onValueChange={field.onChange}
              trackColor={{ false: "#52525b", true: "#ad8ff5" }}
              value={Boolean(field.value)}
            />
          </View>
        )}
      />
    </View>
  );
}
