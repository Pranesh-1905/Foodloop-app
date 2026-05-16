import { StyleSheet, View } from "react-native";
import { Card, Chip, Text } from "react-native-paper";

import { colors } from "../constants/theme";
import { formatDateTime, formatPrice } from "../utils/format";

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

export default function OrderCard({ order, onPress }) {
  const statusColor = getStatusColor(order.status);
  const statusLabel = getStatusLabel(order.status);
  const food = order.foodItem;

  return (
    <Card style={styles.card} mode="elevated" onPress={onPress}>
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleSection}>
            <Text variant="titleMedium" numberOfLines={1} style={styles.foodName}>
              {food?.title || "Food Item"}
            </Text>
            <Text style={styles.orderId}>Order ID: {order.id?.slice(-6)}</Text>
          </View>
          <Chip
            style={[styles.statusChip, { backgroundColor: statusColor }]}
            textStyle={{ color: "#FFFFFF" }}
          >
            {statusLabel}
          </Chip>
        </View>

        <View style={styles.detailsRow}>
          <Text style={styles.label}>Restaurant:</Text>
          <Text style={styles.value}>{food?.restaurant?.name || "N/A"}</Text>
        </View>

        <View style={styles.detailsRow}>
          <Text style={styles.label}>Quantity:</Text>
          <Text style={styles.value}>{order.quantity || 1}</Text>
        </View>

        <View style={styles.detailsRow}>
          <Text style={styles.label}>Price:</Text>
          <Text style={styles.priceValue}>{formatPrice(order.totalPrice || 0)}</Text>
        </View>

        <View style={styles.detailsRow}>
          <Text style={styles.label}>Order Date:</Text>
          <Text style={styles.value}>{formatDateTime(order.createdAt)}</Text>
        </View>

        {order.pickupTime && (
          <View style={styles.detailsRow}>
            <Text style={styles.label}>Pickup:</Text>
            <Text style={styles.value}>{formatDateTime(order.pickupTime)}</Text>
          </View>
        )}

        {order.notes && (
          <View style={styles.notesSection}>
            <Text style={styles.notesLabel}>Notes:</Text>
            <Text style={styles.notesText} numberOfLines={2}>
              {order.notes}
            </Text>
          </View>
        )}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 0,
    marginBottom: 12,
    backgroundColor: colors.surface,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  content: {
    paddingVertical: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  titleSection: {
    flex: 1,
    marginRight: 8,
  },
  foodName: {
    color: colors.text,
    fontWeight: "600",
  },
  orderId: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 4,
  },
  statusChip: {
    minWidth: 100,
    justifyContent: "center",
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "500",
  },
  value: {
    color: colors.text,
    fontSize: 12,
    textAlign: "right",
  },
  priceValue: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: "600",
    textAlign: "right",
  },
  notesSection: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.primary + "10",
  },
  notesLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "500",
    marginBottom: 4,
  },
  notesText: {
    color: colors.text,
    fontSize: 11,
  },
});
