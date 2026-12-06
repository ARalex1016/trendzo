import { Text, TextInput, View, type TextInputProps } from "react-native";

interface PaymentSettingTextFieldProps extends TextInputProps {
  label: string;
  error?: string;
}

export default function PaymentSettingTextField({
  label,
  error,
  ...inputProps
}: PaymentSettingTextFieldProps) {
  return (
    <View className="gap-2">
      <Text className="text-sm font-medium text-foreground">{label}</Text>
      <TextInput
        {...inputProps}
        className={`min-h-12 rounded-xl border bg-card pl-4 pr-4 py-3 text-base text-card-foreground ${error ? "border-destructive" : "border-input"} ${inputProps.multiline ? "min-h-24" : ""}`}
        placeholderTextColor="#8b8b91"
      />
      {error ? (
        <Text className="text-xs leading-5 text-destructive">{error}</Text>
      ) : null}
    </View>
  );
}
