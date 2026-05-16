import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from "react-native";
import { Text, ActivityIndicator } from "react-native-paper";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from "react-redux";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { fetchRestaurantAnalytics } from "../../redux/analyticsSlice";
import { formatPrice } from "../../utils/format";
import { colors } from "../../constants/theme";

const MetricCard = ({ icon, iconColor, bgColor, label, value, borderColor }) => (
  <View style={[styles.metricCard, { borderLeftColor: borderColor || iconColor }]}>
    <View style={[styles.metricIcon, { backgroundColor: bgColor }]}>
      <MaterialCommunityIcons name={icon} size={20} color={iconColor} />
    </View>
    <Text style={styles.metricLabel}>{label}</Text>
    <Text style={styles.metricValue}>{value}</Text>
  </View>
);

export const RestaurantAnalyticsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { analytics, loading } = useSelector((state) => state.analytics);
  const [refreshing, setRefreshing] = useState(false);

  const loadAnalytics = async () => {
    try {
      await dispatch(fetchRestaurantAnalytics()).unwrap();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Failed to load analytics",
      });
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const totalOrders = analytics?.totalOrders || 0;
  const completedOrders = analytics?.completedOrders || 0;
  const completionRate = totalOrders > 0 ? Math.round((completedOrders / totalOrders) * 100) : 0;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <MaterialCommunityIcons name="chart-line" size={28} color="#fff" />
        <Text style={styles.headerTitle}>
          {analytics?.restaurant?.name || "Restaurant"} Analytics
        </Text>
        <Text style={styles.headerSubtitle}>Your performance at a glance</Text>
      </View>

      <View style={styles.content}>
        {/* Key Metrics */}
        <Text style={styles.sectionTitle}>Key Metrics</Text>
        <View style={styles.metricsGrid}>
          <MetricCard
            icon="receipt"
            iconColor="#FF9800"
            bgColor="#FFF3E0"
            label="Total Orders"
            value={totalOrders}
          />
          <MetricCard
            icon="check-circle"
            iconColor="#4CAF50"
            bgColor="#E8F5E9"
            label="Completed"
            value={completedOrders}
          />
          <MetricCard
            icon="cash-multiple"
            iconColor="#2196F3"
            bgColor="#E3F2FD"
            label="Total Revenue"
            value={formatPrice(analytics?.totalRevenue || 0)}
          />
          <MetricCard
            icon="star"
            iconColor="#F4B400"
            bgColor="#FFF8E1"
            label="Avg Rating"
            value={analytics?.averageRating ? `${analytics.averageRating.toFixed(1)} ⭐` : "N/A"}
          />
        </View>

        {/* Completion Rate */}
        {totalOrders > 0 && (
          <View style={styles.completionCard}>
            <View style={styles.completionRow}>
              <View style={styles.completionLeft}>
                <MaterialCommunityIcons name="chart-donut" size={22} color={colors.primary} />
                <Text style={styles.completionTitle}>Completion Rate</Text>
              </View>
              <Text style={styles.completionPercent}>{completionRate}%</Text>
            </View>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${completionRate}%` }]} />
            </View>
            <View style={styles.completionDetails}>
              <View style={styles.completionDetail}>
                <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
                <Text style={styles.legendText}>Completed: {completedOrders}</Text>
              </View>
              <View style={styles.completionDetail}>
                <View style={[styles.legendDot, { backgroundColor: colors.muted + "40" }]} />
                <Text style={styles.legendText}>Remaining: {totalOrders - completedOrders}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Reviews Summary */}
        <View style={styles.reviewsCard}>
          <View style={styles.reviewsHeader}>
            <MaterialCommunityIcons name="message-star" size={22} color="#9C27B0" />
            <Text style={styles.reviewsTitle}>Reviews Summary</Text>
          </View>
          <View style={styles.reviewsGrid}>
            <View style={styles.reviewsStat}>
              <Text style={styles.reviewsStatValue}>{analytics?.totalReviews || 0}</Text>
              <Text style={styles.reviewsStatLabel}>Total Reviews</Text>
            </View>
            <View style={styles.reviewsDivider} />
            <View style={styles.reviewsStat}>
              <Text style={styles.reviewsStatValue}>
                {analytics?.averageRating?.toFixed(2) || "0.00"}
              </Text>
              <Text style={styles.reviewsStatLabel}>Average Rating</Text>
            </View>
          </View>
        </View>

        {/* Popular Items */}
        {analytics?.popularItems && analytics.popularItems.length > 0 && (
          <View style={styles.popularSection}>
            <Text style={styles.sectionTitle}>🏆 Top Selling Items</Text>
            {analytics.popularItems.map((item, index) => (
              <View key={item.id} style={styles.popularItem}>
                <View style={[
                  styles.rankBadge,
                  index === 0 && styles.rankGold,
                  index === 1 && styles.rankSilver,
                  index === 2 && styles.rankBronze,
                ]}>
                  <Text style={[
                    styles.rankText,
                    index === 0 && styles.rankTextGold,
                    index === 1 && styles.rankTextSilver,
                    index === 2 && styles.rankTextBronze,
                  ]}>
                    #{index + 1}
                  </Text>
                </View>
                <View style={styles.popularInfo}>
                  <Text style={styles.popularName} numberOfLines={1}>{item.title}</Text>
                  <View style={styles.popularStats}>
                    <MaterialCommunityIcons name="cart" size={13} color={colors.muted} />
                    <Text style={styles.popularSold}>{item.totalSold} sold</Text>
                  </View>
                </View>
                <View style={styles.popularRevenueWrap}>
                  <Text style={styles.popularRevenue}>{formatPrice(item.revenue)}</Text>
                  <Text style={styles.popularRevenueLabel}>revenue</Text>
                </View>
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
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    marginTop: 8,
    textAlign: "center",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
    marginTop: 4,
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
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  metricCard: {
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
  metricIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  metricLabel: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: "500",
  },
  metricValue: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    marginTop: 4,
  },
  completionCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    elevation: 1,
  },
  completionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  completionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  completionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  completionPercent: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.primary,
  },
  progressBg: {
    height: 10,
    backgroundColor: colors.muted + "20",
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.primary,
    borderRadius: 5,
  },
  completionDetails: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 12,
  },
  completionDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: "500",
  },
  reviewsCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    elevation: 1,
  },
  reviewsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  reviewsTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  reviewsGrid: {
    flexDirection: "row",
    alignItems: "center",
  },
  reviewsStat: {
    flex: 1,
    alignItems: "center",
  },
  reviewsStatValue: {
    fontSize: 28,
    fontWeight: "900",
    color: colors.text,
  },
  reviewsStatLabel: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 4,
    fontWeight: "500",
  },
  reviewsDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.muted + "30",
  },
  popularSection: {
    marginBottom: 24,
  },
  popularItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    elevation: 1,
  },
  rankBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.muted + "15",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  rankGold: { backgroundColor: "#FFF8E1" },
  rankSilver: { backgroundColor: "#F5F5F5" },
  rankBronze: { backgroundColor: "#FBE9E7" },
  rankText: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.muted,
  },
  rankTextGold: { color: "#F4B400" },
  rankTextSilver: { color: "#9E9E9E" },
  rankTextBronze: { color: "#FF7043" },
  popularInfo: {
    flex: 1,
  },
  popularName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  popularStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  popularSold: {
    fontSize: 12,
    color: colors.muted,
  },
  popularRevenueWrap: {
    alignItems: "flex-end",
  },
  popularRevenue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#4CAF50",
  },
  popularRevenueLabel: {
    fontSize: 10,
    color: colors.muted,
    marginTop: 2,
  },
});

export default RestaurantAnalyticsScreen;
