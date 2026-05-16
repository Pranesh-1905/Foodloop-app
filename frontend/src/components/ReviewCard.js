import { StyleSheet, View } from "react-native";
import { Card, Text, Divider } from "react-native-paper";

import RatingStars from "./RatingStars";
import { colors } from "../constants/theme";
import { formatDateTime } from "../utils/format";

export default function ReviewCard({ review }) {
  return (
    <Card style={styles.card} mode="elevated">
      <Card.Content style={styles.content}>
        {/* Header with user and rating */}
        <View style={styles.header}>
          <View style={styles.userInfo}>
            <Text variant="titleSmall" style={styles.userName}>
              {review.userId?.name || "Anonymous User"}
            </Text>
            <Text style={styles.date}>{formatDateTime(review.createdAt)}</Text>
          </View>
          <View style={styles.ratingBadge}>
            <RatingStars rating={review.rating} size={16} showLabel={false} />
          </View>
        </View>

        <Divider style={styles.divider} />

        {/* Review text */}
        <Text style={styles.reviewText} numberOfLines={undefined}>
          {review.comment || "No comment provided"}
        </Text>

        {/* Optional: Reply section */}
        {review.reply && (
          <>
            <Divider style={styles.replyDivider} />
            <View style={styles.replySection}>
              <Text style={styles.replyLabel}>Restaurant Reply:</Text>
              <Text style={styles.replyText}>{review.reply}</Text>
            </View>
          </>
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
  },
  content: {
    paddingVertical: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  userInfo: {
    flex: 1,
    marginRight: 12,
  },
  userName: {
    color: colors.text,
    fontWeight: "600",
  },
  date: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 2,
  },
  ratingBadge: {
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  divider: {
    marginVertical: 8,
  },
  reviewText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  replyDivider: {
    marginVertical: 8,
  },
  replySection: {
    backgroundColor: colors.background,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
    borderRadius: 4,
    paddingLeft: 12,
    paddingVertical: 8,
  },
  replyLabel: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  replyText: {
    color: colors.text,
    fontSize: 12,
    lineHeight: 18,
  },
});
