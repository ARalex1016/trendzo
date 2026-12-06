import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  type ViewInstance,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  ArrowLeft,
  Check,
  CreditCard,
  MoreHorizontal,
  Pencil,
  Plus,
  Wallet,
  X,
  Landmark,
  Copy,
} from "@/constants/icons";

import ScreenWrapper from "@/components/ScreenWrapper";
import usePaymentSettingsStore from "@/store/usePaymentSettingsStore";
import type { IAdminPaymentSetting } from "@/types/paymentSettings/paymentSettings.types";
import CreatePaymentSettingForm from "./createPaymentSettingForm";

export default function PaymentSettingsScreen() {
  const [isCreateFormVisible, setIsCreateFormVisible] = useState(false);
  const [selectedQr, setSelectedQr] = useState<string | null>(null);
  const paymentSettings = usePaymentSettingsStore(
    (state) => state.paymentSettings,
  );
  const isLoading = usePaymentSettingsStore((state) => state.isLoading);
  const loadError = usePaymentSettingsStore((state) => state.loadError);
  const fetchAdminPaymentSettings = usePaymentSettingsStore(
    (state) => state.fetchAdminPaymentSettings,
  );
  const removeAdminPaymentSetting = usePaymentSettingsStore(
    (state) => state.removeAdminPaymentSetting,
  );

  const loadSettings = useCallback(() => {
    void fetchAdminPaymentSettings().catch(() => undefined);
  }, [fetchAdminPaymentSettings]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const activeCount = paymentSettings.filter(
    (setting) => setting.isEnabled,
  ).length;

  const handleCreated = (displayName: string) => {
    setIsCreateFormVisible(false);
    loadSettings();
    Alert.alert("Payment method created", `${displayName} is ready to use.`);
  };

  const handleRemove = async (paymentSettingId: string) => {
    try {
      await removeAdminPaymentSetting(paymentSettingId);
    } catch (error: unknown) {
      Alert.alert(
        "Unable to remove payment method",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  return (
    <View className="dark flex-1 bg-[#0f0f10]">
      <ScreenWrapper>
        <ScrollView
          className="flex-1"
          contentContainerClassName="pb-8"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Header */}
          <View className="flex-row items-center justify-between border-b border-[#262629] pb-4">
            <View className="flex-row items-center gap-3">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-[#ad8ff5]">
                <Text className="text-3xl font-bold text-[#17131e]">Z</Text>
              </View>

              <Text className="text-2xl font-extrabold tracking-tight text-white">
                trendzo<Text className="text-[#ad8ff5]">.</Text>
              </Text>
            </View>
            <View className="rounded-2xl border border-[#303034] bg-[#19191c] px-4 py-2">
              <Text className="text-sm font-bold tracking-[3px] text-[#c8c6cf]">
                ADMIN
              </Text>
            </View>
          </View>

          {/* Screen Header */}
          <View className="mt-6 flex-row items-center gap-4">
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              className="h-14 w-14 items-center justify-center rounded-3xl border border-[#303034] bg-[#19191c]"
              onPress={() => router.back()}
            >
              <ArrowLeft color="#f6f1ff" size={27} strokeWidth={1.8} />
            </Pressable>
            <View className="flex-1">
              <Text className="text-3xl font-bold tracking-tight text-white">
                Payment Methods
              </Text>
              <Text className="mt-1 text-base text-[#aaa8b1]">
                Manage customer payment options
              </Text>
            </View>
          </View>

          {/* Status Badge */}
          <View className="mt-7 flex-row rounded-3xl border border-[#443556] bg-[#211b2a] p-4">
            <View className="flex-1 flex-row items-center gap-3 pr-3">
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-[#35234c]">
                <CreditCard color="#c4a4ff" size={26} strokeWidth={1.8} />
              </View>

              <View className="flex-1">
                <Text className="text-3xl font-bold leading-9 text-white">
                  {paymentSettings.length}
                </Text>

                <Text
                  adjustsFontSizeToFit
                  className="text-base leading-6 text-[#aaa8b1]"
                  minimumFontScale={0.75}
                  numberOfLines={1}
                >
                  Total methods
                </Text>
              </View>
            </View>
            <View className="w-px bg-[#473d50]" />
            <View className="flex-1 flex-row items-center gap-3 pl-3">
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-[#1d3a2f]">
                <Check color="#9ce8bf" size={27} strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-3xl font-bold leading-9 text-white">
                  {activeCount}
                </Text>
                <Text
                  adjustsFontSizeToFit
                  className="text-base leading-6 text-[#aaa8b1]"
                  minimumFontScale={0.75}
                  numberOfLines={1}
                >
                  Active methods
                </Text>
              </View>
            </View>
          </View>

          {/* Add Payment Method Button */}
          <Pressable
            accessibilityRole="button"
            className="mt-4 min-h-16 flex-row items-center justify-center gap-3 rounded-3xl bg-[#ad8ff5] px-5 active:opacity-80"
            onPress={() => setIsCreateFormVisible(true)}
          >
            <Plus color="#17131e" size={26} strokeWidth={1.8} />
            <Text className="text-xl font-bold text-[#17131e]">
              Add Payment Method
            </Text>
          </Pressable>

          <View className="mb-4 mt-7 flex-row items-center justify-between">
            <Text className="text-xl font-bold text-white">
              Configured methods
            </Text>
            <View className="rounded-xl bg-[#1c1c20] px-3 py-2">
              <Text className="text-sm text-[#c8c6cf]">
                {paymentSettings.length}{" "}
                {paymentSettings.length === 1 ? "method" : "methods"}
              </Text>
            </View>
          </View>

          {isLoading && paymentSettings.length === 0 ? (
            <View className="items-center rounded-3xl border border-[#303034] bg-[#19191c] px-6 py-10">
              <ActivityIndicator color="#ad8ff5" size="large" />
              <Text className="mt-4 text-sm text-[#aaa8b1]">
                Loading payment methods…
              </Text>
            </View>
          ) : loadError && paymentSettings.length === 0 ? (
            <View className="rounded-3xl border border-[#443039] bg-[#21191d] p-5">
              <Text className="text-base font-semibold text-white">
                Couldn’t load payment methods
              </Text>
              <Text className="mt-2 text-sm leading-5 text-[#c8aeb4]">
                {loadError}
              </Text>
              <Pressable className="mt-4 self-start" onPress={loadSettings}>
                <Text className="font-semibold text-[#d3b6ff]">Try again</Text>
              </Pressable>
            </View>
          ) : paymentSettings.length === 0 ? (
            <View className="rounded-3xl border border-[#303034] bg-[#19191c] px-5 py-8">
              <Text className="text-base font-semibold text-white">
                No payment methods yet
              </Text>
              <Text className="mt-2 text-sm leading-5 text-[#aaa8b1]">
                Add a wallet or bank transfer option for customers.
              </Text>
            </View>
          ) : (
            <View className="gap-4">
              {paymentSettings.map((setting) => (
                <PaymentMethodCard
                  key={setting._id}
                  onRemove={handleRemove}
                  onViewQr={setSelectedQr}
                  setting={setting}
                />
              ))}
            </View>
          )}

          <Text className="mt-7 text-center text-sm text-[#85858d]">
            Payment settings · Changes apply to customer checkout
          </Text>
        </ScrollView>
      </ScreenWrapper>

      <CreatePaymentSettingForm
        onClose={() => setIsCreateFormVisible(false)}
        onCreated={handleCreated}
        visible={isCreateFormVisible}
      />

      <Modal
        animationType="fade"
        onRequestClose={() => setSelectedQr(null)}
        transparent
        visible={selectedQr !== null}
      >
        <View className="flex-1 items-center justify-center bg-black/90 px-6">
          <Pressable
            accessibilityLabel="Close QR code"
            className="absolute inset-0"
            onPress={() => setSelectedQr(null)}
          />
          <Pressable
            accessibilityRole="button"
            className="absolute right-6 top-14 z-10 h-12 w-12 items-center justify-center rounded-full bg-[#242428]"
            onPress={() => setSelectedQr(null)}
          >
            <X color="#ffffff" size={23} />
          </Pressable>
          {selectedQr ? (
            <Image
              accessibilityLabel="Payment QR code"
              className="h-80 w-80 rounded-3xl bg-white"
              resizeMode="contain"
              source={{ uri: selectedQr }}
            />
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

function StatusBadge({ isEnabled }: { isEnabled: boolean }) {
  return (
    <View
      className={`flex-row items-center gap-2 rounded-full px-3 py-2 ${isEnabled ? "bg-[#1c3b30]" : "bg-[#3a292c]"}`}
    >
      <View
        className={`h-2 w-2 rounded-full ${isEnabled ? "bg-[#9ce8bf]" : "bg-[#f29aa4]"}`}
      />
      <Text
        className={`text-sm font-semibold ${isEnabled ? "text-[#9ce8bf]" : "text-[#f29aa4]"}`}
      >
        {isEnabled ? "Active" : "Disabled"}
      </Text>
    </View>
  );
}

function PaymentMethodCard({
  setting,
  onRemove,
  onViewQr,
}: {
  setting: IAdminPaymentSetting;
  onRemove: (paymentSettingId: string) => Promise<void>;
  onViewQr: (url: string) => void;
}) {
  const [isOverflowMenuVisible, setIsOverflowMenuVisible] = useState(false);
  const [overflowMenuPosition, setOverflowMenuPosition] = useState({
    top: 0,
    left: 0,
  });
  const overflowButtonRef = useRef<ViewInstance>(null);
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isEsewa = setting.type === "esewa";
  const methodTitle = setting.displayName;
  const createdDate = new Date(setting.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const updatedDate = new Date(setting.updatedAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const openOverflowMenu = () => {
    overflowButtonRef.current?.measureInWindow((x, y, width) => {
      const menuWidth = 160;
      const menuHeight = 112;
      const left = Math.max(
        12,
        Math.min(x + width - menuWidth, windowWidth - menuWidth - 12),
      );

      setOverflowMenuPosition({
        top: Math.max(insets.top + 8, y - menuHeight / 1.5),
        left,
      });
      setIsOverflowMenuVisible(true);
    });
  };

  return (
    <View className="rounded-[30px] border border-[#303034] bg-[#19191c] p-4">
      <View className="flex-row items-center gap-3">
        <View
          className={`h-16 w-16 items-center justify-center rounded-3xl ${isEsewa ? "bg-[#1d3a2f]" : "bg-[#252c4d]"}`}
        >
          {isEsewa ? (
            <Wallet color="#89efb0" size={31} strokeWidth={1.8} />
          ) : (
            <Landmark color="#aab7ff" size={31} strokeWidth={1.8} />
          )}
        </View>
        <View className="flex-1">
          <Text className="text-xl font-bold text-white">{methodTitle}</Text>
          <Text className="mt-1 text-base text-[#aaa8b1]">
            {isEsewa ? "Digital Wallet" : "Bank Payment"}
          </Text>
        </View>
        <StatusBadge isEnabled={setting.isEnabled} />
      </View>

      <View className="mt-4 flex-row rounded-3xl bg-[#111113] p-4">
        <View className="flex-1 gap-3 pr-3">
          {setting.details ? (
            setting.type === "esewa" ? (
            <>
              {setting.details.accountId ? (
                <DetailLine
                  label="eSewa ID"
                  value={setting.details.accountId}
                />
              ) : null}
              {setting.details.accountName ? (
                <DetailLine
                  label="Account name"
                  value={setting.details.accountName}
                />
              ) : null}
              {setting.details.merchantCode ? (
                <DetailLine
                  label="Merchant code"
                  value={setting.details.merchantCode}
                />
              ) : null}
            </>
            ) : (
            <>
              <DetailLine label="Bank name" value={setting.details.bankName} />
              <DetailLine
                label="Account holder"
                value={setting.details.accountName}
              />
              <View>
                <Text className="text-sm text-[#aaa8b1]">Account number</Text>
                <View className="mt-1 flex-row items-center gap-2">
                  <Text className="flex-1 text-base font-semibold text-white">
                    {setting.details.accountNumber}
                  </Text>
                  <Copy color="#b9b8c0" size={18} />
                </View>
              </View>
              {setting.details.branch ? (
                <DetailLine label="Branch" value={setting.details.branch} />
              ) : null}
              {setting.details.swiftCode ? (
                <DetailLine
                  label="SWIFT code"
                  value={setting.details.swiftCode}
                />
              ) : null}
            </>
            )
          ) : (
            <Text className="text-sm text-[#aaa8b1]">
              Payment details unavailable
            </Text>
          )}
          <DetailLine label="Currency" value={setting.currency} />
        </View>
        {setting.qrCode?.url ? (
          <View className="items-center justify-start">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View QR code"
              className="overflow-hidden rounded-2xl bg-white p-1"
              onPress={() => onViewQr(setting.qrCode!.url)}
            >
              <Image
                accessibilityLabel={setting.qrCode.altText ?? "Payment QR code"}
                className="h-[74px] w-[74px]"
                resizeMode="contain"
                source={{ uri: setting.qrCode.url }}
              />
            </Pressable>
            <Pressable onPress={() => onViewQr(setting.qrCode!.url)}>
              <Text className="mt-2 text-sm font-medium text-[#c8a9ff]">
                View QR
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <View className="mt-3 flex-row gap-2 rounded-2xl bg-[#211b2a] px-4 py-3">
        <Text className="text-base text-[#cdb7f7]">ⓘ</Text>
        <Text className="flex-1 text-sm leading-5 text-[#c7c3cf]">
          {setting.instructions ??
            (isEsewa
              ? "Send the exact amount and use your order ID as the payment reference."
              : "Include your order ID in the transfer remarks.")}
        </Text>
      </View>

      <View className="my-4 h-px bg-[#303034]" />
      <View className="flex-row flex-wrap justify-between gap-y-1">
        <Text className="text-sm text-[#aaa8b1]">Created {createdDate}</Text>
        <Text className="text-sm text-[#aaa8b1]">Updated {updatedDate}</Text>
      </View>
      <View className="mt-4 flex-row gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: true }}
          className="min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-[#303034]"
          disabled
        >
          <Pencil color="#dedde4" size={18} />
          <Text className="text-base font-semibold text-white">Edit</Text>
        </Pressable>
        <View ref={overflowButtonRef} collapsable={false}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="More payment method actions"
            accessibilityState={{ expanded: isOverflowMenuVisible }}
            className="h-12 w-12 items-center justify-center rounded-2xl border border-[#303034]"
            onPress={openOverflowMenu}
          >
            <MoreHorizontal color="#dedde4" size={22} />
          </Pressable>
        </View>
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => setIsOverflowMenuVisible(false)}
        statusBarTranslucent
        transparent
        visible={isOverflowMenuVisible}
      >
        <View className="flex-1">
          <Pressable
            accessibilityLabel="Dismiss payment method actions"
            className="absolute inset-0"
            onPress={() => setIsOverflowMenuVisible(false)}
          />
          <View
            className="absolute w-40 rounded-2xl border border-[#3b3b40] bg-[#25252a] p-2"
            style={overflowMenuPosition}
          >
            <Pressable
              accessibilityRole="button"
              className="min-h-12 justify-center rounded-xl pl-4 pr-3 active:bg-[#34343a]"
              onPress={() => setIsOverflowMenuVisible(false)}
            >
              <Text className="text-base text-[#eeeef1]">
                {setting.isEnabled ? "Disable" : "Enable"}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              className="min-h-12 justify-center rounded-xl pl-4 pr-3 active:bg-[#34343a]"
              onPress={() => {
                setIsOverflowMenuVisible(false);
                void onRemove(setting._id);
              }}
            >
              <Text className="text-base text-[#e8a4ad]">Remove</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text className="text-sm text-[#aaa8b1]">{label}</Text>
      <Text className="mt-1 text-base font-semibold text-white">{value}</Text>
    </View>
  );
}
