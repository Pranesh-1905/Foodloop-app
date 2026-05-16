import { useEffect, useState } from "react";
import { FlatList, Image, StyleSheet, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Card, Divider, Text, TextInput, Button } from "react-native-paper";
import Toast from "react-native-toast-message";

import FoodCard from "../../components/FoodCard";
import FavoriteButton from "../../components/FavoriteButton";
import RatingStars from "../../components/RatingStars";
import ReviewCard from "../../components/ReviewCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import CustomButton from "../../components/CustomButton";
import { colors } from "../../constants/theme";
import {
  clearSelectedRestaurant,
  fetchRestaurantById,
  fetchFavorites,
  addFavorite,
  removeFavorite,
  fetchRestaurantReviews,
  addRestaurantReview,
  clearError,
  clearSuccessMessage,
  checkIfFavorited,
} from "../../redux/restaurantSlice";
import { getImageUrl } from "../../utils/image";

export default function RestaurantProfileScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { restaurantId } = route.params;
  const {
    selectedRestaurant: restaurant,
    loading,
    error,
    isFavorited,
    favorites,
    reviews,
    reviewsLoading,
    actionLoading,
    successMessage,
  } = useSelector((state) => state.restaurant);

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    dispatch(fetchRestaurantById(restaurantId));
    dispatch(fetchRestaurantReviews(restaurantId));
    dispatch(fetchFavorites());

    return () => {
      dispatch(clearSelectedRestaurant());
    };
  }, [dispatch, restaurantId]);

  useEffect(() => {
    if (favorites.length > 0) {
      dispatch(checkIfFavorited());
    }
  }, [favorites, dispatch]);

  useEffect(() => {
    if (successMessage) {
      Toast.show({
        type: "success",
        text1: successMessage,
      });
      dispatch(clearSuccessMessage());
      // Clear review form on success
      if (successMessage.includes("Review")) {
        setReviewRating(0);
        setReviewComment("");
        setShowReviewForm(false);
      }
    }
  }, [successMessage, dispatch]);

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

  const handleToggleFavorite = () => {
    if (isFavorited) {
      dispatch(removeFavorite(restaurantId));
    } else {
      dispatch(addFavorite(restaurantId));
    }
  };

  const handleSubmitReview = () => {
    if (reviewRating === 0) {
      Toast.show({
        type: "error",
        text1: "Please select a rating",
      });
      return;
    }

    if (!reviewComment.trim()) {
      Toast.show({
        type: "error",
        text1: "Please write a comment",
      });
      return;
    }

    dispatch(
      addRestaurantReview({
        restaurantId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      })
    );
  };

  if (loading || !restaurant) {
    return error ? (
      <View style={styles.center}>
        <Text>{error}</Text>
      </View>
    ) : (
      <LoadingSpinner />
    );
  }

  const imageUri = getImageUrl(restaurant.imageUrl);
  const foods = restaurant.foodItems || [];
  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={foods}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.heroImage} />
          ) : (
            <View style={[styles.heroImage, styles.placeholder]}>
              <Text style={styles.placeholderText}>FoodLoop</Text>
            </View>
          )}

          {/* Restaurant Info Card */}
          <Card style={styles.profileCard}>
            <Card.Content>
              <View style={styles.titleRow}>
                <View style={styles.titleColumn}>
                  <Text variant="headlineSmall" style={styles.title}>
                    {restaurant.name}
                  </Text>
                  <Text style={styles.description}>
                    {restaurant.description || "Surplus food partner"}
                  </Text>
                </View>
                <FavoriteButton
                  isFavorited={isFavorited}
                  onToggle={handleToggleFavorite}
                  loading={actionLoading}
                  size={28}
                />
              </View>

              <Text style={styles.address}>{restaurant.address}</Text>

              {/* Rating Section */}
              <View style={styles.ratingSection}>
                <View style={styles.ratingInfo}>
                  <Text style={styles.ratingLabel}>Rating</Text>
                  <View style={styles.ratingDisplay}>
                    <Text style={styles.ratingValue}>{averageRating}</Text>
                    <Text style={styles.ratingMax}>/5.0</Text>
                  </View>
                  <Text style={styles.reviewCountLabel}>
                    ({reviews.length} reviews)
                  </Text>
                </View>
                <View style={styles.ratingStarsContainer}>
                  <RatingStars rating={parseFloat(averageRating)} size={20} showLabel={false} />
                </View>
              </View>
            </Card.Content>
          </Card>

          <Divider style={styles.divider} />

          {/* Reviews Section */}
          <View>
            <View style={styles.reviewsHeader}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Reviews
              </Text>
              <Button
                mode="text"
                compact
                onPress={() => setShowReviewForm(!showReviewForm)}
              >
                {showReviewForm ? "Cancel" : "Add Review"}
              </Button>
            </View>

            {/* Add Review Form */}
            {showReviewForm && (
              <Card style={styles.reviewFormCard}>
                <Card.Content style={styles.reviewFormContent}>
                  <Text variant="titleSmall" style={styles.formTitle}>
                    Share your experience
                  </Text>

                  <View style={styles.formSection}>
                    <Text style={styles.formLabel}>Your Rating</Text>
                    <RatingStars
                      rating={reviewRating}
                      onRatingChange={setReviewRating}
                      interactive={true}
                      size={28}
                      showLabel={true}
                    />
                  </View>

                  <View style={styles.formSection}>
                    <Text style={styles.formLabel}>Your Comment</Text>
                    <TextInput
                      mode="outlined"
                      placeholder="Share your thoughts about this restaurant..."
                      value={reviewComment}
                      onChangeText={setReviewComment}
                      multiline={true}
                      numberOfLines={4}
                      style={styles.commentInput}
                    />
                  </View>

                  <CustomButton
                    onPress={handleSubmitReview}
                    loading={actionLoading}
                    disabled={actionLoading}
                  >
                    Post Review
                  </CustomButton>
                </Card.Content>
              </Card>
            )}

            {/* Reviews List */}
            {reviewsLoading ? (
              <LoadingSpinner />
            ) : reviews.length > 0 ? (
              <View>
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </View>
            ) : (
              <Text style={styles.noReviews}>No reviews yet. Be the first to review!</Text>
            )}
          </View>

          <Divider style={styles.divider} />
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Available listings
          </Text>
        </View>
      }
      ListEmptyComponent={
        <Text style={styles.empty}>This restaurant has no active listings.</Text>
      }
      renderItem={({ item }) => (
        <FoodCard
          food={{ ...item, restaurant }}
          onPress={() => navigation.navigate("FoodDetails", { foodId: item.id })}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  address: {
    color: colors.muted,
    marginTop: 10,
  },
  center: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  commentInput: {
    backgroundColor: colors.background,
    minHeight: 100,
  },
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    padding: 16,
  },
  description: {
    color: colors.muted,
    marginTop: 6,
  },
  divider: {
    marginVertical: 18,
  },
  empty: {
    color: colors.muted,
    marginTop: 18,
    textAlign: "center",
  },
  formLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  formSection: {
    marginBottom: 16,
  },
  formTitle: {
    color: colors.text,
    fontWeight: "600",
    marginBottom: 12,
  },
  heroImage: {
    aspectRatio: 16 / 9,
    borderRadius: 8,
    marginBottom: 14,
    width: "100%",
  },
  noReviews: {
    color: colors.muted,
    marginVertical: 16,
    textAlign: "center",
  },
  placeholder: {
    alignItems: "center",
    backgroundColor: "#DDEEE6",
    justifyContent: "center",
  },
  placeholderText: {
    color: colors.primary,
    fontWeight: "900",
  },
  profileCard: {
    borderRadius: 8,
  },
  ratingDisplay: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  ratingInfo: {
    alignItems: "center",
  },
  ratingLabel: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 4,
  },
  ratingMax: {
    color: colors.muted,
    fontSize: 12,
    marginLeft: 2,
  },
  ratingSection: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.primary + "10",
  },
  ratingStarsContainer: {
    justifyContent: "center",
  },
  ratingValue: {
    color: colors.secondary,
    fontSize: 28,
    fontWeight: "900",
  },
  reviewCountLabel: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  reviewFormCard: {
    backgroundColor: colors.surface,
    marginBottom: 16,
  },
  reviewFormContent: {
    paddingVertical: 16,
  },
  reviewsHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontWeight: "900",
    marginBottom: 12,
  },
  title: {
    fontWeight: "900",
  },
  titleColumn: {
    flex: 1,
  },
  titleRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
