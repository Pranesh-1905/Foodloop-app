import { StyleSheet } from "react-native";
import { TextInput } from "react-native-paper";

export default function CustomInput({ style, ...props }) {
  return <TextInput mode="outlined" style={[styles.input, style]} {...props} />;
}

const styles = StyleSheet.create({
  input: {
    marginBottom: 12,
  },
});
