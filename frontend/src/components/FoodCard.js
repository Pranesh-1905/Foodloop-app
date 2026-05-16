import { Image, Pressable, StyleSheet, View } from "react-native";
import { Card, Chip, Text } from "react-native-paper";

import { colors } from "../constants/theme";
import {
  formatDateTime,
  formatPrice,
  formatTimeRange,
  getDiscountPercentage,
} from "../utils/format";
import { getImageUrl } from "../utils/image";

export default function FoodCard({ food, onPress }) {
  const imageUri = getImageUrl(food.imageUrl);
  const discount = getDiscountPercentage(food.originalPrice, food.discountedPrice);

  return (
    <Pressable onPress={onPress}>
      <Card style={styles.card} mode="elevated">
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Text style={styles.placeholderText}>FoodLoop</Text>
          </View>
        )}
        <Card.Content style={styles.content}>
          <View style={styles.topRow}>
            <Chip compact style={styles.category}>
              {food.category}
            </Chip>
            {discount > 0 ? <Text style={styles.discount}>{discount}% off</Text> : null}
          </View>
          <Text variant="titleMedium" numberOfLines={1} style={styles.title}>
            {food.title}
          </Text>
          <Text style={styles.restaurant} numberOfLines={1}>
            {food.restaurant?.name || "Restaurant"}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.originalPrice}>{formatPrice(food.originalPrice)}</Text>
            <Text style={styles.discountedPrice}>{formatPrice(food.discountedPrice)}</Text>
          </View>
          <Text style={styles.meta}>Expires {formatDateTime(food.expiryTime)}</Text>
          <Text style={styles.meta}>Pickup {formatTimeRange(food.pickupStart, food.pickupEnd)}</Text>
        </Card.Content>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    marginBottom: 14,
    overflow: "hidden",
  },
  category: {
    borderRadius: 8,
  },
  content: {
    paddingTop: 12,
  },
  discount: {
    color: colors.secondary,
    fontWeight: "800",
  },
  discountedPrice: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: "800",
  },
  image: {
    aspectRatio: 16 / 9,
    width: "100%",
  },
  meta: {
    color: colors.muted,
    marginTop: 4,
  },
  originalPrice: {
    color: colors.muted,
    textDecorationLine: "line-through",
  },
  placeholder: {
    alignItems: "center",
    backgroundColor: "#DDEEE6",
    justifyContent: "center",
  },
  placeholderText: {
    color: colors.primary,
    fontWeight: "800",
  },
  priceRow: {
    alignItems: "baseline",
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  restaurant: {
    color: colors.muted,
    marginTop: 4,
  },
  title: {
    fontWeight: "800",
    marginTop: 10,
  },
  topRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
