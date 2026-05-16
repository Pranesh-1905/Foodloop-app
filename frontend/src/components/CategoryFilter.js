import { ScrollView, StyleSheet } from "react-native";
import { Chip } from "react-native-paper";

const categories = ["All", "Meals", "Bakery", "Groceries", "Desserts", "Drinks"];

export default function CategoryFilter({ selectedCategory, onChange }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {categories.map((category) => {
        const value = category === "All" ? "" : category;
        const selected = selectedCategory === value;

        return (
          <Chip
            key={category}
            selected={selected}
            compact
            style={styles.chip}
            onPress={() => onChange(value)}
          >
            {category}
          </Chip>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: 8,
    marginRight: 8,
  },
  container: {
    paddingVertical: 12,
  },
});
