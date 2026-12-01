import { View, Text } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";

const SafeAreaView = styled(RNSafeAreaView);

const settings = () => {
  return (
    <SafeAreaView className="flex-1 bg-foreground">
      <View>
        <Text>settings</Text>
      </View>
    </SafeAreaView>
  );
};

export default settings;
