import React, { useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
} from "react-native";
import {
  Button,
  TextInput,
  Text,
  Chip,
} from "react-native-paper";
import Toast from "react-native-toast-message";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { restaurantService } from "../../services/restaurantService";
import { colors } from "../../constants/theme";

const FOOD_CATEGORIES = [
  "Snacks",
  "Main Course",
  "Desserts",
  "Beverages",
  "Sides",
  "Breads",
];

const formatDateDisplay = (date) => {
  if (!date) return "Tap to set";
  return date.toLocaleString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const AddFoodScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    originalPrice: "",
    discountedPrice: "",
    quantity: "",
  });

  const [expiryTime, setExpiryTime] = useState(null);
  const [pickupStart, setPickupStart] = useState(null);
  const [pickupEnd, setPickupEnd] = useState(null);

  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Date picker state
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerMode, setPickerMode] = useState("date"); // "date" or "time"
  const [pickerTarget, setPickerTarget] = useState(null); // "expiry", "pickupStart", "pickupEnd"
  const [tempDate, setTempDate] = useState(new Date());

  const getDateForTarget = (target) => {
    switch (target) {
      case "expiry": return expiryTime;
      case "pickupStart": return pickupStart;
      case "pickupEnd": return pickupEnd;
      default: return null;
    }
  };

  const setDateForTarget = (target, date) => {
    switch (target) {
      case "expiry": setExpiryTime(date); break;
      case "pickupStart": setPickupStart(date); break;
      case "pickupEnd": setPickupEnd(date); break;
    }
    if (errors[target]) {
      setErrors((prev) => ({ ...prev, [target]: null }));
    }
  };

  const openDatePicker = (target) => {
    const current = getDateForTarget(target);
    setTempDate(current || new Date());
    setPickerTarget(target);
    setPickerMode("date");
    setPickerVisible(true);
  };

  const handleDateChange = (event, selectedDate) => {
    if (event.type === "dismissed") {
      setPickerVisible(false);
      return;
    }

    if (selectedDate) {
      if (pickerMode === "date") {
        setTempDate(selectedDate);
        // After date is selected, show time picker
        setPickerMode("time");
        if (Platform.OS === "android") {
          // On Android, we need to close and reopen for time
          setPickerVisible(false);
          setTimeout(() => {
            setPickerVisible(true);
          }, 100);
        }
      } else {
        // Time selected - combine date and time
        const finalDate = new Date(tempDate);
        finalDate.setHours(selectedDate.getHours());
        finalDate.setMinutes(selectedDate.getMinutes());
        setDateForTarget(pickerTarget, finalDate);
        setPickerVisible(false);
      }
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
      if (errors.image) {
        setErrors((prev) => ({ ...prev, image: null }));
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }

    if (!formData.category) {
      newErrors.category = "Category is required";
    }

    if (!formData.originalPrice || Number(formData.originalPrice) <= 0) {
      newErrors.originalPrice = "Valid original price is required";
    }

    if (!formData.discountedPrice || Number(formData.discountedPrice) <= 0) {
      newErrors.discountedPrice = "Valid discounted price is required";
    }

    if (formData.originalPrice && formData.discountedPrice && 
        Number(formData.discountedPrice) >= Number(formData.originalPrice)) {
      newErrors.discountedPrice = "Discounted price must be less than original";
    }

    if (!formData.quantity || Number(formData.quantity) <= 0) {
      newErrors.quantity = "Valid quantity is required";
    }

    if (!expiryTime) {
      newErrors.expiry = "Expiry time is required";
    } else if (expiryTime <= new Date()) {
      newErrors.expiry = "Expiry time must be in the future";
    }

    if (!selectedImage) {
      newErrors.image = "Image is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddFood = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();
      data.append("title", formData.title.trim());
      data.append("description", formData.description?.trim() || "");
      data.append("category", formData.category);
      data.append("originalPrice", Number(formData.originalPrice));
      data.append("discountedPrice", Number(formData.discountedPrice));
      data.append("quantity", Number(formData.quantity));

      if (expiryTime) {
        data.append("expiryTime", expiryTime.toISOString());
      }

      if (pickupStart) {
        data.append("pickupStart", pickupStart.toISOString());
      }

      if (pickupEnd) {
        data.append("pickupEnd", pickupEnd.toISOString());
      }

      if (selectedImage) {
        const imageFileName = selectedImage.uri.split("/").pop();
        data.append("image", {
          uri: selectedImage.uri,
          type: "image/jpeg",
          name: imageFileName,
        });
      }

      await restaurantService.createFood(data);

      Toast.show({
        type: "success",
        text1: "Food item added successfully",
      });

      navigation.goBack();
    } catch (error) {
      Toast.show({
        type: "error",
        text1: error.message || "Failed to add food item",
      });
    } finally {
      setLoading(false);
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

  const DatePickerButton = ({ label, value, onPress, error, required }) => (
    <TouchableOpacity onPress={onPress} style={[styles.dateButton, error && styles.dateButtonError]}>
      <View style={styles.dateButtonContent}>
        <MaterialCommunityIcons 
          name="calendar-clock" 
          size={22} 
          color={value ? colors.primary : colors.muted} 
        />
        <View style={styles.dateButtonText}>
          <Text style={styles.dateLabel}>{label}{required ? " *" : ""}</Text>
          <Text style={[styles.dateValue, !value && styles.datePlaceholder]}>
            {formatDateDisplay(value)}
          </Text>
        </View>
        <MaterialCommunityIcons 
          name="chevron-right" 
          size={20} 
          color={colors.muted} 
        />
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.screenHeader}>
          <MaterialCommunityIcons name="food-apple" size={28} color={colors.primary} />
          <Text style={styles.screenTitle}>Add New Food Item</Text>
          <Text style={styles.screenSubtitle}>Fill in the details to list your surplus food</Text>
        </View>

        {/* Image Section */}
        <TouchableOpacity
          style={[styles.imagePickerBox, errors.image && styles.errorBorder]}
          onPress={pickImage}
        >
          {selectedImage ? (
            <Image
              source={{ uri: selectedImage.uri }}
              style={styles.selectedImage}
            />
          ) : (
            <View style={styles.imagePickerPlaceholder}>
              <MaterialCommunityIcons name="camera-plus" size={40} color={colors.muted} />
              <Text style={styles.imagePickerText}>Tap to add a photo</Text>
            </View>
          )}
        </TouchableOpacity>
        {errors.image && <Text style={styles.error}>{errors.image}</Text>}

        {/* Basic Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="information" size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Basic Information</Text>
          </View>

          <TextInput
            label="Food Title *"
            value={formData.title}
            onChangeText={(text) => handleInputChange("title", text)}
            mode="outlined"
            style={styles.input}
            error={!!errors.title}
            outlineColor={colors.muted + "40"}
            activeOutlineColor={colors.primary}
          />
          {errors.title && <Text style={styles.error}>{errors.title}</Text>}

          <TextInput
            label="Description"
            value={formData.description}
            onChangeText={(text) => handleInputChange("description", text)}
            mode="outlined"
            style={[styles.input, styles.multilineInput]}
            multiline
            numberOfLines={3}
            outlineColor={colors.muted + "40"}
            activeOutlineColor={colors.primary}
          />
        </View>

        {/* Category Selection */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="tag" size={20} color={colors.secondary} />
            <Text style={styles.sectionTitle}>Category *</Text>
          </View>
          <View style={styles.categoryContainer}>
            {FOOD_CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                selected={formData.category === cat}
                onPress={() => handleInputChange("category", cat)}
                style={[
                  styles.categoryChip,
                  formData.category === cat && styles.categoryChipSelected,
                ]}
                textStyle={[
                  styles.categoryChipText,
                  formData.category === cat && styles.categoryChipTextSelected,
                ]}
                mode={formData.category === cat ? "flat" : "outlined"}
              >
                {cat}
              </Chip>
            ))}
          </View>
          {errors.category && <Text style={styles.error}>{errors.category}</Text>}
        </View>

        {/* Pricing */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="currency-inr" size={20} color="#4CAF50" />
            <Text style={styles.sectionTitle}>Pricing</Text>
          </View>
          <View style={styles.priceRow}>
            <TextInput
              label="Original Price *"
              value={formData.originalPrice}
              onChangeText={(text) => handleInputChange("originalPrice", text)}
              mode="outlined"
              keyboardType="decimal-pad"
              style={[styles.input, styles.priceInput]}
              error={!!errors.originalPrice}
              left={<TextInput.Affix text="₹" />}
              outlineColor={colors.muted + "40"}
              activeOutlineColor={colors.primary}
            />
            <TextInput
              label="Discounted Price *"
              value={formData.discountedPrice}
              onChangeText={(text) => handleInputChange("discountedPrice", text)}
              mode="outlined"
              keyboardType="decimal-pad"
              style={[styles.input, styles.priceInput]}
              error={!!errors.discountedPrice}
              left={<TextInput.Affix text="₹" />}
              outlineColor={colors.muted + "40"}
              activeOutlineColor={colors.primary}
            />
          </View>
          {errors.originalPrice && <Text style={styles.error}>{errors.originalPrice}</Text>}
          {errors.discountedPrice && <Text style={styles.error}>{errors.discountedPrice}</Text>}
          
          {formData.originalPrice && formData.discountedPrice && 
            Number(formData.discountedPrice) < Number(formData.originalPrice) && (
            <View style={styles.savingsBadge}>
              <MaterialCommunityIcons name="sale" size={16} color="#4CAF50" />
              <Text style={styles.savingsText}>
                {Math.round(((Number(formData.originalPrice) - Number(formData.discountedPrice)) / Number(formData.originalPrice)) * 100)}% savings for customers
              </Text>
            </View>
          )}
        </View>

        {/* Inventory */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="package-variant" size={20} color="#FF9800" />
            <Text style={styles.sectionTitle}>Inventory</Text>
          </View>
          <TextInput
            label="Quantity Available *"
            value={formData.quantity}
            onChangeText={(text) => handleInputChange("quantity", text)}
            mode="outlined"
            keyboardType="number-pad"
            style={styles.input}
            error={!!errors.quantity}
            outlineColor={colors.muted + "40"}
            activeOutlineColor={colors.primary}
          />
          {errors.quantity && <Text style={styles.error}>{errors.quantity}</Text>}
        </View>

        {/* Timing - Date/Time Pickers */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="clock-outline" size={20} color="#2196F3" />
            <Text style={styles.sectionTitle}>Timing</Text>
          </View>

          <DatePickerButton
            label="Expiry Time"
            value={expiryTime}
            onPress={() => openDatePicker("expiry")}
            error={errors.expiry}
            required
          />
          {errors.expiry && <Text style={styles.error}>{errors.expiry}</Text>}

          <DatePickerButton
            label="Pickup Start"
            value={pickupStart}
            onPress={() => openDatePicker("pickupStart")}
          />

          <DatePickerButton
            label="Pickup End"
            value={pickupEnd}
            onPress={() => openDatePicker("pickupEnd")}
          />

          {pickupStart && pickupEnd && (
            <View style={styles.pickupWindow}>
              <MaterialCommunityIcons name="clock-check" size={16} color={colors.primary} />
              <Text style={styles.pickupWindowText}>
                Pickup window: {pickupStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {pickupEnd.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          )}
        </View>

        {/* Date/Time Picker Modal */}
        {pickerVisible && (
          <DateTimePicker
            value={tempDate}
            mode={pickerMode}
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={handleDateChange}
            minimumDate={pickerTarget === "expiry" ? new Date() : undefined}
          />
        )}

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
            disabled={loading}
            textColor={colors.muted}
          >
            Cancel
          </Button>
          <Button
            mode="contained"
            onPress={handleAddFood}
            loading={loading}
            disabled={loading}
            style={styles.submitButton}
            buttonColor={colors.primary}
          >
            {loading ? "Adding..." : "Add Food Item"}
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
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    gap: 8,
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
  multilineInput: {
    height: 100,
  },
  priceRow: {
    flexDirection: "row",
    gap: 12,
  },
  priceInput: {
    flex: 1,
  },
  savingsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#E8F5E9",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 8,
  },
  savingsText: {
    color: "#2E7D32",
    fontSize: 13,
    fontWeight: "600",
  },
  imagePickerBox: {
    width: "100%",
    height: 200,
    borderWidth: 2,
    borderColor: colors.muted + "30",
    borderStyle: "dashed",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    backgroundColor: colors.surface,
  },
  errorBorder: {
    borderColor: colors.danger,
  },
  imagePickerPlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },
  imagePickerText: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 8,
  },
  selectedImage: {
    width: "100%",
    height: "100%",
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryChip: {
    marginBottom: 4,
    backgroundColor: colors.background,
  },
  categoryChipSelected: {
    backgroundColor: colors.primary,
  },
  categoryChipText: {
    color: colors.text,
  },
  categoryChipTextSelected: {
    color: "#fff",
  },
  dateButton: {
    backgroundColor: colors.background,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.muted + "20",
  },
  dateButtonError: {
    borderColor: colors.danger,
  },
  dateButtonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  dateButtonText: {
    flex: 1,
    marginLeft: 12,
  },
  dateLabel: {
    fontSize: 12,
    color: colors.muted,
    fontWeight: "500",
  },
  dateValue: {
    fontSize: 15,
    color: colors.text,
    fontWeight: "600",
    marginTop: 2,
  },
  datePlaceholder: {
    color: colors.muted,
    fontWeight: "400",
  },
  pickupWindow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primary + "10",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 4,
  },
  pickupWindowText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "600",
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
  submitButton: {
    flex: 1,
  },
});

export default AddFoodScreen;
