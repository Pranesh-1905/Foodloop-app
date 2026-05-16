import { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Chip, Divider, Surface, Text, IconButton } from "react-native-paper";
import Toast from "react-native-toast-message";

import CustomButton from "../../components/CustomButton";
import LoadingSpinner from "../../components/LoadingSpinner";
import { colors } from "../../constants/theme";
import {
  clearSelectedFood,
  fetchFoodItemById,
} from "../../redux/foodSlice";
import {
  createOrder,
  clearError,
  clearSuccessMessage,
} from "../../redux/orderSlice";
import {
  formatDateTime,
  formatPrice,
  formatTimeRange,
  getDiscountPercentage,
} from "../../utils/format";
import { getImageUrl } from "../../utils/image";

export default function FoodDetailsScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { foodId } = route.params;
  const { selectedFood: food, detailLoading } = useSelector((state) => state.food);
  const { actionLoading, error, successMessage } = useSelector((state) => state.orders);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    dispatch(fetchFoodItemById(foodId));

    return () => {
      dispatch(clearSelectedFood());
    };
  }, [dispatch, foodId]);

  useEffect(() => {
    if (successMessage) {
      Toast.show({
        type: "success",
        text1: successMessage,
      });
      dispatch(clearSuccessMessage());
      // Navigate to order details after successful creation
      setTimeout(() => {
        navigation.navigate("Orders");
      }, 500);
    }
  }, [successMessage, dispatch, navigation]);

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

  const handleReserveFood = () => {
    if (!food) return;

    navigation.navigate("Checkout", {
      foodId: food.id,
      quantity: quantity,
      title: food.title,
      price: food.discountedPrice,
      restaurantName: food.restaurant?.name,
    });
  };

  const incrementQuantity = () => {
    if (quantity < (food?.quantity || 1)) {
      setQuantity(quantity + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  if (detailLoading || !food) {
    return <LoadingSpinner />;
  }

  const imageUri = getImageUrl(food?.imageUrl);
  const discount = getDiscountPercentage(food?.originalPrice, food?.discountedPrice);
  const totalPrice = (food?.discountedPrice || 0) * quantity;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.heroImage} />
      ) : (
        <View style={[styles.heroImage, styles.placeholder]}>
          <Text style={styles.placeholderText}>FoodLoop</Text>
        </View>
      )}

      <Surface style={styles.panel} elevation={1}>
        <View style={styles.titleRow}>
          <View style={styles.titleColumn}>
            <Text variant="headlineSmall" style={styles.title}>
              {food?.title}
            </Text>
            <Text style={styles.restaurantName}>{food?.restaurant?.name}</Text>
          </View>
          <Chip compact>{food?.category}</Chip>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.originalPrice}>{formatPrice(food?.originalPrice)}</Text>
          <Text style={styles.discountedPrice}>{formatPrice(food?.discountedPrice)}</Text>
          {discount > 0 ? <Text style={styles.discount}>{discount}% off</Text> : null}
        </View>

        <Divider style={styles.divider} />

        <View style={styles.infoGrid}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Quantity left</Text>
            <Text style={styles.infoValue}>{food?.quantity}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Expires</Text>
            <Text style={styles.infoValue}>{formatDateTime(food?.expiryTime)}</Text>
          </View>
        </View>

        <View style={styles.pickupBox}>
          <Text style={styles.infoLabel}>Pickup window</Text>
          <Text style={styles.infoValue}>
            {formatTimeRange(food?.pickupStart, food?.pickupEnd)}
          </Text>
        </View>
      </Surface>

      {/* Description Panel */}
      {food?.description ? (
        <Surface style={styles.panel} elevation={1}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            About this food
          </Text>
          <Text style={styles.description}>{food?.description}</Text>
        </Surface>
      ) : null}

      <Surface style={styles.panel} elevation={1}>
        <CustomButton
          mode="outlined"
          onPress={() =>
            navigation.navigate("RestaurantProfile", {
              restaurantId: food?.restaurant?.id,
            })
          }
        >
          View restaurant
        </CustomButton>

        <Divider style={styles.divider} />

        {/* Quantity Selector */}
        <View style={styles.quantitySection}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Select Quantity
          </Text>
          <View style={styles.quantityControl}>
            <IconButton
              icon="minus"
              size={24}
              onPress={decrementQuantity}
              disabled={quantity <= 1}
            />
            <View style={styles.quantityDisplay}>
              <Text style={styles.quantityText}>{quantity}</Text>
            </View>
            <IconButton
              icon="plus"
              size={24}
              onPress={incrementQuantity}
              disabled={quantity >= (food?.quantity || 1)}
            />
          </View>
        </View>

        {/* Price Summary */}
        <Surface style={styles.priceSummary} elevation={0}>
          <View style={styles.priceSummaryRow}>
            <Text style={styles.priceLabel}>Unit Price:</Text>
            <Text style={styles.priceValue}>{formatPrice(food.discountedPrice)}</Text>
          </View>
          <View style={styles.priceSummaryRow}>
            <Text style={styles.priceLabel}>Quantity:</Text>
            <Text style={styles.priceValue}>{quantity}</Text>
          </View>
          <Divider style={styles.priceSummaryDivider} />
          <View style={styles.priceSummaryRow}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>{formatPrice(totalPrice)}</Text>
          </View>
        </Surface>

        <CustomButton
          onPress={handleReserveFood}
          loading={actionLoading}
          disabled={actionLoading || quantity <= 0}
        >
          Reserve Food - {formatPrice(totalPrice)}
        </CustomButton>
      </Surface>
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
  description: {
    color: colors.muted,
    lineHeight: 21,
  },
  discount: {
    color: colors.secondary,
    fontWeight: "800",
  },
  discountedPrice: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: "900",
  },
  divider: {
    marginVertical: 18,
  },
  heroImage: {
    aspectRatio: 1.2,
    width: "100%",
  },
  infoBox: {
    backgroundColor: colors.background,
    borderRadius: 8,
    flex: 1,
    padding: 12,
  },
  infoGrid: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  infoLabel: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 4,
  },
  infoValue: {
    color: colors.text,
    fontWeight: "800",
  },
  originalPrice: {
    color: colors.muted,
    textDecorationLine: "line-through",
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    margin: 16,
    padding: 16,
  },
  pickupBox: {
    backgroundColor: colors.background,
    borderRadius: 8,
    marginTop: 10,
    padding: 12,
  },
  placeholder: {
    alignItems: "center",
    backgroundColor: "#DDEEE6",
    justifyContent: "center",
  },
  placeholderText: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: "900",
  },
  priceRow: {
    alignItems: "baseline",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
  },
  restaurantName: {
    color: colors.muted,
    marginTop: 4,
  },
  sectionTitle: {
    fontWeight: "800",
    marginBottom: 8,
  },
  title: {
    fontWeight: "900",
  },
  titleColumn: {
    flex: 1,
    paddingRight: 12,
  },
  titleRow: {
    alignItems: "flex-start",
    flexDirection: "row",
  },
  quantitySection: {
    marginVertical: 12,
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    marginBottom: 8,
  },
  quantityDisplay: {
    backgroundColor: colors.background,
    borderRadius: 8,
    minWidth: 60,
    alignItems: "center",
    paddingVertical: 12,
  },
  quantityText: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },
  priceSummary: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  priceSummaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 6,
  },
  priceSummaryDivider: {
    marginVertical: 8,
  },
  priceLabel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "500",
  },
  priceValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "500",
  },
  totalLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  totalValue: {
    color: colors.secondary,
    fontSize: 16,
    fontWeight: "800",
  },
});
