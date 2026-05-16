import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Surface, Text } from "react-native-paper";

import OrderCard from "../../components/OrderCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import { colors } from "../../constants/theme";
import { fetchOrderHistory, clearError } from "../../redux/orderSlice";
import Toast from "react-native-toast-message";

export default function OrderHistoryScreen({ navigation }) {
  const dispatch = useDispatch();
  const { orders, loading, error, successMessage } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchOrderHistory());
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchOrderHistory());
    }, [dispatch])
  );

  useEffect(() => {
    if (successMessage) {
      Toast.show({
        type: "success",
        text1: successMessage,
      });
    }
  }, [successMessage]);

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

  const handleOrderPress = (orderId) => {
    navigation.navigate("OrderDetails", { orderId });
  };

  if (loading && orders.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      {orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Surface style={styles.emptyPanel} elevation={1}>
            <Text variant="titleMedium" style={styles.emptyTitle}>
              No Orders Yet
            </Text>
            <Text style={styles.emptyText}>
              You haven't made any reservations. Browse available food and reserve your first meal!
            </Text>
          </Surface>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <OrderCard order={item} onPress={() => handleOrderPress(item.id)} />
            </View>
          )}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text variant="headlineSmall" style={styles.title}>
                Order History
              </Text>
              <Text style={styles.subtitle}>{orders.length} order(s)</Text>
            </View>
          }
          refreshing={loading}
          onRefresh={() => dispatch(fetchOrderHistory())}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  cardWrapper: {
    paddingHorizontal: 16,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontWeight: "900",
    color: colors.text,
  },
  subtitle: {
    color: colors.muted,
    marginTop: 4,
    fontSize: 12,
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  emptyPanel: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
  },
  emptyTitle: {
    color: colors.text,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  emptyText: {
    color: colors.muted,
    textAlign: "center",
    lineHeight: 20,
  },
});
