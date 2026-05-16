import React, { useEffect, useState } from "react";
import { StyleSheet, View, ScrollView, RefreshControl } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Surface, Text, ActivityIndicator } from "react-native-paper";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { colors } from "../../constants/theme";
import { formatPrice, formatDateTime } from "../../utils/format";
import { fetchWalletDataThunk, fetchPaymentHistoryThunk } from "../../redux/paymentSlice";

export default function WalletScreen() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { walletData, transactions, walletLoading, historyLoading } = useSelector((state) => state.payments);
  const [refreshing, setRefreshing] = useState(false);

  const isRestaurant = user?.role === "RESTAURANT";

  const loadData = async () => {
    await Promise.all([
      dispatch(fetchWalletDataThunk()),
      dispatch(fetchPaymentHistoryThunk()),
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if ((walletLoading || historyLoading) && !refreshing) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{isRestaurant ? "Earnings Dashboard" : "My Wallet"}</Text>
      </View>

      <View style={styles.content}>
        {isRestaurant ? (
          <View style={styles.metricsGrid}>
            <Surface style={styles.metricCard} elevation={2}>
              <MaterialCommunityIcons name="cash-multiple" size={30} color={colors.primary} />
              <Text style={styles.metricValue}>{formatPrice(walletData?.totalEarnings || 0)}</Text>
              <Text style={styles.metricLabel}>Total Earnings</Text>
            </Surface>
            <Surface style={styles.metricCard} elevation={2}>
              <MaterialCommunityIcons name="check-decagram" size={30} color="#FF9800" />
              <Text style={styles.metricValue}>{walletData?.totalTransactions || 0}</Text>
              <Text style={styles.metricLabel}>Completed Payouts</Text>
            </Surface>
          </View>
        ) : (
          <View style={styles.metricsGrid}>
            <Surface style={styles.metricCard} elevation={2}>
              <MaterialCommunityIcons name="wallet" size={30} color={colors.primary} />
              <Text style={styles.metricValue}>{formatPrice(walletData?.totalSpent || 0)}</Text>
              <Text style={styles.metricLabel}>Total Spent</Text>
            </Surface>
            <Surface style={styles.metricCard} elevation={2}>
              <MaterialCommunityIcons name="leaf" size={30} color="#4CAF50" />
              <Text style={styles.metricValue}>{formatPrice(walletData?.totalSavings || 0)}</Text>
              <Text style={styles.metricLabel}>Total Savings</Text>
            </Surface>
            <Surface style={[styles.metricCard, { width: "100%", marginTop: 16 }]} elevation={2}>
              <View style={styles.rowCenter}>
                <MaterialCommunityIcons name="silverware-fork-knife" size={30} color="#FF9800" />
                <View style={styles.marginLeft}>
                  <Text style={styles.metricValue}>{walletData?.rescuedMeals || 0}</Text>
                  <Text style={styles.metricLabel}>Meals Rescued</Text>
                </View>
              </View>
            </Surface>
          </View>
        )}

        <Text style={styles.sectionTitle}>Transaction History</Text>
        
        {transactions?.length === 0 ? (
          <Text style={styles.emptyText}>No transactions yet.</Text>
        ) : (
          transactions.map((tx) => (
            <Surface key={tx.id} style={styles.txCard} elevation={1}>
              <View style={styles.txLeft}>
                <View style={styles.txIcon}>
                  <MaterialCommunityIcons 
                    name={tx.status === "SUCCESS" ? "check" : "close"} 
                    size={20} 
                    color="#fff" 
                  />
                </View>
                <View>
                  <Text style={styles.txTitle} numberOfLines={1}>
                    {tx.order?.foodItem?.title || "Order"}
                  </Text>
                  <Text style={styles.txDate}>{formatDateTime(tx.createdAt)}</Text>
                </View>
              </View>
              <Text style={[styles.txAmount, isRestaurant ? styles.positiveAmount : styles.negativeAmount]}>
                {isRestaurant ? "+" : "-"}{formatPrice(tx.amount)}
              </Text>
            </Surface>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: colors.primary,
    padding: 24,
    paddingTop: 40,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#fff",
  },
  content: {
    padding: 16,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: -40,
  },
  metricCard: {
    width: "48%",
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  rowCenter: {
    flexDirection: "row",
    alignItems: "center",
  },
  marginLeft: {
    marginLeft: 12,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.text,
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginTop: 32,
    marginBottom: 16,
  },
  emptyText: {
    color: colors.muted,
    textAlign: "center",
    marginTop: 20,
  },
  txCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  txLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  txIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  txTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  txDate: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  txAmount: {
    fontSize: 16,
    fontWeight: "800",
  },
  positiveAmount: {
    color: "#4CAF50",
  },
  negativeAmount: {
    color: colors.text,
  },
});
