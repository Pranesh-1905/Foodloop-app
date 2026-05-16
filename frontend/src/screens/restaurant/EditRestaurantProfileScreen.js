import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from "react-native";
import { Button, TextInput, Text } from "react-native-paper";
import Toast from "react-native-toast-message";
import * as ImagePicker from "expo-image-picker";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useSelector } from "react-redux";

import { restaurantService } from "../../services/restaurantService";
import { colors } from "../../constants/theme";
import { getImageUrl } from "../../utils/image";
import LoadingSpinner from "../../components/LoadingSpinner";

export const EditRestaurantProfileScreen = ({ navigation }) => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    address: "",
    latitude: "",
    longitude: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadRestaurantProfile();
  }, []);

  const loadRestaurantProfile = async () => {
    try {
      setLoading(true);
      // Try fetching restaurant analytics to get the restaurant ID
      const analyticsRes = await restaurantService.getAnalytics();
      const restaurant = analyticsRes.data.data.restaurant;
      if (restaurant?.id) {
        const detailRes = await restaurantService.getRestaurantById(restaurant.id);
        const r = detailRes.data.data.restaurant;
        setFormData({
          name: r.name || "",
          description: r.description || "",
          address: r.address || "",
          latitude: r.latitude?.toString() || "",
          longitude: r.longitude?.toString() || "",
        });
        setExistingImageUrl(r.imageUrl);
      }
    } catch (error) {
      // Restaurant might not exist yet, that's ok
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Restaurant name is required";
    if (!formData.address.trim()) newErrors.address = "Address is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setSaving(true);
      const data = new FormData();
      data.append("name", formData.name.trim());
      data.append("description", formData.description?.trim() || "");
      data.append("address", formData.address.trim());
      if (formData.latitude) data.append("latitude", formData.latitude);
      if (formData.longitude) data.append("longitude", formData.longitude);

      if (selectedImage) {
        const imageFileName = selectedImage.uri.split("/").pop();
        data.append("image", {
          uri: selectedImage.uri,
          type: "image/jpeg",
          name: imageFileName,
        });
      }

      await restaurantService.save(data);

      Toast.show({
        type: "success",
        text1: "Restaurant profile saved",
      });
      navigation.goBack();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: error.message || "Failed to save profile",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  if (loading) return <LoadingSpinner />;

  const displayImage = selectedImage?.uri || getImageUrl(existingImageUrl);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.screenHeader}>
          <MaterialCommunityIcons name="store-edit" size={28} color={colors.primary} />
          <Text style={styles.screenTitle}>Restaurant Profile</Text>
          <Text style={styles.screenSubtitle}>Update your restaurant information</Text>
        </View>

        {/* Image */}
        <TouchableOpacity style={styles.imageSection} onPress={pickImage}>
          {displayImage ? (
            <Image source={{ uri: displayImage }} style={styles.restaurantImage} />
          ) : (
            <View style={[styles.restaurantImage, styles.imagePlaceholder]}>
              <MaterialCommunityIcons name="camera-plus" size={36} color={colors.muted} />
              <Text style={styles.imagePlaceholderText}>Tap to add restaurant photo</Text>
            </View>
          )}
          <View style={styles.imageOverlay}>
            <MaterialCommunityIcons name="pencil" size={16} color="#fff" />
          </View>
        </TouchableOpacity>

        {/* Form */}
        <View style={styles.formCard}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="information" size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Basic Information</Text>
          </View>

          <TextInput
            label="Restaurant Name *"
            value={formData.name}
            onChangeText={(text) => handleInputChange("name", text)}
            mode="outlined"
            style={styles.input}
            error={!!errors.name}
            outlineColor={colors.muted + "40"}
            activeOutlineColor={colors.primary}
          />
          {errors.name && <Text style={styles.error}>{errors.name}</Text>}

          <TextInput
            label="Description"
            value={formData.description}
            onChangeText={(text) => handleInputChange("description", text)}
            mode="outlined"
            style={[styles.input, styles.multiline]}
            multiline
            numberOfLines={3}
            outlineColor={colors.muted + "40"}
            activeOutlineColor={colors.primary}
          />

          <TextInput
            label="Address *"
            value={formData.address}
            onChangeText={(text) => handleInputChange("address", text)}
            mode="outlined"
            style={[styles.input, styles.multiline]}
            multiline
            numberOfLines={2}
            error={!!errors.address}
            outlineColor={colors.muted + "40"}
            activeOutlineColor={colors.primary}
          />
          {errors.address && <Text style={styles.error}>{errors.address}</Text>}
        </View>

        <View style={styles.formCard}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="map-marker" size={20} color="#4CAF50" />
            <Text style={styles.sectionTitle}>Location (Optional)</Text>
          </View>

          <View style={styles.coordRow}>
            <TextInput
              label="Latitude"
              value={formData.latitude}
              onChangeText={(text) => handleInputChange("latitude", text)}
              mode="outlined"
              keyboardType="decimal-pad"
              style={[styles.input, styles.coordInput]}
              outlineColor={colors.muted + "40"}
              activeOutlineColor={colors.primary}
            />
            <TextInput
              label="Longitude"
              value={formData.longitude}
              onChangeText={(text) => handleInputChange("longitude", text)}
              mode="outlined"
              keyboardType="decimal-pad"
              style={[styles.input, styles.coordInput]}
              outlineColor={colors.muted + "40"}
              activeOutlineColor={colors.primary}
            />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
            disabled={saving}
            textColor={colors.muted}
          >
            Cancel
          </Button>
          <Button
            mode="contained"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            style={styles.saveButton}
            buttonColor={colors.primary}
          >
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
  },
  screenHeader: {
    alignItems: "center",
    marginBottom: 20,
    paddingTop: 8,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    marginTop: 8,
  },
  screenSubtitle: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 4,
  },
  imageSection: {
    position: "relative",
    marginBottom: 20,
  },
  restaurantImage: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 14,
  },
  imagePlaceholder: {
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.muted + "30",
    borderStyle: "dashed",
  },
  imagePlaceholderText: {
    color: colors.muted,
    marginTop: 8,
    fontSize: 13,
  },
  imageOverlay: {
    position: "absolute",
    bottom: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  input: {
    marginBottom: 8,
    backgroundColor: colors.surface,
  },
  multiline: {
    minHeight: 80,
  },
  coordRow: {
    flexDirection: "row",
    gap: 12,
  },
  coordInput: {
    flex: 1,
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
    marginBottom: 40,
  },
  cancelButton: {
    flex: 1,
    borderColor: colors.muted + "40",
  },
  saveButton: {
    flex: 1,
  },
});

export default EditRestaurantProfileScreen;
