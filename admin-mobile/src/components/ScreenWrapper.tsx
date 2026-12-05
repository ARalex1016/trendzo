import type { PropsWithChildren } from "react";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";

const SafeAreaView = styled(RNSafeAreaView);

const ScreenWrapper = ({ children }: PropsWithChildren) => {
  return (
    <SafeAreaView className="flex-1 bg-background pl-3 pr-3 py-3">
      {children}
    </SafeAreaView>
  );
};

export default ScreenWrapper;
