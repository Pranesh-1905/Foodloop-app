import { StyleSheet, View } from "react-native";
import { IconButton, TextInput } from "react-native-paper";

export default function SearchBar({ value, onChangeText, onSubmit, onClear }) {
  return (
    <View style={styles.container}>
      <TextInput
        mode="outlined"
        placeholder="Search meals, bakeries, restaurants"
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        left={<TextInput.Icon icon="magnify" />}
        right={
          value ? (
            <TextInput.Icon icon="close" onPress={onClear} />
          ) : null
        }
        style={styles.input}
      />
      <IconButton
        icon="tune"
        mode="contained-tonal"
        size={24}
        style={styles.filterButton}
        onPress={onSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  filterButton: {
    borderRadius: 8,
    height: 52,
    margin: 0,
    width: 52,
  },
  input: {
    flex: 1,
  },
});
