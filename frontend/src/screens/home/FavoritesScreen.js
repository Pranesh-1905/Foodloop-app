import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Surface, Text, Card } from "react-native-paper";
import Toast from "react-native-toast-message";

import LoadingSpinner from "../../components/LoadingSpinner";
import FavoriteButton from "../../components/FavoriteButton";
import { colors } from "../../constants/theme";
import {
  fetchFavorites,
  removeFavorite,
  clearError,
  clearSuccessMessage,
} from "../../redux/restaurantSlice";

export default function FavoritesScreen({ navigation }) {
  const dispatch = useDispatch();
  const { favorites, loading, actionLoading, error, successMessage } = useSelector(
    (state) => state.restaurant
  );

  useEffect(() => {
    dispatch(fetchFavorites());
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchFavorites());
    }, [dispatch])
  );

  useEffect(() => {
    if (successMessage) {
      Toast.show({
        type: "success",
        text1: successMessage,
      });
      dispatch(clearSuccessMessage());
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

  const handleRemoveFavorite = (restaurantId) => {
    dispatch(removeFavorite(restaurantId));
  };

  const handleNavigateToRestaurant = (restaurantId) => {
    navigation.navigate("RestaurantProfile", { restaurantId });
  };

  if (loading && favorites.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Surface style={styles.emptyPanel} elevation={1}>
            <Text variant="titleMedium" style={styles.emptyTitle}>
              No Favorites Yet
            </Text>
            <Text style={styles.emptyText}>
              Add your favorite restaurants to view them here and get quick access to their menus!
            </Text>
          </Surface>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Card
              style={styles.card}
              mode="elevated"
              onPress={() => handleNavigateToRestaurant(item.restaurant?.id || item.restaurantId)}
            >
              <View style={styles.cardContent}>
                <View style={styles.cardInfo}>
                  <Text variant="titleMedium" numberOfLines={1} style={styles.restaurantName}>
                    {item.restaurant?.name || "Restaurant"}
                  </Text>
                  <Text style={styles.address} numberOfLines={2}>
                    {item.restaurant?.address || ""}
                  </Text>
                </View>
                <FavoriteButton
                  isFavorited={true}
                  onToggle={() => handleRemoveFavorite(item.restaurant?.id || item.restaurantId)}
                  loading={actionLoading}
                />
              </View>
            </Card>
          )}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text variant="headlineSmall" style={styles.title}>
                Favorite Restaurants
              </Text>
              <Text style={styles.subtitle}>{favorites.length} restaurant(s)</Text>
            </View>
          }
          refreshing={loading}
          onRefresh={() => dispatch(fetchFavorites())}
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
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: colors.surface,
  },
  cardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  restaurantName: {
    color: colors.text,
    fontWeight: "600",
  },
  address: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 4,
    lineHeight: 16,
  },
  rating: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 6,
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
