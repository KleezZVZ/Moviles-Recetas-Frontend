import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../api/axios";

export default function RecipeFormScreen({ route, navigation }) {
  const editingRecipe = route.params?.recipe;

  const initialGroups = editingRecipe?.group_ids
    ? editingRecipe.group_ids.filter((id) => id !== null)
    : [];

  const [title, setTitle] = useState(editingRecipe?.title || "");
  const [cookingTime, setCookingTime] = useState(
    editingRecipe?.cooking_time?.toString() || "",
  );
  const [difficulty, setDifficulty] = useState(editingRecipe?.difficulty || "");

  const [ingredientsStr, setIngredientsStr] = useState(
    editingRecipe ? editingRecipe.ingredients.join(", ") : "",
  );
  const [stepsStr, setStepsStr] = useState(
    editingRecipe ? editingRecipe.steps.join(", ") : "",
  );

  // Estados para manejar los grupos
  const [availableGroups, setAvailableGroups] = useState([]);
  const [selectedGroups, setSelectedGroups] = useState(initialGroups);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [saving, setSaving] = useState(false);

  // Obtener los grupos del usuario al cargar la pantalla
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const response = await api.get("/groups");
        setAvailableGroups(response.data);
      } catch (error) {
        console.error("Error al cargar los grupos", error);
      } finally {
        setLoadingGroups(false);
      }
    };
    fetchGroups();
  }, []);

  const toggleGroup = (groupId) => {
    if (selectedGroups.includes(groupId)) {
      setSelectedGroups(selectedGroups.filter((id) => id !== groupId));
    } else {
      setSelectedGroups([...selectedGroups, groupId]);
    }
  };

  const handleSave = async () => {
    if (!title || !ingredientsStr || !stepsStr) {
      Alert.alert("Error", "Título, ingredientes y pasos son obligatorios");
      return;
    }

    const ingredients = ingredientsStr
      .split(",")
      .map((i) => i.trim())
      .filter(Boolean);
    const steps = stepsStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      const recipeData = {
        title: title.trim(),
        cooking_time: cookingTime ? parseInt(cookingTime) : null,
        difficulty: difficulty.trim(),
        ingredients,
        steps,
      };

      let recipeId;

      // 1. Crear o actualizar la receta principal
      if (editingRecipe) {
        await api.put(`/recipes/${editingRecipe.id}`, recipeData);
        recipeId = editingRecipe.id;
      } else {
        const response = await api.post("/recipes", recipeData);
        recipeId = response.data.recipe.id;
      }

      // 2. Sincronizar los grupos (calcular diferencias)
      const groupsToAdd = selectedGroups.filter(
        (id) => !initialGroups.includes(id),
      );
      const groupsToRemove = initialGroups.filter(
        (id) => !selectedGroups.includes(id),
      );

      const syncPromises = [];

      groupsToAdd.forEach((groupId) => {
        syncPromises.push(
          api.post("/recipes/add-to-group", { recipeId, groupId }),
        );
      });

      groupsToRemove.forEach((groupId) => {
        syncPromises.push(
          api.post("/recipes/remove-from-group", { recipeId, groupId }),
        );
      });

      // Ejecutar todas las asignaciones/desasignaciones en paralelo
      await Promise.all(syncPromises);

      Alert.alert(
        "Éxito",
        `Receta ${editingRecipe ? "actualizada" : "creada"} correctamente`,
      );
      navigation.goBack();
    } catch (error) {
      Alert.alert(
        "Error al guardar",
        error.response?.data?.error || "Ocurrió un error",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.mainContainer}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.label}>Título de la Receta</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Ej: Tacos al Pastor"
        />

        <Text style={styles.label}>Ingredientes (separados por comas)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={ingredientsStr}
          onChangeText={setIngredientsStr}
          placeholder="Ej: 500g de carne, 1 cebolla, Cilantro"
          multiline
        />

        <Text style={styles.label}>Pasos (separados por comas)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={stepsStr}
          onChangeText={setStepsStr}
          placeholder="Ej: Cortar la carne, Marinar por 2 horas, Cocinar a fuego alto"
          multiline
        />

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Tiempo (min)</Text>
            <TextInput
              style={styles.input}
              value={cookingTime}
              onChangeText={setCookingTime}
              keyboardType="numeric"
              placeholder="Ej: 30"
            />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Dificultad</Text>
            <TextInput
              style={styles.input}
              value={difficulty}
              onChangeText={setDifficulty}
              placeholder="Ej: Fácil"
            />
          </View>
        </View>

        {/* --- SECCIÓN DE GRUPOS --- */}
        <Text style={styles.label}>Asignar a Grupos (Opcional)</Text>
        <View style={styles.groupsContainer}>
          {loadingGroups ? (
            <ActivityIndicator color="#3498db" />
          ) : availableGroups.length === 0 ? (
            <Text style={styles.helpText}>No tienes grupos creados aún.</Text>
          ) : (
            availableGroups.map((group) => {
              const isSelected = selectedGroups.includes(group.id);
              return (
                <TouchableOpacity
                  key={group.id}
                  style={styles.checkboxRow}
                  onPress={() => toggleGroup(group.id)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.checkbox,
                      isSelected && styles.checkboxSelected,
                    ]}
                  >
                    {isSelected && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={styles.checkboxLabel}>{group.name}</Text>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Guardar Receta</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#f9f9f9",
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 5,
    marginTop: 15,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#2c3e50",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  half: {
    width: "48%",
  },
  // Estilos del checklist de grupos
  groupsContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    marginTop: 5,
  },
  helpText: {
    color: "#7f8c8d",
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 10,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#bdc3c7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  checkboxSelected: {
    backgroundColor: "#3498db",
    borderColor: "#3498db",
  },
  checkmark: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  checkboxLabel: {
    fontSize: 16,
    color: "#2c3e50",
  },
  saveButton: {
    backgroundColor: "#2ecc71",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 30,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
