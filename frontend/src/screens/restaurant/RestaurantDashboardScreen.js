import React, { useEffect } from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { Card, Text } from "react-native-paper";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useDispatch, useSelector } from "react-redux";

import { fetchRestaurantAnalytics } from "../../redux/analyticsSlice";
import { colors } from "../../constants/theme";
import { formatPrice } from "../../utils/format";

const StatCard = ({ icon, iconColor, bgColor, label, value, subtitle }) => (
  <View style={[styles.statCard, { borderLeftColor: iconColor }]}>
    <View style={[styles.statIconWrap, { backgroundColor: bgColor }]}>
      <MaterialCommunityIcons name={icon} size={22} color={iconColor} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
    {subtitle ? <Text style={styles.statSubtitle}>{subtitle}</Text> : null}
  </View>
);

const QuickAction = ({ icon, iconColor, bgColor, title, subtitle, onPress }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
    <View style={styles.actionCard}>
      <View style={[styles.actionIcon, { backgroundColor: bgColor }]}>
        <MaterialCommunityIcons name={icon} size={26} color={iconColor} />
      </View>
      <View style={styles.actionText}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.muted} />
    </View>
  </TouchableOpacity>
);

export const RestaurantDashboardScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { analytics, loading } = useSelector((state) => state.analytics);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchRestaurantAnalytics());
  }, [dispatch]);

  const onRefresh = () => {
    dispatch(fetchRestaurantAnalytics());
  };

  const totalOrders = analytics?.totalOrders || 0;
  const completedOrders = analytics?.completedOrders || 0;
  const pendingOrders = totalOrders - completedOrders;
  const totalRevenue = analytics?.totalRevenue || 0;
  const avgRating = analytics?.averageRating || 0;
  const totalReviews = analytics?.totalReviews || 0;
  const restaurantName = analytics?.restaurant?.name || user?.name || "Your Restaurant";

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerInfo}>
            <Text style={styles.headerGreeting}>Welcome back,</Text>
            <Text style={styles.headerName} numberOfLines={1}>{restaurantName}</Text>
          </View>
          <View style={styles.headerAvatar}>
            <MaterialCommunityIcons name="store" size={28} color="#fff" />
          </View>
        </View>
        <View style={styles.headerBadge}>
          <MaterialCommunityIcons name="check-decagram" size={16} color="#fff" />
          <Text style={styles.headerBadgeText}>Restaurant Partner</Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Stats Grid */}
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.statsGrid}>
          <StatCard
            icon="receipt"
            iconColor="#FF9800"
            bgColor="#FFF3E0"
            label="Total Orders"
            value={totalOrders}
          />
          <StatCard
            icon="clock-outline"
            iconColor="#2196F3"
            bgColor="#E3F2FD"
            label="Pending"
            value={pendingOrders > 0 ? pendingOrders : 0}
          />
          <StatCard
            icon="cash-multiple"
            iconColor="#4CAF50"
            bgColor="#E8F5E9"
            label="Revenue"
            value={formatPrice(totalRevenue)}
          />
          <StatCard
            icon="star"
            iconColor="#F4B400"
            bgColor="#FFF8E1"
            label="Rating"
            value={avgRating ? `${avgRating.toFixed(1)} ⭐` : "N/A"}
            subtitle={`${totalReviews} reviews`}
          />
        </View>

        {/* Completion Rate */}
        {totalOrders > 0 && (
          <View style={styles.completionCard}>
            <View style={styles.completionHeader}>
              <MaterialCommunityIcons name="chart-arc" size={20} color={colors.primary} />
              <Text style={styles.completionTitle}>Completion Rate</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${Math.round((completedOrders / totalOrders) * 100)}%` },
                ]}
              />
            </View>
            <Text style={styles.completionText}>
              {completedOrders} of {totalOrders} orders completed ({Math.round((completedOrders / totalOrders) * 100)}%)
            </Text>
          </View>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsContainer}>
          <QuickAction
            icon="plus-circle"
            iconColor={colors.primary}
            bgColor={colors.primary + "15"}
            title="Add Food Item"
            subtitle="List new surplus food"
            onPress={() => navigation.navigate("AddFood")}
          />
          <QuickAction
            icon="package-variant"
            iconColor="#FF9800"
            bgColor="#FFF3E0"
            title="Manage Orders"
            subtitle="View and manage customer orders"
            onPress={() => navigation.navigate("RestaurantOrders")}
          />
          <QuickAction
            icon="food"
            iconColor="#9C27B0"
            bgColor="#F3E5F5"
            title="Manage Food Items"
            subtitle="Edit or remove your listings"
            onPress={() => navigation.navigate("ManageFood")}
          />
          <QuickAction
            icon="chart-line"
            iconColor="#2196F3"
            bgColor="#E3F2FD"
            title="Analytics"
            subtitle="Detailed sales & performance"
            onPress={() => navigation.navigate("RestaurantAnalytics")}
          />
          <QuickAction
            icon="account-edit"
            iconColor="#4CAF50"
            bgColor="#E8F5E9"
            title="Edit Profile"
            subtitle="Update restaurant info"
            onPress={() => navigation.navigate("EditProfile")}
          />
          <QuickAction
            icon="wallet"
            iconColor="#673AB7"
            bgColor="#EDE7F6"
            title="Wallet & Earnings"
            subtitle="Track revenue and payouts"
            onPress={() => navigation.navigate("Wallet")}
          />
        </View>

        {/* Popular Items Preview */}
        {analytics?.popularItems?.length > 0 && (
          <View style={styles.popularSection}>
            <View style={styles.popularHeader}>
              <Text style={styles.sectionTitle}>Top Selling Items</Text>
              <TouchableOpacity onPress={() => navigation.navigate("RestaurantAnalytics")}>
                <Text style={styles.seeAllText}>See All →</Text>
              </TouchableOpacity>
            </View>
            {analytics.popularItems.slice(0, 3).map((item, index) => (
              <View key={item.id} style={styles.popularItem}>
                <View style={styles.popularRank}>
                  <Text style={styles.popularRankText}>#{index + 1}</Text>
                </View>
                <View style={styles.popularInfo}>
                  <Text style={styles.popularName} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.popularSold}>{item.totalSold} sold</Text>
                </View>
                <Text style={styles.popularRevenue}>{formatPrice(item.revenue)}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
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
  headerGreeting: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    fontWeight: "500",
  },
  headerName: {
    fontSize: 24,
    fontWeight: "800",
    color: "#fff",
    marginTop: 2,
  },
  headerAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  headerBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  content: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 14,
    marginTop: 8,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  statCard: {
    width: "48%",
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    borderLeftWidth: 4,
  },
  statIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 4,
    fontWeight: "500",
  },
  statSubtitle: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  completionCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
  },
  completionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  completionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: colors.background,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  completionText: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 8,
    fontWeight: "500",
  },
  actionsContainer: {
    gap: 10,
    marginBottom: 8,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  actionSubtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  popularSection: {
    marginBottom: 24,
  },
  popularHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  seeAllText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  popularItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    elevation: 1,
  },
  popularRank: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.secondary + "15",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  popularRankText: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.secondary,
  },
  popularInfo: {
    flex: 1,
  },
  popularName: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  popularSold: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  popularRevenue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4CAF50",
  },
});

export default RestaurantDashboardScreen;
