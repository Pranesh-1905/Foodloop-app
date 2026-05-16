import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

import LoadingSpinner from "../../components/LoadingSpinner";
import { colors } from "../../constants/theme";

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text variant="headlineLarge" style={styles.title}>
        FoodLoop
      </Text>
      <LoadingSpinner />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
    padding: 24,
  },
  title: {
    color: colors.primary,
    fontWeight: "700",
    marginTop: 96,
    textAlign: "center",
  },
});
