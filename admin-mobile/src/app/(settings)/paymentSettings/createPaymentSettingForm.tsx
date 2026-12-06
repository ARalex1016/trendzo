import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import {
  FormProvider,
  useForm,
  useWatch,
  type FieldPath,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, X } from "@/constants/icons";

import usePaymentSettingsStore from "@/store/usePaymentSettingsStore";
import type { PaymentMethodType } from "@/types/paymentSettings/paymentSettings.types";
import {
  createAdminPaymentSettingSchema,
  type CreateAdminPaymentSettingInput,
  type CreateAdminPaymentSettingParsed,
} from "@/validations/admin-payment-settings.validation";
import CheckoutOptionsStep from "./steps/CheckoutOptionsStep";
import PaymentDetailsStep from "./steps/PaymentDetailsStep";
import PaymentMethodStep from "./steps/PaymentMethodStep";

interface CreatePaymentSettingFormProps {
  visible: boolean;
  onClose: () => void;
  onCreated: (displayName: string) => void;
}

const formSteps = [
  { label: "Type", fields: ["type", "displayName", "isEnabled"] },
  {
    label: "Details",
    fields: ["code", "currency", "sortOrder", "details"],
  },
  { label: "QR & Review", fields: ["qrCodeAltText", "instructions"] },
] satisfies {
  label: string;
  fields: FieldPath<CreateAdminPaymentSettingInput>[];
}[];

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function getImageMimeType(asset: ImagePicker.ImagePickerAsset) {
  if (asset.mimeType) return asset.mimeType;

  const fileName = asset.fileName ?? asset.uri;
  const extension = fileName.split(".").pop()?.toLowerCase();
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  return undefined;
}

export default function CreatePaymentSettingForm({
  visible,
  onClose,
  onCreated,
}: CreatePaymentSettingFormProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isCurrentStepValid, setIsCurrentStepValid] = useState(false);
  const [qrImage, setQrImage] = useState<ImagePicker.ImagePickerAsset | null>(
    null,
  );
  const createAdminPaymentSetting = usePaymentSettingsStore(
    (state) => state.createAdminPaymentSetting,
  );

  const methods = useForm<
    CreateAdminPaymentSettingInput,
    unknown,
    CreateAdminPaymentSettingParsed
  >({
    resolver: zodResolver(createAdminPaymentSettingSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    shouldUnregister: false,
    shouldFocusError: true,
    defaultValues: {
      type: "esewa",
      code: "esewa",
      displayName: "eSewa",
      currency: "NPR",
      isEnabled: true,
      sortOrder: "0",
      details: {},
    },
  });

  const {
    clearErrors,
    formState: { errors, isSubmitting },
    handleSubmit,
    reset,
    setError,
    setValue,
    trigger,
  } = methods;
  const watchedValues = useWatch({ control: methods.control });

  useEffect(() => {
    if (!visible) return;
    setCurrentStepIndex(0);
    setQrImage(null);
    clearErrors();
    reset({
      type: "esewa",
      code: "esewa",
      displayName: "eSewa",
      currency: "NPR",
      isEnabled: true,
      sortOrder: "0",
      details: {},
    });
  }, [clearErrors, reset, visible]);

  useEffect(() => {
    let isCurrent = true;
    setIsCurrentStepValid(false);

    void trigger(formSteps[currentStepIndex].fields).then((isValid) => {
      if (isCurrent) setIsCurrentStepValid(isValid);
    });

    return () => {
      isCurrent = false;
    };
  }, [currentStepIndex, trigger, watchedValues]);

  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === formSteps.length - 1;

  const changePaymentType = (type: PaymentMethodType) => {
    setValue("type", type, { shouldDirty: true, shouldValidate: true });
    setValue("code", type === "esewa" ? "esewa" : "bank-transfer", {
      shouldDirty: true,
    });
    setValue("displayName", type === "esewa" ? "eSewa" : "Bank Transfer", {
      shouldDirty: true,
    });
    setValue(
      "details",
      type === "esewa"
        ? {}
        : { bankName: "", accountName: "", accountNumber: "" },
      { shouldDirty: true, shouldValidate: true },
    );
    clearErrors();
  };

  const chooseQrImage = async () => {
    clearErrors("root.qrImage");

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError("root.qrImage", {
          type: "manual",
          message: "Allow photo library access to choose a QR image.",
        });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });
      if (result.canceled) return;

      const selectedImage = result.assets[0];
      if (!selectedImage) return;

      const mimeType = getImageMimeType(selectedImage);
      if (!mimeType || !allowedImageTypes.has(mimeType)) {
        setError("root.qrImage", {
          type: "manual",
          message: "Choose a JPG, PNG, or WebP image for the QR code.",
        });
        return;
      }
      if (selectedImage.fileSize && selectedImage.fileSize > 500 * 1024) {
        setError("root.qrImage", {
          type: "manual",
          message: "The QR image must be 500 KB or smaller.",
        });
        return;
      }

      setQrImage(selectedImage);
    } catch {
      setError("root.qrImage", {
        type: "manual",
        message: "Unable to open the photo library. Please try again.",
      });
    }
  };

  const removeQrImage = () => {
    setQrImage(null);
    setValue("qrCodeAltText", undefined, { shouldDirty: true });
    clearErrors("root.qrImage");
  };

  const goToNextStep = async () => {
    clearErrors("root.server");
    const isValid = await trigger(formSteps[currentStepIndex].fields, {
      shouldFocus: true,
    });
    if (isValid && !isLastStep) {
      setCurrentStepIndex((index) => index + 1);
    }
  };

  const submitPaymentSetting = async (
    data: CreateAdminPaymentSettingParsed,
  ) => {
    clearErrors("root.server");
    try {
      await createAdminPaymentSetting(data, qrImage);
      onCreated(data.displayName);
      reset();
      setQrImage(null);
      setCurrentStepIndex(0);
    } catch (error: unknown) {
      setError("root.server", {
        type: "server",
        message:
          error instanceof Error
            ? error.message
            : "Unable to create the payment setting. Please try again.",
      });
    }
  };

  const handlePrimaryAction = () => {
    if (!isCurrentStepValid || isSubmitting) return;
    if (isLastStep) {
      void handleSubmit(submitPaymentSetting)();
      return;
    }
    void goToNextStep();
  };

  const handleBack = () => {
    clearErrors("root.server");
    if (isFirstStep) {
      onClose();
      return;
    }
    setCurrentStepIndex((index) => index - 1);
  };

  const rootErrors = errors.root as
    | Record<string, { message?: string } | undefined>
    | undefined;
  const type = methods.watch("type");
  const reviewDetails = methods.getValues("details") as Record<string, unknown>;

  return (
    <Modal
      animationType="slide"
      onRequestClose={isSubmitting ? () => {} : onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View
        className="dark flex-1 justify-end"
        style={{ backgroundColor: "rgba(0,0,0,0.68)" }}
      >
        <Pressable
          accessibilityLabel="Close add payment method"
          className="absolute inset-0"
          disabled={isSubmitting}
          onPress={onClose}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          className="w-full"
          keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
          style={{ height: "88%", maxHeight: "92%" }}
        >
          <View
            className="overflow-hidden rounded-t-[36px] border border-[#303034] bg-[#141416]"
            style={{ flex: 1, maxHeight: "100%" }}
          >
            <SafeAreaView
              edges={["bottom"]}
              style={{ flex: 1, maxHeight: "100%" }}
            >
              <View className="px-5 pb-4 pt-3">
                <View className="mb-6 items-center">
                  <View className="h-1.5 w-12 rounded-full bg-[#55555a]" />
                </View>
                <View className="mb-6 flex-row items-center justify-between">
                  <Text className="text-xl font-semibold text-[#d4b8ff]">
                    Add payment method
                  </Text>
                  <Pressable
                    accessibilityLabel="Close form"
                    accessibilityRole="button"
                    className="h-10 w-10 items-center justify-center"
                    disabled={isSubmitting}
                    onPress={onClose}
                  >
                    <X color="#d5d5da" size={27} strokeWidth={1.7} />
                  </Pressable>
                </View>
                <View className="flex-row gap-2">
                  {formSteps.map((step, index) => {
                    const complete = index < currentStepIndex;
                    const active = index === currentStepIndex;
                    return (
                      <View className="flex-1" key={step.label}>
                        <View
                          className={`mb-3 h-1 rounded-full ${index <= currentStepIndex ? "bg-[#ad8ff5]" : "bg-[#39393e]"}`}
                        />
                        <Text
                          className={`text-sm ${active || complete ? "font-medium text-[#d9c6ff]" : "text-[#98989e]"}`}
                          numberOfLines={1}
                        >
                          {complete ? "✓" : `${index + 1}`} · {step.label}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              <FormProvider {...methods}>
                <ScrollView
                  className="flex-1 border-t border-[#2e2e33]"
                  contentContainerClassName="gap-6 px-5 pb-7 pt-6"
                  keyboardDismissMode="on-drag"
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  {currentStepIndex === 0 ? (
                    <View className="gap-2">
                      <Text className="text-3xl font-bold text-white">
                        Choose Payment Type
                      </Text>
                      <Text className="text-base leading-6 text-[#aaa8b1]">
                        Select how customers will send their payment.
                      </Text>
                      <View className="mt-5">
                        <PaymentMethodStep onTypeChange={changePaymentType} />
                      </View>
                    </View>
                  ) : currentStepIndex === 1 ? (
                    <PaymentDetailsStep />
                  ) : (
                    <View className="gap-6">
                      <View className="gap-1">
                        <Text className="text-3xl font-bold text-white">
                          QR Code & Review
                        </Text>
                        <Text className="text-base leading-6 text-[#aaa8b1]">
                          Add an optional QR image and check the details before
                          saving.
                        </Text>
                      </View>
                      <CheckoutOptionsStep
                        disabled={isSubmitting}
                        onChooseImage={chooseQrImage}
                        onRemoveImage={removeQrImage}
                        qrImage={qrImage}
                      />
                      <View className="gap-4 rounded-3xl border border-[#303034] bg-[#1c1c20] p-5">
                        <View className="flex-row items-center gap-4">
                          <View
                            className={`h-14 w-14 items-center justify-center rounded-2xl ${type === "esewa" ? "bg-[#1d3a2f]" : "bg-[#252c4d]"}`}
                          >
                            <Text className="text-2xl text-white">
                              {type === "esewa" ? "▣" : "♜"}
                            </Text>
                          </View>
                          <View className="flex-1">
                            <Text className="text-lg font-semibold text-white">
                              {methods.getValues("displayName")}
                            </Text>
                            <Text className="text-sm text-[#aaa8b1]">
                              {type === "esewa"
                                ? "Digital Wallet"
                                : "Bank Payment"}
                            </Text>
                          </View>
                        </View>
                        <View className="gap-2 border-t border-[#333338] pt-4">
                          <Text className="text-sm text-[#aaa8b1]">
                            Currency · {methods.getValues("currency")}
                          </Text>
                          <Text className="text-sm text-[#aaa8b1]">
                            Code · {methods.getValues("code")}
                          </Text>
                          <Text className="text-sm text-[#aaa8b1]">
                            Status ·{" "}
                            {methods.getValues("isEnabled")
                              ? "Enabled"
                              : "Disabled"}
                          </Text>
                          {type === "esewa" ? (
                            <>
                              <ReviewLine
                                label="eSewa ID"
                                value={String(reviewDetails.accountId ?? "")}
                              />
                              <ReviewLine
                                label="Account name"
                                value={String(reviewDetails.accountName ?? "")}
                              />
                              <ReviewLine
                                label="Merchant code"
                                value={String(reviewDetails.merchantCode ?? "")}
                              />
                            </>
                          ) : (
                            <>
                              <ReviewLine
                                label="Bank name"
                                value={String(reviewDetails.bankName ?? "")}
                              />
                              <ReviewLine
                                label="Account holder"
                                value={String(reviewDetails.accountName ?? "")}
                              />
                              <ReviewLine
                                label="Account number"
                                value={String(
                                  reviewDetails.accountNumber ?? "",
                                )}
                              />
                              <ReviewLine
                                label="Branch"
                                value={String(reviewDetails.branch ?? "")}
                              />
                            </>
                          )}
                        </View>
                      </View>
                    </View>
                  )}

                  {rootErrors?.server?.message ? (
                    <Text
                      accessibilityRole="alert"
                      className="rounded-2xl bg-[#3b2027] px-4 py-3 text-sm leading-5 text-[#ffb4ba]"
                    >
                      {rootErrors.server.message}
                    </Text>
                  ) : null}
                </ScrollView>

                <View className="flex-row gap-3 border-t border-[#303034] bg-[#141416] px-5 pb-3 pt-4">
                  {!isFirstStep ? (
                    <Pressable
                      accessibilityRole="button"
                      className="min-h-14 flex-row items-center justify-center gap-2 rounded-2xl border border-[#303034] px-4"
                      disabled={isSubmitting}
                      onPress={handleBack}
                    >
                      <ArrowLeft color="#f6f1ff" size={20} />
                      <Text className="text-base font-semibold text-white">
                        Back
                      </Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{
                      disabled: isSubmitting || !isCurrentStepValid,
                      busy: isSubmitting,
                    }}
                    className={`min-h-14 flex-1 flex-row items-center justify-center gap-3 rounded-2xl px-4 ${isSubmitting || !isCurrentStepValid ? "bg-[#38363d]" : "bg-[#ad8ff5] active:opacity-80"}`}
                    disabled={isSubmitting || !isCurrentStepValid}
                    onPress={handlePrimaryAction}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color="#211b2a" />
                    ) : (
                      <>
                        <Text
                          className={`text-base font-semibold ${isCurrentStepValid ? "text-[#17131e]" : "text-[#85818d]"}`}
                        >
                          {isLastStep ? "Create Payment Method" : "Continue"}
                        </Text>
                        {isLastStep ? (
                          <Check
                            color={isCurrentStepValid ? "#17131e" : "#85818d"}
                            size={20}
                          />
                        ) : (
                          <ArrowRight
                            color={isCurrentStepValid ? "#17131e" : "#85818d"}
                            size={20}
                          />
                        )}
                      </>
                    )}
                  </Pressable>
                </View>
              </FormProvider>
            </SafeAreaView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

function ReviewLine({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <View className="flex-row items-start justify-between gap-4">
      <Text className="flex-1 text-sm text-[#aaa8b1]">{label}</Text>
      <Text className="flex-1 text-right text-sm font-medium text-white">
        {value}
      </Text>
    </View>
  );
}
