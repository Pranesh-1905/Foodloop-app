import { useCallback, useEffect, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Menu, Text } from "react-native-paper";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import CategoryFilter from "../../components/CategoryFilter";
import CustomButton from "../../components/CustomButton";
import FoodCard from "../../components/FoodCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import SearchBar from "../../components/SearchBar";
import { colors } from "../../constants/theme";
import { logoutUser } from "../../redux/authSlice";
import {
  fetchFoodItems,
  setFoodFilters,
} from "../../redux/foodSlice";

const sortOptions = [
  { label: "Newest", sortBy: "createdAt", sortOrder: "desc" },
  { label: "Price low to high", sortBy: "price", sortOrder: "asc" },
  { label: "Price high to low", sortBy: "price", sortOrder: "desc" },
];

const ActionButton = ({ icon, label, onPress, color }) => (
  <TouchableOpacity style={styles.actionBtn} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.actionIconWrap, { backgroundColor: (color || colors.primary) + "15" }]}>
      <MaterialCommunityIcons name={icon} size={22} color={color || colors.primary} />
    </View>
    <Text style={styles.actionLabel}>{label}</Text>
  </TouchableOpacity>
);

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { foods, filters, loading, error } = useSelector((state) => state.food);
  const [searchText, setSearchText] = useState(filters.keyword);
  const [sortMenuVisible, setSortMenuVisible] = useState(false);

  const loadFoods = useCallback(
    (nextFilters = filters) => {
      dispatch(fetchFoodItems({ ...nextFilters, limit: 20 }));
    },
    [dispatch, filters]
  );

  useEffect(() => {
    loadFoods();
  }, [loadFoods]);

  const applyFilters = (nextFilters) => {
    const mergedFilters = {
      ...filters,
      ...nextFilters,
    };
    dispatch(setFoodFilters(mergedFilters));
    dispatch(fetchFoodItems({ ...mergedFilters, limit: 20 }));
  };

  const handleSearch = () => {
    applyFilters({ keyword: searchText.trim() });
  };

  const handleClearSearch = () => {
    setSearchText("");
    applyFilters({ keyword: "" });
  };

  const selectedSort =
    sortOptions.find(
      (option) =>
        option.sortBy === filters.sortBy && option.sortOrder === filters.sortOrder
    ) || sortOptions[0];

  const isRestaurant = user?.role === "RESTAURANT";

  return (
    <View style={styles.container}>
      {/* Hero Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerInfo}>
            <Text style={styles.greeting}>Hello,</Text>
            <Text style={styles.userName} numberOfLines={1}>
              {user?.name || "FoodLooper"} 👋
            </Text>
          </View>
          <TouchableOpacity
            style={styles.avatarButton}
            onPress={() => navigation.navigate("UserProfile")}
          >
            <MaterialCommunityIcons name="account" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={styles.tagline}>Rescue surplus food near you</Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsRow}>
        <ActionButton
          icon="heart"
          label="Favorites"
          color="#E91E63"
          onPress={() => navigation.navigate("Favorites")}
        />
        <ActionButton
          icon="receipt"
          label="Orders"
          color="#FF9800"
          onPress={() => navigation.navigate("Orders")}
        />
        {isRestaurant && (
          <ActionButton
            icon="view-dashboard"
            label="Dashboard"
            color="#2196F3"
            onPress={() => navigation.navigate("RestaurantDashboard")}
          />
        )}
        <ActionButton
          icon="logout"
          label="Logout"
          color={colors.danger}
          onPress={() => dispatch(logoutUser())}
        />
      </View>

      {/* Search */}
      <View style={styles.searchSection}>
        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          onSubmit={handleSearch}
          onClear={handleClearSearch}
        />
      </View>

      {/* Category Filter */}
      <View style={styles.filterRow}>
        <CategoryFilter
          selectedCategory={filters.category}
          onChange={(category) => applyFilters({ category })}
        />
      </View>

      {/* Sort Row */}
      <View style={styles.sortRow}>
        <Text style={styles.countText}>
          <Text style={styles.countBold}>{foods.length}</Text> listings available
        </Text>
        <Menu
          visible={sortMenuVisible}
          onDismiss={() => setSortMenuVisible(false)}
          anchor={
            <TouchableOpacity
              style={styles.sortButton}
              onPress={() => setSortMenuVisible(true)}
            >
              <MaterialCommunityIcons name="sort" size={16} color={colors.primary} />
              <Text style={styles.sortText}>{selectedSort.label}</Text>
            </TouchableOpacity>
          }
        >
          {sortOptions.map((option) => (
            <Menu.Item
              key={`${option.sortBy}-${option.sortOrder}`}
              title={option.label}
              onPress={() => {
                setSortMenuVisible(false);
                applyFilters({
                  sortBy: option.sortBy,
                  sortOrder: option.sortOrder,
                });
              }}
            />
          ))}
        </Menu>
      </View>

      {/* Food Listings */}
      {loading && foods.length === 0 ? (
        <LoadingSpinner />
      ) : (
        <FlatList
          data={foods}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={() => loadFoods()} />
          }
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <MaterialCommunityIcons name="food-off" size={48} color={colors.muted} />
              <Text style={styles.empty}>
                {error || "No matching food listings right now."}
              </Text>
              <Text style={styles.emptyHint}>Pull down to refresh</Text>
            </View>
          }
          renderItem={({ item }) => (
            <FoodCard
              food={item}
              onPress={() => navigation.navigate("FoodDetails", { foodId: item.id })}
            />
          )}
          contentContainerStyle={styles.listContent}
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
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerInfo: {
    flex: 1,
    marginRight: 16,
  },
  greeting: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    fontWeight: "500",
  },
  userName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    marginTop: 2,
  },
  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  tagline: {
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    marginTop: 8,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  actionBtn: {
    alignItems: "center",
    minWidth: 64,
  },
  actionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  actionLabel: {
    fontSize: 11,
    color: colors.text,
    fontWeight: "600",
  },
  searchSection: {
    paddingHorizontal: 16,
  },
  filterRow: {
    minHeight: 56,
    paddingHorizontal: 16,
  },
  sortRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  countText: {
    color: colors.muted,
    fontSize: 13,
  },
  countBold: {
    fontWeight: "800",
    color: colors.text,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: colors.primary + "10",
  },
  sortText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "600",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  emptyWrap: {
    alignItems: "center",
    marginTop: 48,
    gap: 8,
  },
  empty: {
    color: colors.muted,
    textAlign: "center",
    fontSize: 14,
  },
  emptyHint: {
    color: colors.muted + "80",
    fontSize: 12,
  },
});
