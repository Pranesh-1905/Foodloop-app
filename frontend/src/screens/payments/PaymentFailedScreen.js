import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import Animated, { FadeInDown, BounceIn } from "react-native-reanimated";

import CustomButton from "../../components/CustomButton";
import { colors } from "../../constants/theme";

export default function PaymentFailedScreen({ navigation, route }) {
  // If we came from checkout, we can allow retry
  const params = route.params || {};

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Animated.View entering={BounceIn.delay(300).duration(800)} style={styles.iconContainer}>
          <MaterialCommunityIcons name="close-circle" size={100} color="#F44336" />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(600).duration(500)}>
          <Text style={styles.title}>Payment Failed</Text>
          <Text style={styles.subtitle}>
            We couldn't process your payment. Please try again or use a different payment method.
          </Text>
        </Animated.View>
      </View>

      <Animated.View entering={FadeInDown.delay(800).duration(500)} style={styles.buttonContainer}>
        {params.foodId ? (
          <CustomButton onPress={() => navigation.replace("Checkout", params)}>
            Retry Payment
          </CustomButton>
        ) : null}
        <CustomButton mode="outlined" onPress={() => navigation.navigate("Home")}>
          Cancel
        </CustomButton>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  iconContainer: {
    marginBottom: 24,
    backgroundColor: "#fff",
    borderRadius: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    color: colors.text,
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  buttonContainer: {
    padding: 24,
    paddingBottom: 40,
    gap: 12,
  },
});
