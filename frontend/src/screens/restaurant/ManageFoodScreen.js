import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { Text, Chip, FAB } from "react-native-paper";
import Toast from "react-native-toast-message";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useFocusEffect } from "@react-navigation/native";

import { restaurantService } from "../../services/restaurantService";
import { foodService } from "../../services/foodService";
import { colors } from "../../constants/theme";
import { formatPrice, formatDateTime } from "../../utils/format";
import { getImageUrl } from "../../utils/image";
import LoadingSpinner from "../../components/LoadingSpinner";

export const ManageFoodScreen = ({ navigation }) => {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFoods = async () => {
    try {
      setLoading(true);
      const response = await foodService.listFoodItems({ limit: 50, mine: true });
      setFoods(response.data.data.foods || []);
    } catch (error) {
      // If the "mine" param isn't supported, try fetching all
      try {
        const response = await foodService.listFoodItems({ limit: 50 });
        setFoods(response.data.data.foods || []);
      } catch (err) {
        Toast.show({
          type: "error",
          text1: "Failed to load food items",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchFoods();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchFoods();
    setRefreshing(false);
  };

  const handleDeleteFood = (foodId, foodTitle) => {
    Alert.alert(
      "Delete Food Item",
      `Are you sure you want to delete "${foodTitle}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await restaurantService.deleteFood(foodId);
              Toast.show({
                type: "success",
                text1: "Food item deleted",
              });
              fetchFoods();
            } catch (error) {
              Toast.show({
                type: "error",
                text1: error.message || "Failed to delete",
              });
            }
          },
        },
      ]
    );
  };

  const FoodListItem = ({ item }) => {
    const imageUri = getImageUrl(item.imageUrl);
    const isExpired = new Date(item.expiryTime) <= new Date();

    return (
      <View style={[styles.foodCard, isExpired && styles.foodCardExpired]}>
        <View style={styles.foodRow}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.foodImage} />
          ) : (
            <View style={[styles.foodImage, styles.foodImagePlaceholder]}>
              <MaterialCommunityIcons name="food" size={24} color={colors.muted} />
            </View>
          )}
          <View style={styles.foodInfo}>
            <Text style={styles.foodTitle} numberOfLines={1}>{item.title}</Text>
            <View style={styles.foodMeta}>
              <Chip compact style={styles.categoryChip} textStyle={styles.categoryText}>
                {item.category}
              </Chip>
              {isExpired && (
                <Chip compact style={styles.expiredChip} textStyle={styles.expiredText}>
                  Expired
                </Chip>
              )}
            </View>
            <View style={styles.foodDetails}>
              <Text style={styles.foodPrice}>{formatPrice(item.discountedPrice)}</Text>
              <Text style={styles.foodQty}>Qty: {item.quantity}</Text>
            </View>
            <Text style={styles.foodExpiry}>
              Expires: {formatDateTime(item.expiryTime)}
            </Text>
          </View>
        </View>
        <View style={styles.foodActions}>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => handleDeleteFood(item.id, item.title)}
          >
            <MaterialCommunityIcons name="delete-outline" size={20} color={colors.danger} />
            <Text style={styles.deleteBtnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading && !refreshing) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={foods}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <FoodListItem item={item} />}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Your Food Items</Text>
            <Text style={styles.headerSubtitle}>{foods.length} item(s)</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="food-off" size={48} color={colors.muted} />
            <Text style={styles.emptyText}>No food items yet</Text>
            <Text style={styles.emptyHint}>Tap the + button to add your first listing</Text>
          </View>
        }
      />
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate("AddFood")}
        color="#fff"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
  },
  headerSubtitle: {
    color: colors.muted,
    marginTop: 4,
    fontSize: 13,
  },
  listContent: {
    paddingBottom: 80,
  },
  foodCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  foodCardExpired: {
    opacity: 0.6,
  },
  foodRow: {
    flexDirection: "row",
  },
  foodImage: {
    width: 72,
    height: 72,
    borderRadius: 10,
    marginRight: 14,
  },
  foodImagePlaceholder: {
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
  foodInfo: {
    flex: 1,
  },
  foodTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  foodMeta: {
    flexDirection: "row",
    gap: 6,
    marginTop: 6,
  },
  categoryChip: {
    backgroundColor: colors.primary + "15",
    height: 24,
  },
  categoryText: {
    fontSize: 11,
    color: colors.primary,
  },
  expiredChip: {
    backgroundColor: colors.danger + "15",
    height: 24,
  },
  expiredText: {
    fontSize: 11,
    color: colors.danger,
  },
  foodDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 6,
  },
  foodPrice: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.secondary,
  },
  foodQty: {
    fontSize: 12,
    color: colors.muted,
  },
  foodExpiry: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 4,
  },
  foodActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.muted + "15",
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.danger + "10",
  },
  deleteBtnText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    paddingTop: 60,
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: "600",
  },
  emptyHint: {
    fontSize: 13,
    color: colors.muted,
  },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
    borderRadius: 16,
  },
});

export default ManageFoodScreen;
