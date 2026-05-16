import React, { useState } from "react";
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
import { loginUser } from "../../redux/authSlice";

export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isIdentifierFocused, setIsIdentifierFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  const handleLogin = () => {
    if (!identifier.trim() || password.length < 8) {
      Toast.show({
        type: "error",
        text1: "Check your login details",
        text2: "Enter your email or phone and an 8 character password.",
      });
      return;
    }

    dispatch(loginUser({ identifier: identifier.trim(), password }))
      .unwrap()
      .then(() => {
        Toast.show({
          type: "success",
          text1: "Welcome back",
        });
      })
      .catch(() => {});
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Background Decorative Elements */}
        <View style={styles.bgBlobTop} />
        <View style={styles.bgBlobBottom} />

        <View style={styles.contentWrapper}>
          {/* Brand Logo Section */}
          <Animated.View entering={FadeInDown.delay(100).duration(800)} style={styles.brandSection}>
          
            <Text style={styles.brandTitle}>FoodLoop</Text>
            <Text style={styles.brandSubtitle}>
              Join the circular food economy and save surplus meals today.
            </Text>
          </Animated.View>

          {/* Login Form */}
          <Animated.View entering={SlideInDown.delay(300).duration(800)} style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>EMAIL OR PHONE NUMBER</Text>
              <View
                style={[
                  styles.inputContainer,
                  isIdentifierFocused && styles.inputContainerFocused,
                ]}
              >
                <MaterialCommunityIcons
                  name="account-outline"
                  size={20}
                  color={isIdentifierFocused ? colors.primary : "#707a6c"}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="+91 00000 00000"
                  placeholderTextColor="#707a6c"
                  value={identifier}
                  onChangeText={setIdentifier}
                  autoCapitalize="none"
                  onFocus={() => setIsIdentifierFocused(true)}
                  onBlur={() => setIsIdentifierFocused(false)}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.passwordHeader}>
                <Text style={styles.inputLabel}>PASSWORD</Text>
                <TouchableOpacity>
                  <Text style={styles.forgotPassword}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>
              <View
                style={[
                  styles.inputContainer,
                  isPasswordFocused && styles.inputContainerFocused,
                ]}
              >
                <MaterialCommunityIcons
                  name="lock-outline"
                  size={20}
                  color={isPasswordFocused ? colors.primary : "#707a6c"}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#707a6c"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  onFocus={() => setIsPasswordFocused(true)}
                  onBlur={() => setIsPasswordFocused(false)}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.visibilityIcon}
                >
                  <MaterialCommunityIcons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color="#707a6c"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.loginButton, loading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.loginButtonText}>{loading ? "Loading..." : "Login"}</Text>
            </TouchableOpacity>

            <View style={styles.signupPrompt}>
              <Text style={styles.signupText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
                <Text style={styles.signupHighlight}>Sign up</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Social Login Options */}
          <Animated.View entering={FadeInUp.delay(500).duration(800)}>
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialButtonsContainer}>
              <TouchableOpacity style={styles.socialButtonGoogle}>
                <MaterialCommunityIcons name="google" size={20} color="#EA4335" />
                <Text style={styles.socialButtonTextDark}>Google</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialButtonApple}>
                <MaterialCommunityIcons name="apple" size={20} color="#fff" />
                <Text style={styles.socialButtonTextLight}>Apple</Text>
              </TouchableOpacity>
            </View>

            {/* Footer Security Note */}
            <View style={styles.securityNote}>
              <MaterialCommunityIcons name="shield-check-outline" size={16} color="#707a6c" />
              <Text style={styles.securityText}>Secure 256-bit SSL connection</Text>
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 40,
  },
  contentWrapper: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
    paddingHorizontal: 20,
  },
  bgBlobTop: {
    position: "absolute",
    top: "-10%",
    right: "-5%",
    width: 400,
    height: 400,
    backgroundColor: "rgba(13, 99, 27, 0.05)",
    borderRadius: 200,
    // Blur is tricky in RN without heavy packages, so we use low opacity background shapes
  },
  bgBlobBottom: {
    position: "absolute",
    bottom: "-10%",
    left: "-5%",
    width: 400,
    height: 400,
    backgroundColor: "rgba(255, 152, 0, 0.05)",
    borderRadius: 200,
  },
  brandSection: {
    alignItems: "center",
    marginBottom: 40,
  },
  logo: {
    width: 96,
    height: 96,
    marginBottom: 16,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: "700",
    color: colors.primary,
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 16,
    color: "#40493d",
    textAlign: "center",
    marginTop: 8,
    paddingHorizontal: 16,
  },
  formCard: {
    backgroundColor: "#ffffff",
    padding: 32,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: "rgba(229, 226, 225, 0.5)",
  },
  inputGroup: {
    marginBottom: 24,
  },
  passwordHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#707a6c",
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  forgotPassword: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(112, 122, 108, 0.3)",
    borderRadius: 12,
    backgroundColor: "#fff",
    height: 52,
  },
  inputContainerFocused: {
    borderColor: colors.primary,
  },
  inputIcon: {
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    color: "#1c1b1b",
  },
  visibilityIcon: {
    paddingHorizontal: 16,
    height: "100%",
    justifyContent: "center",
  },
  loginButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  signupPrompt: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 32,
  },
  signupText: {
    fontSize: 16,
    color: "#40493d",
  },
  signupHighlight: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 32,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#bfcaba",
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 12,
    color: "#707a6c",
    letterSpacing: 0.5,
  },
  socialButtonsContainer: {
    flexDirection: "row",
    gap: 16,
  },
  socialButtonGoogle: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    height: 52,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "rgba(112, 122, 108, 0.3)",
    borderRadius: 12,
  },
  socialButtonApple: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    height: 52,
    backgroundColor: "#1c1b1b",
    borderRadius: 12,
  },
  socialButtonTextDark: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1c1b1b",
  },
  socialButtonTextLight: {
    fontSize: 16,
    fontWeight: "500",
    color: "#ffffff",
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 48,
  },
  securityText: {
    fontSize: 12,
    color: "#707a6c",
  },
});
