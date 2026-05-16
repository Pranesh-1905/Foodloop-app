import React from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from "react-native";
import { Text, Surface } from "react-native-paper";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown, FadeInUp, SlideInDown } from "react-native-reanimated";
import { colors } from "../../constants/theme";

const { width, height } = Dimensions.get("window");

export default function LandingScreen({ navigation }) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(100).duration(800)} style={styles.header}>
        <View style={styles.headerLogo}>
          <MaterialCommunityIcons name="leaf" size={28} color={colors.primary} />
          <Text style={styles.brandName}>FoodLoop</Text>
        </View>
        <TouchableOpacity style={styles.headerAction}>
          <MaterialCommunityIcons name="web" size={24} color={colors.primary} />
        </TouchableOpacity>
      </Animated.View>

      {/* Hero Section */}
      <View style={styles.heroSection}>
        <Animated.View entering={FadeIn.delay(200).duration(1000)} style={styles.heroImageContainer}>
          <Image
            source="https://lh3.googleusercontent.com/aida-public/AB6AXuB_kbQANgfX07A_VpISlDNwp2gh4Wb4ByGjrUt12HuAZbw4S1s9WQMtFOIGuSzBnwhXva59XMAiYAkx3QGbjG8Mfa-l6W2nVxrsijLSc6Uycw9zLQHb82ymrnx7S2EJSdLr3JaG3YzFlyYsFJRmqityRTYDQk-rQfFwYILgYC2gpf8PpfiYoonln9DbDtgwIRm0v1KHt3WNHBS3dKq871e2MCJv0BZQef3nLyiq6v9ijovmRIhLnqpV2wUjnuwzmkVM0PBB5ycp3WI"
            style={styles.heroImage}
            contentFit="cover"
            transition={1000}
          />
          <View style={styles.heroOverlay} />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400).duration(800)} style={styles.heroTextContainer}>
          <View style={styles.badge}>
            <MaterialCommunityIcons name="leaf-circle" size={16} color="#653900" />
            <Text style={styles.badgeText}>SUSTAINABLE CHOICE</Text>
          </View>
          <Text style={styles.heroTitle}>
            Rescue Food,{"\n"}
            <Text style={styles.heroTitleHighlight}>Save Money,</Text>{"\n"}
            Protect the Planet.
          </Text>
          <Text style={styles.heroSubtitle}>
            Join the circular economy by purchasing perfectly fresh surplus food from your local
            favorites at prices that make sense for you and the Earth.
          </Text>

          <View style={styles.ctaContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate("Signup", { role: "USER" })}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Join as Customer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate("Signup", { role: "RESTAURANT" })}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>Partner with Us</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.loginLinkContainer}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={styles.loginLinkText}>
              Already have an account? <Text style={styles.loginLinkHighlight}>Login</Text>
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Social Proof */}
      <Animated.View entering={SlideInDown.delay(600).duration(800)} style={styles.socialProof}>
        <Surface style={styles.socialCard} elevation={1}>
          <View style={styles.avatarGroup}>
            <Image
              source="https://lh3.googleusercontent.com/aida-public/AB6AXuAF_vpa9sGpDMleACARChem9J_AlQFpdYQRxmaGPXQna24LdAdPFIy5XIF3J_TGY3v7N4xcmf2mVTA6wlGtii3O_MNn3xZgflhxq3ocSbP7-TTl9ZG17HuXkVUgBHPATXOsplizSaPPQOvffuV1UbBwFCBCqYo8d3u23URgg5lk-Ux7lNfFfq2QjMVF2NTNnNWDMDXr6y8_ny3sBI0n1_xTBBQY_RSkgRlWPDxgrqgL0Ari_9rkG5Z8OjNh1WZzD1Or2Fvim28ZJz4"
              style={[styles.avatar, { zIndex: 3 }]}
            />
            <Image
              source="https://lh3.googleusercontent.com/aida-public/AB6AXuC04_Mgt0PiLgRTisn5W83GD5Q6WnJp-lY__CJ_bS5m90UDLhG4Bajo8KDPekOxVGHkmrXYvfzwPn7OdTS8BXuk1vgW3_Q3b4vF6z0WDRSvJWrNpFoXKQ0QQ4LnQmrd6YKA4JehJgs1B7JcGQe9oM5SziO-qYomTp3GFKjwmSiyJ6wNDm_BkooT8sBO7r6i-eK0DqzmblR9435ERjqD9IjrrZLV7NFQeQM1pjpDS_bSoXZk32TTmAhxNvQNYSe2VmCJbYvyZ3FGBkw"
              style={[styles.avatar, styles.avatarOverlap, { zIndex: 2 }]}
            />
            <Image
              source="https://lh3.googleusercontent.com/aida-public/AB6AXuCyvzW1Fbd1t44NPvfpZnHsMwGwV6V7DM9qI5adXXol0n_k24EOqiHeSi0zKPBWUDkLRMYOIDiYiQid34AEZkiwVt5cfciA8gfyb5Heun07KWSqv9anPQoBqR-qWbPY_zYSCkkLenkDqRMiYnd075Ggi2XYcHi7xjJs8l8uGPiMzGEEByzwpzUGRUis1a30eJ9ZeNa-iBYi8Yk7r0IGEBxUxPFDDDO-Fu3OcJGcbcu9qs4Nc6jL-P-SkafT_hxf5C3iOEjQtBejJ7o"
              style={[styles.avatar, styles.avatarOverlap, { zIndex: 1 }]}
            />
            <View style={[styles.avatarCount, styles.avatarOverlap]}>
              <Text style={styles.avatarCountText}>+50k</Text>
            </View>
          </View>
          <Text style={styles.socialTitle}>Join 50,000+ Eco Heroes</Text>
          <Text style={styles.socialSubtitle}>
            Eliminate food waste while saving up to <Text style={styles.highlightText}>₹500 per meal</Text>.
          </Text>
        </Surface>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fcf9f8",
  },
  content: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 10,
    backgroundColor: "#fcf9f8",
    zIndex: 10,
  },
  headerLogo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  brandName: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.primary,
    letterSpacing: -0.5,
  },
  headerAction: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "#f0edec",
  },
  heroSection: {
    width: "100%",
  },
  heroImageContainer: {
    width: "100%",
    height: height * 0.45,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(252, 249, 248, 0.4)",
    // A gradient effect could be implemented with expo-linear-gradient, using semi-transparent overlay for now
  },
  heroTextContainer: {
    paddingHorizontal: 20,
    marginTop: -40,
    zIndex: 2,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffdcbe",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 20,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#693c00",
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: "800",
    color: "#1c1b1b",
    lineHeight: 44,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  heroTitleHighlight: {
    color: colors.primary,
  },
  heroSubtitle: {
    fontSize: 16,
    color: "#40493d",
    lineHeight: 24,
    marginBottom: 32,
  },
  ctaContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "600",
  },
  loginLinkContainer: {
    alignItems: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  loginLinkText: {
    fontSize: 15,
    color: "#40493d",
  },
  loginLinkHighlight: {
    color: colors.primary,
    fontWeight: "700",
  },
  socialProof: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  socialCard: {
    backgroundColor: "#f0edec",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
  },
  avatarGroup: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: "#f0edec",
  },
  avatarOverlap: {
    marginLeft: -16,
  },
  avatarCount: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: "#f0edec",
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarCountText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  socialTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1c1b1b",
    marginBottom: 8,
  },
  socialSubtitle: {
    fontSize: 15,
    color: "#40493d",
    textAlign: "center",
    lineHeight: 22,
  },
  highlightText: {
    fontWeight: "700",
    color: "#8b5000",
  },
});
