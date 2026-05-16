import { StyleSheet, View } from "react-native";
import { ActivityIndicator } from "react-native-paper";

export default function LoadingSpinner({ size = "large" }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
});
