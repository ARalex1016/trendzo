import { Controller, useFormContext } from "react-hook-form";
import { Image, Pressable, Text, View } from "react-native";
import { ImageUp } from "lucide-react-native";
import type { ImagePickerAsset } from "expo-image-picker";

import type { CreateAdminPaymentSettingInput } from "@/validations/admin-payment-settings.validation";
import PaymentSettingTextField from "./PaymentSettingTextField";

interface CheckoutOptionsStepProps {
  qrImage: ImagePickerAsset | null;
  disabled: boolean;
  onChooseImage: () => void;
  onRemoveImage: () => void;
}

export default function CheckoutOptionsStep({
  qrImage,
  disabled,
  onChooseImage,
  onRemoveImage,
}: CheckoutOptionsStepProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext<CreateAdminPaymentSettingInput>();
  const rootErrors = errors.root as
    | Record<string, { message?: string } | undefined>
    | undefined;

  return (
    <View className="gap-5">
      <View className="gap-3 rounded-3xl border border-dashed border-[#5a476f] bg-[#211b2a] p-5">
        {qrImage ? (
          <>
            <View className="flex-row items-center gap-4">
              <Image
                accessibilityLabel="Selected QR code preview"
                className="h-24 w-24 rounded-2xl bg-white"
                resizeMode="contain"
                source={{ uri: qrImage.uri }}
              />
              <View className="flex-1 gap-1">
                <Text className="text-lg font-semibold text-white">
                  Payment QR code
                </Text>
                <Text className="text-sm leading-5 text-[#aaa8b1]">
                  Optional · one image from your gallery
                </Text>
              </View>
            </View>
            <View className="flex-row gap-3">
              <Pressable
                className="min-h-12 flex-1 items-center justify-center rounded-2xl border border-[#3b3544] px-3"
                disabled={disabled}
                onPress={onChooseImage}
              >
                <Text className="text-sm font-semibold text-white">
                  Replace image
                </Text>
              </Pressable>
              <Pressable
                className="min-h-12 flex-1 items-center justify-center rounded-2xl border border-[#3b3544] px-3"
                disabled={disabled}
                onPress={onRemoveImage}
              >
                <Text className="text-sm font-semibold text-white">
                  Remove image
                </Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text className="text-lg font-semibold text-white">
              Payment QR code
            </Text>
            <Text className="text-sm leading-5 text-[#aaa8b1]">
              Optional · one image from your gallery
            </Text>
            <Pressable
              accessibilityRole="button"
              className="mt-1 min-h-14 flex-row items-center justify-center gap-3 self-start rounded-2xl border border-[#3b3544] px-5"
              disabled={disabled}
              onPress={onChooseImage}
            >
              <ImageUp color="#f6f1ff" size={21} />
              <Text className="text-base font-semibold text-white">
                Upload image
              </Text>
            </Pressable>
          </>
        )}
        {rootErrors?.qrImage?.message ? (
          <Text className="text-sm leading-5 text-[#ff858c]">
            {rootErrors.qrImage.message}
          </Text>
        ) : null}
      </View>

      {qrImage ? (
        <Controller
          control={control}
          name="qrCodeAltText"
          render={({ field }) => (
            <PaymentSettingTextField
              editable={!disabled}
              error={errors.qrCodeAltText?.message}
              label="Image description (optional)"
              onBlur={field.onBlur}
              onChangeText={(value) =>
                field.onChange(value.trim() === "" ? undefined : value)
              }
              placeholder="Scan to pay with this method"
              value={field.value ?? ""}
            />
          )}
        />
      ) : null}

      <Controller
        control={control}
        name="instructions"
        render={({ field }) => (
          <PaymentSettingTextField
            editable={!disabled}
            error={errors.instructions?.message}
            label="Payment instructions (optional)"
            multiline
            onBlur={field.onBlur}
            onChangeText={(value) =>
              field.onChange(value.trim() === "" ? undefined : value)
            }
            placeholder="Tell customers how to complete the payment."
            textAlignVertical="top"
            value={field.value ?? ""}
          />
        )}
      />
    </View>
  );
}
