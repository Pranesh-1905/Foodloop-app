import React, { useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Text } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import Animated, { FadeInUp, FadeInDown, SlideInDown } from "react-native-reanimated";
import { Image } from "expo-image";

import { colors } from "../../constants/theme";
import { signupUser } from "../../redux/authSlice";

export default function SignupScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  
  const initialRole = route?.params?.role || "USER";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: initialRole,
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [pledgeChecked, setPledgeChecked] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  useEffect(() => {
    if (route?.params?.role) {
      updateField("role", route.params.role);
    }
  }, [route?.params?.role]);

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSignup = () => {
    if (!pledgeChecked) {
      Toast.show({
        type: "error",
        text1: "Sustainability Pledge Required",
        text2: "You must agree to the terms and pledge to create an account.",
      });
      return;
    }

    const errors = {
      name: form.name.trim().length < 2,
      email: !/^\S+@\S+\.\S+$/.test(form.email.trim()),
      phone: form.phone.trim().length < 7,
      password: form.password.length < 8,
    };

    if (Object.values(errors).some(Boolean)) {
      Toast.show({
        type: "error",
        text1: "Check signup details",
        text2: "Complete all fields correctly before creating an account.",
      });
      return;
    }

    dispatch(
      signupUser({
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
      })
    )
      .unwrap()
      .then(() => {
        Toast.show({
          type: "success",
          text1: "Account created",
        });
      })
      .catch(() => {});
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.brandText}>FoodLoop</Text>
        </View>
        <TouchableOpacity style={styles.iconButton}>
          <MaterialCommunityIcons name="help-circle-outline" size={24} color="#707a6c" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.contentWrapper}>
          
          {/* Welcome Text */}
          <Animated.View entering={FadeInDown.delay(100).duration(600)} style={styles.welcomeSection}>
            <Text style={styles.title}>Join the Loop</Text>
            <Text style={styles.subtitle}>Be a part of the circular food economy. Fresh food, zero waste.</Text>
          </Animated.View>

          {/* Role Selection */}
          <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.roleSection}>
            <Text style={styles.sectionLabel}>CHOOSE YOUR ROLE</Text>
            <View style={styles.roleContainer}>
              <TouchableOpacity
                style={[
                  styles.roleCard,
                  form.role === "USER" ? styles.roleCardActive : styles.roleCardInactive,
                ]}
                onPress={() => updateField("role", "USER")}
                activeOpacity={0.8}
              >
                <MaterialCommunityIcons 
                  name="shopping-outline" 
                  size={28} 
                  color={form.role === "USER" ? colors.primary : "#707a6c"} 
                />
                <Text style={[styles.roleCardText, form.role === "USER" && styles.roleCardTextActive]}>
                  I want to Buy
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roleCard,
                  form.role === "RESTAURANT" ? styles.roleCardActive : styles.roleCardInactive,
                ]}
                onPress={() => updateField("role", "RESTAURANT")}
                activeOpacity={0.8}
              >
                <MaterialCommunityIcons 
                  name="storefront-outline" 
                  size={28} 
                  color={form.role === "RESTAURANT" ? colors.primary : "#707a6c"} 
                />
                <Text style={[styles.roleCardText, form.role === "RESTAURANT" && styles.roleCardTextActive]}>
                  I want to Sell
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Form Fields */}
          <Animated.View entering={SlideInDown.delay(300).duration(600)} style={styles.formSection}>
            
            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>FULL NAME</Text>
              <View style={[styles.inputContainer, focusedField === 'name' && styles.inputContainerFocused]}>
                <MaterialCommunityIcons name="account-outline" size={20} color={focusedField === 'name' ? colors.primary : "#707a6c"} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="John Doe"
                  placeholderTextColor="#bfcaba"
                  value={form.name}
                  onChangeText={(val) => updateField("name", val)}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
              <View style={[styles.inputContainer, focusedField === 'email' && styles.inputContainerFocused]}>
                <MaterialCommunityIcons name="email-outline" size={20} color={focusedField === 'email' ? colors.primary : "#707a6c"} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="john@example.com"
                  placeholderTextColor="#bfcaba"
                  value={form.email}
                  onChangeText={(val) => updateField("email", val)}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            {/* Phone */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>PHONE NUMBER</Text>
              <View style={[styles.inputContainer, focusedField === 'phone' && styles.inputContainerFocused, { paddingLeft: 0 }]}>
                <View style={styles.phonePrefix}>
                  <Text style={styles.phonePrefixText}>+91</Text>
                </View>
                <TextInput
                  style={[styles.input, { paddingLeft: 12 }]}
                  placeholder="98765 43210"
                  placeholderTextColor="#bfcaba"
                  value={form.phone}
                  onChangeText={(val) => updateField("phone", val)}
                  keyboardType="phone-pad"
                  onFocus={() => setFocusedField('phone')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>PASSWORD</Text>
              <View style={[styles.inputContainer, focusedField === 'password' && styles.inputContainerFocused]}>
                <MaterialCommunityIcons name="lock-outline" size={20} color={focusedField === 'password' ? colors.primary : "#707a6c"} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#bfcaba"
                  value={form.password}
                  onChangeText={(val) => updateField("password", val)}
                  secureTextEntry={!showPassword}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.visibilityIcon}>
                  <MaterialCommunityIcons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#707a6c" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Pledge */}
            <TouchableOpacity 
              style={styles.pledgeContainer} 
              activeOpacity={0.8}
              onPress={() => setPledgeChecked(!pledgeChecked)}
            >
              <MaterialCommunityIcons 
                name={pledgeChecked ? "checkbox-marked" : "checkbox-blank-outline"} 
                size={24} 
                color={pledgeChecked ? colors.primary : "#bfcaba"} 
              />
              <Text style={styles.pledgeText}>
                I agree to the <Text style={styles.pledgeHighlight}>Terms of Service</Text> and the <Text style={styles.pledgeHighlight}>Sustainability Pledge</Text> to minimize food waste.
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.signupButton, loading && styles.buttonDisabled]}
              onPress={handleSignup}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.signupButtonText}>{loading ? "Creating..." : "Create Account"}</Text>
            </TouchableOpacity>

            <View style={styles.loginPrompt}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                <Text style={styles.loginHighlight}>Login</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Visual Anchor */}
          <Animated.View entering={FadeInUp.delay(500).duration(800)} style={styles.visualAnchor}>
            <Image
              source="https://lh3.googleusercontent.com/aida-public/AB6AXuCXy8ziRV-mAbJtLnS8EL9zoK1G8uDJymxk_kSZF3d-vKXtrjY3KJ-zJaRXCTSU3OJDu-QrvzFhhp5-RHDn_Q8euz1wb2uWxCOo_hoMX4RB-XoegrpV7U4IwCP3jZc_i5Y3H8EoUQ8i25HS6DHFi_opqBJY6gLtc7qbrE0pv2mHrJUmI35CCOg92AyLVGrrTkUEA1OfDZsHsC1wBSmdI9gBodXHZcDaLZo5RIn89NPMWPQdURx97H6tcDJWDrM620g7LUNEssDKsjA"
              style={styles.visualImage}
              contentFit="cover"
            />
            <View style={styles.visualOverlay}>
              <Text style={styles.visualText}>Helping you save food and money, one meal at a time.</Text>
            </View>
          </Animated.View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fcf9f8",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: "#fcf9f8",
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "#f0edec",
  },
  brandText: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.primary,
    letterSpacing: -0.5,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  contentWrapper: {
    width: "100%",
    maxWidth: 450,
    alignSelf: "center",
    paddingHorizontal: 20,
  },
  welcomeSection: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#1c1b1b",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: "#40493d",
    marginTop: 8,
  },
  roleSection: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#707a6c",
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  roleContainer: {
    flexDirection: "row",
    gap: 12,
  },
  roleCard: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  roleCardActive: {
    backgroundColor: "rgba(13, 99, 27, 0.1)",
    borderColor: colors.primary,
  },
  roleCardInactive: {
    backgroundColor: "#fff",
    borderColor: "rgba(191, 202, 186, 0.5)",
  },
  roleCardText: {
    fontSize: 14,
    fontWeight: "600",
  },
  roleCardTextActive: {
    color: colors.primary,
  },
  formSection: {
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#707a6c",
    marginBottom: 6,
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(191, 202, 186, 0.8)",
    borderRadius: 12,
    backgroundColor: "#fff",
    height: 52,
  },
  inputContainerFocused: {
    borderColor: colors.primary,
    borderWidth: 1.5,
  },
  inputIcon: {
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    color: "#1c1b1b",
  },
  phonePrefix: {
    height: "100%",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: "#f6f3f2",
    borderRightWidth: 1,
    borderRightColor: "rgba(191, 202, 186, 0.8)",
    borderTopLeftRadius: 11,
    borderBottomLeftRadius: 11,
  },
  phonePrefixText: {
    fontSize: 16,
    color: "#40493d",
    fontWeight: "500",
  },
  visibilityIcon: {
    paddingHorizontal: 16,
    height: "100%",
    justifyContent: "center",
  },
  pledgeContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginTop: 8,
    paddingRight: 16,
  },
  pledgeText: {
    fontSize: 12,
    color: "#40493d",
    lineHeight: 18,
    flex: 1,
  },
  pledgeHighlight: {
    fontWeight: "700",
    color: colors.primary,
  },
  signupButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  signupButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  loginPrompt: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  loginText: {
    fontSize: 16,
    color: "#40493d",
  },
  loginHighlight: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
  },
  visualAnchor: {
    width: "100%",
    height: 200,
    borderRadius: 24,
    overflow: "hidden",
    marginTop: 8,
    position: "relative",
  },
  visualImage: {
    width: "100%",
    height: "100%",
  },
  visualOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
    padding: 24,
  },
  visualText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 32,
  },
});
