import { View, Text } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";

const SafeAreaView = styled(RNSafeAreaView);

const user = () => {
  return (
    <SafeAreaView className="flex-1 bg-foreground">
      <View>
        <Text>user</Text>
      </View>
    </SafeAreaView>
  );
};

export default user;
