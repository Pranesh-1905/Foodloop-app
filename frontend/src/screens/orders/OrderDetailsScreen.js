import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Button, Divider, Surface, Text } from "react-native-paper";
import Toast from "react-native-toast-message";

import QRCodeDisplay from "../../components/QRCodeDisplay";
import LoadingSpinner from "../../components/LoadingSpinner";
import CustomButton from "../../components/CustomButton";
import { colors } from "../../constants/theme";
import {
  fetchOrderById,
  clearSelectedOrder,
  cancelOrderThunk,
  confirmPickupThunk,
  clearError,
  clearSuccessMessage,
} from "../../redux/orderSlice";
import { formatDateTime, formatPrice } from "../../utils/format";

const getStatusColor = (status) => {
  switch (status) {
    case "PENDING":
      return "#FF9800";
    case "CONFIRMED":
      return colors.primary;
    case "PICKED_UP":
      return "#4CAF50";
    case "CANCELLED":
      return colors.danger;
    default:
      return colors.muted;
  }
};

const getStatusLabel = (status) => {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "CONFIRMED":
      return "Confirmed";
    case "PICKED_UP":
      return "Picked Up";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
};

export default function OrderDetailsScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { orderId } = route.params;
  const { selectedOrder: order, detailLoading, actionLoading, error, successMessage } = useSelector(
    (state) => state.orders
  );
  const { user } = useSelector((state) => state.auth);
  const [showQRCode, setShowQRCode] = useState(false);

  useEffect(() => {
    dispatch(fetchOrderById(orderId));

    return () => {
      dispatch(clearSelectedOrder());
    };
  }, [dispatch, orderId]);

  useEffect(() => {
    if (successMessage) {
      Toast.show({
        type: "success",
        text1: successMessage,
      });
      dispatch(clearSuccessMessage());
      // Refresh order details
      dispatch(fetchOrderById(orderId));
    }
  }, [successMessage, dispatch, orderId]);

  useEffect(() => {
    if (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error,
      });
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleCancelOrder = () => {
    dispatch(cancelOrderThunk(orderId));
  };

  const handleConfirmPickup = () => {
    navigation.navigate("QRScanner", { orderId });
  };

  if (detailLoading || !order) {
    return <LoadingSpinner />;
  }

  const food = order.foodItem;
  const statusColor = getStatusColor(order.status);
  const statusLabel = getStatusLabel(order.status);
  const canCancel = order.status === "PENDING" || order.status === "CONFIRMED";
  const isRestaurant = user?.role === "RESTAURANT";
  const qrValue = order.qrCode || orderId;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Status Section */}
      <View style={styles.statusSection}>
        <Surface style={[styles.statusCard, { borderLeftColor: statusColor }]} elevation={2}>
          <View style={styles.statusContent}>
            <Text style={styles.statusLabel}>Order Status</Text>
            <View style={styles.statusBadge}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={styles.statusText}>{statusLabel}</Text>
            </View>
          </View>
        </Surface>
      </View>

      {/* QR Code Section */}
      {(order.status !== "CANCELLED" && (showQRCode || order.status === "PICKED_UP")) && (
        <View style={styles.qrSection}>
          <QRCodeDisplay value={qrValue} size={180} title="Your Order QR Code" />
          <Text style={styles.qrInstructions}>
            Scan this code at the restaurant counter for pickup verification
          </Text>
        </View>
      )}

      {/* Order Info Section */}
      <Surface style={styles.panel} elevation={1}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Order Details
        </Text>

        <View style={styles.detailRow}>
          <Text style={styles.label}>Order ID</Text>
          <Text style={styles.value}>{order.id}</Text>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.label}>Food Item</Text>
          <Text style={styles.value}>{food?.title || "N/A"}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.label}>Restaurant</Text>
          <Text style={styles.value}>{food?.restaurant?.name || "N/A"}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.label}>Quantity</Text>
          <Text style={styles.value}>{order.quantity || 1}</Text>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.label}>Price per Unit</Text>
          <Text style={styles.value}>{formatPrice(food?.discountedPrice || 0)}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.totalLabel}>Total Price</Text>
          <Text style={styles.totalValue}>{formatPrice(order.totalPrice || 0)}</Text>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.label}>Order Date</Text>
          <Text style={styles.value}>{formatDateTime(order.createdAt)}</Text>
        </View>

        {order.pickupTime && (
          <View style={styles.detailRow}>
            <Text style={styles.label}>Pickup Time</Text>
            <Text style={styles.value}>{formatDateTime(order.pickupTime)}</Text>
          </View>
        )}
      </Surface>

      {/* Pickup Instructions */}
      <Surface style={styles.panel} elevation={1}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Pickup Instructions
        </Text>
        <View style={styles.instructionBox}>
          <Text style={styles.instructionText}>
            {order.pickupInstructions ||
              "Please arrive during the pickup time window. Show the QR code to the restaurant staff for verification."}
          </Text>
        </View>
      </Surface>

      {/* Action Buttons */}
      <View style={styles.buttonSection}>
        {!showQRCode && order.status !== "PICKED_UP" && order.status !== "CANCELLED" && (
          <CustomButton
            onPress={() => setShowQRCode(true)}
            mode="outlined"
            loading={false}
          >
            Show QR Code
          </CustomButton>
        )}

        {canCancel && !isRestaurant && (
          <CustomButton
            onPress={handleCancelOrder}
            mode="outlined"
            loading={actionLoading}
            disabled={actionLoading}
          >
            Cancel Order
          </CustomButton>
        )}

        {isRestaurant && (order.status === "PENDING" || order.status === "CONFIRMED") && (
          <CustomButton
            onPress={handleConfirmPickup}
            loading={actionLoading}
            disabled={actionLoading}
          >
            Scan QR to Confirm Pickup
          </CustomButton>
        )}

        <CustomButton
          onPress={() => navigation.goBack()}
          mode="text"
        >
          Go Back
        </CustomButton>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    paddingBottom: 24,
  },
  statusSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  statusCard: {
    backgroundColor: colors.surface,
    borderLeftWidth: 4,
    borderRadius: 8,
    padding: 16,
  },
  statusContent: {
    alignItems: "flex-start",
  },
  statusLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    borderRadius: 4,
    height: 8,
    marginRight: 8,
    width: 8,
  },
  statusText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  qrSection: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  qrInstructions: {
    textAlign: "center",
    color: colors.muted,
    fontSize: 12,
    marginTop: 8,
    fontStyle: "italic",
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    margin: 16,
    marginBottom: 12,
    padding: 16,
  },
  sectionTitle: {
    fontWeight: "700",
    color: colors.text,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "500",
  },
  value: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "500",
    textAlign: "right",
    flex: 1,
    marginLeft: 12,
  },
  totalLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  totalValue: {
    color: colors.secondary,
    fontSize: 16,
    fontWeight: "800",
  },
  divider: {
    marginVertical: 12,
  },
  instructionBox: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
  },
  instructionText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 20,
  },
  buttonSection: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
});
