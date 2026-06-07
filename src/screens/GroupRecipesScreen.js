import { useFocusEffect } from "@react-navigation/native";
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

export default function GroupRecipesScreen({ route, navigation }) {
  const { group } = route.params; // Recibimos el grupo desde la vista anterior

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchGroupRecipes = async () => {
    try {
      // Obtenemos todas mis recetas
      const response = await api.get("/recipes/my-recipes");

      // Filtramos solo las que pertenecen a este grupo
      // PostgreSQL devuelve group_ids como un array. Filtramos los nulls por si acaso.
      const filteredRecipes = response.data.filter((recipe) => {
        const validGroupIds = recipe.group_ids
          ? recipe.group_ids.filter((id) => id !== null)
          : [];
        return validGroupIds.includes(group.id);
      });

      setRecipes(filteredRecipes);
    } catch (error) {
      console.error("Error al cargar las recetas del grupo:", error);
    } finally {
      setLoading(false);
    }
  };

  // Se vuelve a ejecutar cada vez que entramos a la vista
  useFocusEffect(
    useCallback(() => {
      fetchGroupRecipes();
    }, [group.id]),
  );

  const renderRecipe = ({ item }) => (
    <TouchableOpacity
      style={styles.recipeCard}
      onPress={() => navigation.navigate("RecipeDetail", { id: item.id })}
    >
      <View style={styles.recipeInfo}>
        <Text style={styles.recipeTitle}>{item.title}</Text>
        <Text style={styles.recipeDetails}>
          ⏱ {item.cooking_time ? `${item.cooking_time} min` : "N/A"} | 📊{" "}
          {item.difficulty || "No definida"}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{group.name}</Text>
        {group.description ? (
          <Text style={styles.headerDescription}>{group.description}</Text>
        ) : null}
      </View>

      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderRecipe}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No hay recetas en este grupo aún.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f6fa" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    backgroundColor: "#3498db",
    padding: 20,
    paddingTop: 30,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 10,
  },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: "#fff" },
  headerDescription: { fontSize: 16, color: "#e0f7fa", marginTop: 5 },
  listContainer: { padding: 15, paddingBottom: 30 },
  recipeCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  recipeInfo: { flex: 1 },
  recipeTitle: { fontSize: 18, fontWeight: "bold", color: "#2c3e50" },
  recipeDetails: { fontSize: 14, color: "#7f8c8d", marginTop: 5 },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    color: "#7f8c8d",
    fontSize: 16,
  },
});
