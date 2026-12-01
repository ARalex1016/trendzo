import { Redirect, Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image, View } from "react-native";
import clsx from "clsx";
import useAuthStore from "@/store/useAuthStore";
import { tabs } from "../../../constants/data";
import { LucideIcon } from "lucide-react-native";

// Constants
import { components, colors } from "../../../constants/theme";

type TabIconProps = {
  focused: boolean;
  icon: LucideIcon;
  title: string;
};

const TabIcon = ({ focused, icon, title }: TabIconProps) => {
  const Icon = icon;

  return (
    <View className="size-12 items-center justify-center">
      <View
        className={clsx(
          "size-12 items-center justify-center rounded-full",
          focused ? "bg-foreground" : "bg-transparent",
        )}
      >
        <Icon className="size-6" color={focused ? "#ab45ff" : "#ffffff"} />
      </View>
    </View>
  );
};

export default function TabsLayout() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const insets = useSafeAreaInsets();
  const tabBar = components.tabBar;

  if (!isAuthenticated || !user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute",
          bottom: Math.max(insets.bottom, tabBar.horizontalInset),
          height: tabBar.height,
          marginHorizontal: tabBar.horizontalInset,
          borderRadius: tabBar.radius,
          backgroundColor: colors.primary,
          borderTopWidth: 0,
          elevation: 0,
        },
        tabBarItemStyle: {
          paddingVertical: tabBar.height / 2 - tabBar.iconFrame / 1.6,
        },
        tabBarIconStyle: {
          width: tabBar.iconFrame,
          height: tabBar.iconFrame,
          alignItems: "center",
        },
      }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;

        return (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: ({ focused }) => (
                <TabIcon focused={focused} icon={tab.icon} title={tab.title} />
              ),
            }}
          />
        );
      })}
    </Tabs>
  );
}
