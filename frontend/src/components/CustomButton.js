import { StyleSheet } from "react-native";
import { Button } from "react-native-paper";

export default function CustomButton({
  children,
  mode = "contained",
  style,
  contentStyle,
  ...props
}) {
  return (
    <Button
      mode={mode}
      style={[styles.button, style]}
      contentStyle={[styles.content, contentStyle]}
      {...props}
    >
      {children}
    </Button>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    marginTop: 12,
  },
  content: {
    minHeight: 48,
  },
});
