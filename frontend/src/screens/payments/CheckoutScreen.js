import React, { useEffect } from "react";
import { StyleSheet, View, ScrollView } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Surface, Text, Divider } from "react-native-paper";
import { useStripe } from "@stripe/stripe-react-native";
import Toast from "react-native-toast-message";

import CustomButton from "../../components/CustomButton";
import { colors } from "../../constants/theme";
import { formatPrice } from "../../utils/format";
import { createPaymentOrderThunk, verifyPaymentThunk } from "../../redux/paymentSlice";

export default function CheckoutScreen({ navigation, route }) {
  const { foodId, quantity, title, price, restaurantName } = route.params;
  const dispatch = useDispatch();
  const { paymentLoading, currentPaymentIntent } = useSelector((state) => state.payments);
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const totalPrice = price * quantity;
  const taxesAndFees = totalPrice * 0.05; // 5% flat fee
  const finalAmount = totalPrice + taxesAndFees;

  const handlePayment = async () => {
    try {
      // 1. Create order and get client secret from backend
      const intent = await dispatch(
        createPaymentOrderThunk({
          foodItemId: foodId,
          quantity: quantity,
        })
      ).unwrap();

      // 2. Initialize Payment Sheet
      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: "FoodLoop",
        paymentIntentClientSecret: intent.clientSecret,
        allowsDelayedPaymentMethods: false,
        defaultBillingDetails: {
          name: "Test User",
        },
      });

      if (initError) {
        throw new Error(initError.message);
      }

      // 3. Present Payment Sheet
      const { error: presentError } = await presentPaymentSheet();

      if (presentError) {
        if (presentError.code === "Canceled") {
          return; // User canceled the sheet
        }
        throw new Error(presentError.message);
      }

      // 4. Verify Payment with backend
      await dispatch(
        verifyPaymentThunk({
          paymentIntentId: intent.paymentIntentId,
          orderPayload: { foodItemId: foodId, quantity },
        })
      ).unwrap();

      // Success
      navigation.replace("PaymentSuccess");
    } catch (error) {
      console.error(error);
      Toast.show({ type: "error", text1: "Payment failed", text2: error.message || "Something went wrong" });
      navigation.replace("PaymentFailed", route.params);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Surface style={styles.card} elevation={2}>
        <Text variant="titleLarge" style={styles.header}>Order Summary</Text>
        
        <View style={styles.row}>
          <View style={styles.flex1}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{restaurantName}</Text>
          </View>
          <Text style={styles.price}>{formatPrice(price)} x {quantity}</Text>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.label}>Subtotal</Text>
          <Text style={styles.value}>{formatPrice(totalPrice)}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Taxes & Fees</Text>
          <Text style={styles.value}>{formatPrice(taxesAndFees)}</Text>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.totalLabel}>Total to Pay</Text>
          <Text style={styles.totalValue}>{formatPrice(finalAmount)}</Text>
        </View>

      </Surface>

      <Surface style={styles.infoCard} elevation={1}>
        <Text style={styles.infoText}>
          🔒 Payments are securely processed by Stripe. Test mode is active.
        </Text>
      </Surface>

      <CustomButton
        onPress={handlePayment}
        loading={paymentLoading}
        disabled={paymentLoading}
        style={styles.payButton}
      >
        Pay {formatPrice(finalAmount)}
      </CustomButton>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
  },
  card: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  header: {
    fontWeight: "800",
    color: colors.text,
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 8,
  },
  flex1: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  price: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  divider: {
    marginVertical: 12,
  },
  label: {
    fontSize: 14,
    color: colors.muted,
  },
  value: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.primary,
  },
  infoCard: {
    backgroundColor: "#F1F8E9",
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#C5E1A5",
  },
  infoText: {
    fontSize: 13,
    color: "#33691E",
    textAlign: "center",
    lineHeight: 20,
  },
  payButton: {
    marginTop: 10,
  },
});
