import { Link, Redirect } from "expo-router";
import { Text, View } from "react-native";

export default function Index() {
  return (
    <View className="mt-24">
      <Text>Main Screen</Text>

      <Link href="/(auth)/login">Go Back to Login</Link>
    </View>
  );
}
