import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import api from "../api/axios";

export default function RecipesListScreen({ endpoint, title, isPersonal }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  // useFocusEffect recarga la lista cada vez que el usuario vuelve a esta pestaña
  useFocusEffect(
    useCallback(() => {
      fetchRecipes();
    }, []),
  );

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const response = await api.get(endpoint);
      setRecipes(response.data);
    } catch (error) {
      console.log("Error obteniendo recetas:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate("RecipeDetail", { id: item.id })}
    >
      <Text style={styles.recipeTitle}>{item.title}</Text>
      <Text style={styles.recipeAuthor}>Por: {item.user_name}</Text>
      {item.difficulty && (
        <Text style={styles.recipeMeta}>Dificultad: {item.difficulty}</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>{title}</Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#3498db"
          style={{ marginTop: 20 }}
        />
      ) : (
        <FlatList
          data={recipes}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No hay recetas disponibles.</Text>
          }
        />
      )}

      {isPersonal && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate("RecipeForm")}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f6fa", paddingTop: 40 },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginHorizontal: 20,
    marginBottom: 15,
    color: "#2c3e50",
  },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 10,
    elevation: 2,
  },
  recipeTitle: { fontSize: 18, fontWeight: "bold", color: "#34495e" },
  recipeAuthor: { fontSize: 14, color: "#7f8c8d", marginTop: 5 },
  recipeMeta: { fontSize: 12, color: "#95a5a6", marginTop: 5 },
  emptyText: { textAlign: "center", marginTop: 50, color: "#7f8c8d" },
  fab: {
    position: "absolute",
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    right: 20,
    bottom: 20,
    backgroundColor: "#3498db",
    borderRadius: 30,
    elevation: 5,
  },
  fabText: { fontSize: 30, color: "#fff", fontWeight: "bold" },
});
