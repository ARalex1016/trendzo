import { View, Text, Pressable } from "react-native";
import { Link } from "expo-router";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";

import { CreditCard } from "lucide-react-native";

const SafeAreaView = styled(RNSafeAreaView);

const settings = () => {
  return (
    <SafeAreaView className="flex-1 bg-foreground pl-3 pr-3">
      <View className="mb-3">
        <Text className="text-3xl font-medium text-center">Settings</Text>
      </View>

      <View className="bg-amber-400 rounded-xl flex flex-row gap-x-3 items-center pl-3 pr-3 py-3">
        <CreditCard className="" />

        <Link
          href="/paymentSettings/paymentSettings"
          className="text-lg font-medium"
        >
          Payment Settings
        </Link>
      </View>
    </SafeAreaView>
  );
};

export default settings;
