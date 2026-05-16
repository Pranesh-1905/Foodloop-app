import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Surface, Text } from "react-native-paper";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import Animated, { FadeInDown, BounceIn } from "react-native-reanimated";

import CustomButton from "../../components/CustomButton";
import { colors } from "../../constants/theme";

export default function PaymentSuccessScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Animated.View entering={BounceIn.delay(300).duration(800)} style={styles.iconContainer}>
          <MaterialCommunityIcons name="check-circle" size={100} color="#4CAF50" />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(600).duration(500)}>
          <Text style={styles.title}>Payment Successful!</Text>
          <Text style={styles.subtitle}>
            Your reservation has been confirmed. The restaurant is preparing your food.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(800).duration(500)} style={styles.cardContainer}>
          <Surface style={styles.card} elevation={2}>
            <View style={styles.row}>
              <MaterialCommunityIcons name="qrcode-scan" size={24} color={colors.primary} />
              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>Ready for Pickup</Text>
                <Text style={styles.cardDesc}>Show your QR code at the counter</Text>
              </View>
            </View>
          </Surface>
        </Animated.View>
      </View>

      <Animated.View entering={FadeInDown.delay(1000).duration(500)} style={styles.buttonContainer}>
        <CustomButton onPress={() => navigation.navigate("Orders")}>
          View My Orders
        </CustomButton>
        <CustomButton mode="text" onPress={() => navigation.navigate("Home")}>
          Back to Home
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
    shadowColor: "#4CAF50",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 5,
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
  cardContainer: {
    width: "100%",
    marginTop: 40,
  },
  card: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardText: {
    marginLeft: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  cardDesc: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 4,
  },
  buttonContainer: {
    padding: 24,
    paddingBottom: 40,
    gap: 12,
  },
});
