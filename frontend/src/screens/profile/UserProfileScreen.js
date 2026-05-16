import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { Button, TextInput, ActivityIndicator, Text } from "react-native-paper";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from "react-redux";

import { updateUserProfile } from "../../redux/userSlice";
import { colors } from "../../constants/theme";

export const UserProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { updateLoading } = useSelector((state) => state.user);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (formData.phone.trim().length < 7) {
      newErrors.phone = "Phone number must be at least 7 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdateProfile = async () => {
    if (!validateForm()) {
      return;
    }

    const result = await dispatch(updateUserProfile(formData)).unwrap();
    if (result) {
      setFormData({
        name: result.name || "",
        phone: result.phone || "",
      });
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.section}>Personal Information</Text>

        <View style={styles.infoSection}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.staticText}>{user?.email || "N/A"}</Text>
        </View>

        <TextInput
          label="Full Name"
          value={formData.name}
          onChangeText={(text) => handleInputChange("name", text)}
          mode="outlined"
          style={styles.input}
          error={!!errors.name}
        />
        {errors.name && <Text style={styles.error}>{errors.name}</Text>}

        <TextInput
          label="Phone Number"
          value={formData.phone}
          onChangeText={(text) => handleInputChange("phone", text)}
          mode="outlined"
          style={styles.input}
          error={!!errors.phone}
          keyboardType="phone-pad"
        />
        {errors.phone && <Text style={styles.error}>{errors.phone}</Text>}

        <View style={styles.infoSection}>
          <Text style={styles.label}>Account Type</Text>
          <Text style={styles.staticText}>
            {user?.role === "USER" ? "Customer" : user?.role}
          </Text>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.label}>Member Since</Text>
          <Text style={styles.staticText}>
            {user?.createdAt
              ? new Date(user.createdAt).toLocaleDateString()
              : "N/A"}
          </Text>
        </View>

        <Button
          mode="outlined"
          onPress={() => navigation.navigate("Wallet")}
          style={styles.walletButton}
          icon="wallet"
        >
          My Wallet & Savings
        </Button>

        <Button
          mode="contained"
          onPress={handleUpdateProfile}
          loading={updateLoading}
          disabled={updateLoading}
          style={styles.updateButton}
        >
          {updateLoading ? "Updating..." : "Update Profile"}
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 16,
  },
  section: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    marginTop: 16,
  },
  infoSection: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    color: "#999",
    marginBottom: 4,
  },
  staticText: {
    fontSize: 16,
    color: "#333",
  },
  input: {
    marginBottom: 8,
  },
  error: {
    color: "#d32f2f",
    fontSize: 12,
    marginBottom: 12,
    marginLeft: 12,
  },
  updateButton: {
    marginTop: 12,
    paddingVertical: 8,
  },
  walletButton: {
    marginTop: 8,
    borderColor: colors.primary,
  },
});

export default UserProfileScreen;
