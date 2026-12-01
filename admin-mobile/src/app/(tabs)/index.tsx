import { Link, Redirect } from "expo-router";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";
import { Text, View } from "react-native";

const SafeAreaView = styled(RNSafeAreaView);

export default function Index() {
  return (
    <SafeAreaView className="flex-1 bg-foreground">
      <View>
        <Text>Main Screen</Text>
      </View>
    </SafeAreaView>
  );
}
