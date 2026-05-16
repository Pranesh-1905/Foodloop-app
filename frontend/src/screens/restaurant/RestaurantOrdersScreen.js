import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { Text, ActivityIndicator, Chip } from "react-native-paper";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from "react-redux";

import { orderService } from "../../services/orderService";
import { formatPrice, formatDateTime } from "../../utils/format";

export const RestaurantOrdersScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderService.getRestaurantOrders({
        status: selectedStatus,
      });
      setOrders(response.data.data.orders || []);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: error.message || "Failed to load orders",
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [selectedStatus]);

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
        return "#FF9800";
      case "CONFIRMED":
        return "#2196F3";
      case "PICKED_UP":
        return "#4CAF50";
      case "CANCELLED":
        return "#F44336";
      default:
        return "#999";
    }
  };

  const OrderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate("OrderDetails", { orderId: item.id })}
    >
      <View style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <Text style={styles.foodTitle}>{item.foodItem?.title}</Text>
          <Chip
            style={{ backgroundColor: getStatusColor(item.status) }}
            textStyle={{ color: "#fff" }}
          >
            {item.status}
          </Chip>
        </View>

        <View style={styles.orderDetails}>
          <Text style={styles.detail}>
            <Text style={styles.label}>Customer:</Text> {item.user?.name}
          </Text>
          <Text style={styles.detail}>
            <Text style={styles.label}>Phone:</Text> {item.user?.phone}
          </Text>
          <Text style={styles.detail}>
            <Text style={styles.label}>Quantity:</Text> {item.quantity}
          </Text>
          <Text style={styles.detail}>
            <Text style={styles.label}>Total:</Text> {formatPrice(item.totalPrice)}
          </Text>
          <Text style={styles.detail}>
            <Text style={styles.label}>Order Time:</Text>{" "}
            {formatDateTime(item.createdAt)}
          </Text>
        </View>

        {item.status === "CONFIRMED" && (
          <View style={styles.qrSection}>
            <Text style={styles.qrLabel}>QR Code:</Text>
            <Text style={styles.qrCode}>{item.qrCode?.substring(0, 20)}...</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterSection}>
        <Chip
          selected={selectedStatus === null}
          onPress={() => setSelectedStatus(null)}
          style={styles.filterChip}
        >
          All Orders
        </Chip>
        <Chip
          selected={selectedStatus === "PENDING"}
          onPress={() => setSelectedStatus("PENDING")}
          style={styles.filterChip}
        >
          Pending
        </Chip>
        <Chip
          selected={selectedStatus === "CONFIRMED"}
          onPress={() => setSelectedStatus("CONFIRMED")}
          style={styles.filterChip}
        >
          Confirmed
        </Chip>
        <Chip
          selected={selectedStatus === "PICKED_UP"}
          onPress={() => setSelectedStatus("PICKED_UP")}
          style={styles.filterChip}
        >
          Picked Up
        </Chip>
      </View>

      <FlatList
        data={orders}
        renderItem={({ item }) => <OrderItem item={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              No orders {selectedStatus ? `with status "${selectedStatus}"` : ""}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  filterSection: {
    flexDirection: "row",
    padding: 12,
    paddingHorizontal: 8,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  filterChip: {
    marginHorizontal: 4,
  },
  listContent: {
    padding: 8,
  },
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    marginHorizontal: 8,
    marginVertical: 8,
    padding: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 8,
  },
  foodTitle: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  orderDetails: {
    marginVertical: 8,
  },
  detail: {
    fontSize: 13,
    color: "#333",
    marginVertical: 4,
  },
  label: {
    fontWeight: "600",
    color: "#333",
  },
  qrSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  qrLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
    marginBottom: 4,
  },
  qrCode: {
    fontSize: 11,
    color: "#999",
    fontFamily: "monospace",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
});

export default RestaurantOrdersScreen;
