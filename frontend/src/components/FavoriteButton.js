import { StyleSheet } from "react-native";
import { IconButton } from "react-native-paper";

import { colors } from "../constants/theme";

export default function FavoriteButton({
  isFavorited = false,
  onToggle,
  loading = false,
  size = 24,
}) {
  return (
    <IconButton
      icon={isFavorited ? "heart" : "heart-outline"}
      size={size}
      iconColor={isFavorited ? colors.danger : colors.text}
      onPress={onToggle}
      disabled={loading}
      style={styles.button}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    margin: 0,
  },
});
