import { StyleSheet, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Card, Text } from "react-native-paper";

import { colors } from "../constants/theme";

export default function QRCodeDisplay({ value, size = 200, title = "Order QR Code" }) {
  return (
    <Card style={styles.card} mode="elevated">
      <Card.Content style={styles.content}>
        <Text variant="titleMedium" style={styles.title}>
          {title}
        </Text>
        <View style={styles.qrContainer}>
          {value ? (
            <QRCode
              value={value}
              size={size}
              color={colors.primary}
              backgroundColor={colors.surface}
              quietZone={10}
            />
          ) : (
            <View style={[styles.qrPlaceholder, { width: size, height: size }]}>
              <Text style={styles.placeholderText}>QR Code not available</Text>
            </View>
          )}
        </View>
        <Text style={styles.instructions}>
          Show this QR code to the restaurant staff for pickup verification
        </Text>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 12,
    backgroundColor: colors.surface,
  },
  content: {
    alignItems: "center",
    paddingVertical: 20,
  },
  title: {
    marginBottom: 16,
    color: colors.text,
    fontWeight: "600",
  },
  qrContainer: {
    marginVertical: 16,
    padding: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary + "20",
    borderRadius: 8,
  },
  qrPlaceholder: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
    borderRadius: 4,
  },
  placeholderText: {
    color: colors.muted,
    textAlign: "center",
  },
  instructions: {
    marginTop: 12,
    textAlign: "center",
    color: colors.muted,
    fontSize: 12,
    fontStyle: "italic",
  },
});
