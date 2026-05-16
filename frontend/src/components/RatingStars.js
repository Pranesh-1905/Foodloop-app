import { StyleSheet, View } from "react-native";
import { IconButton, Text } from "react-native-paper";

import { colors } from "../constants/theme";

export default function RatingStars({
  rating = 0,
  onRatingChange,
  size = 28,
  interactive = false,
  showLabel = true,
}) {
  const handleStarPress = (star) => {
    if (interactive && onRatingChange) {
      onRatingChange(rating === star ? 0 : star);
    }
  };

  const getStarColor = (starIndex) => {
    if (starIndex <= Math.floor(rating)) {
      return colors.secondary;
    }
    if (starIndex - rating < 1 && rating % 1 !== 0) {
      return colors.secondary;
    }
    return colors.muted + "40";
  };

  return (
    <View style={styles.container}>
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <IconButton
            key={star}
            icon="star"
            size={size}
            iconColor={getStarColor(star)}
            onPress={() => handleStarPress(star)}
            disabled={!interactive}
            style={styles.star}
          />
        ))}
      </View>
      {showLabel && (
        <Text style={styles.ratingText}>
          {rating > 0 ? `${rating.toFixed(1)} / 5.0` : "Not rated"}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  starsContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  star: {
    margin: -8,
  },
  ratingText: {
    marginTop: 4,
    color: colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
});
