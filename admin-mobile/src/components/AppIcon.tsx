import { Home, User, Settings, FileText, Download } from "lucide-react-native";

const icons = {
  home: Home,
  user: User,
  settings: Settings,
  file: FileText,
  download: Download,
};

type IconName = keyof typeof icons;

type AppIconProps = {
  name: IconName;
  size?: number;
  color?: string;
};

export default function AppIcon({
  name,
  size = 24,
  color = "#000000",
}: AppIconProps) {
  const IconComponent = icons[name];

  return <IconComponent size={size} color={color} strokeWidth={2} />;
}
