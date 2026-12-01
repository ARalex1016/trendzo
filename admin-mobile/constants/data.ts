import {
  Home,
  User,
  Settings,
  Activity,
  type LucideIcon,
} from "lucide-react-native";

interface AppTab {
  name: string;
  title: string;
  icon: LucideIcon;
}

export const tabs: AppTab[] = [
  { name: "index", title: "Home", icon: Home },
  { name: "user", title: "User", icon: User },
  { name: "activity", title: "Activity", icon: Activity },
  { name: "settings", title: "Settings", icon: Settings },
];
