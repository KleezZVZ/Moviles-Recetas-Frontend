import { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";

export default function RecipeDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { user } = useContext(AuthContext);
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecipeDetails();
  }, []);

  const fetchRecipeDetails = async () => {
    try {
      const response = await api.get(`/recipes/${id}`);
      setRecipe(response.data);
    } catch (error) {
      Alert.alert("Error", `No se pudo cargar la recetaaa ${id}`);
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Eliminar Receta",
      "¿Estás seguro de que deseas eliminar esta receta?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/recipes/${id}`);
              navigation.goBack();
            } catch (error) {
              Alert.alert("Error", "No se pudo eliminar");
            }
          },
        },
      ],
    );
  };

  if (loading || !recipe)
    return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

  const isOwner = user?.id === recipe.user_id;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{recipe.title}</Text>
      <Text style={styles.meta}>
        Tiempo: {recipe.cooking_time || "N/A"} min | Dificultad:{" "}
        {recipe.difficulty || "N/A"}
      </Text>

      <Text style={styles.sectionTitle}>Ingredientes</Text>
      {recipe.ingredients.map((ing, idx) => (
        <Text key={idx} style={styles.listItem}>
          • {ing}
        </Text>
      ))}

      <Text style={styles.sectionTitle}>Pasos</Text>
      {recipe.steps.map((step, idx) => (
        <Text key={idx} style={styles.listItem}>
          {idx + 1}. {step}
        </Text>
      ))}

      {isOwner && (
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#f39c12" }]}
            onPress={() => navigation.navigate("RecipeForm", { recipe })}
          >
            <Text style={styles.buttonText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#e74c3c" }]}
            onPress={handleDelete}
          >
            <Text style={styles.buttonText}>Eliminar</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 10,
  },
  meta: { fontSize: 14, color: "#7f8c8d", marginBottom: 20 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#34495e",
    marginTop: 20,
    marginBottom: 10,
  },
  listItem: { fontSize: 16, color: "#2c3e50", marginBottom: 8, lineHeight: 22 },
  actionContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 40,
    marginBottom: 40,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
