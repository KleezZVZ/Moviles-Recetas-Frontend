import { useState } from "react";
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
} from "react-native";
import api from "../api/axios";

export default function GroupFormScreen({ route, navigation }) {
  const editingGroup = route.params?.group;

  const [name, setName] = useState(editingGroup?.name || "");
  const [description, setDescription] = useState(
    editingGroup?.description || "",
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "El nombre del grupo es obligatorio.");
      return;
    }

    setSaving(true);
    try {
      const groupData = {
        name: name.trim(),
        description: description.trim(),
      };

      if (editingGroup) {
        await api.put(`/groups/${editingGroup.id}`, groupData);
        Alert.alert("Éxito", "Grupo actualizado");
      } else {
        await api.post("/groups", groupData);
        Alert.alert("Éxito", "Grupo creado");
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "No se pudo guardar el grupo");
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
        <Text style={styles.label}>Nombre del Grupo</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Ej: Desayunos Rápidos"
        />

        <Text style={styles.label}>Descripción (Opcional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Ej: Recetas para antes de ir a trabajar"
          multiline
        />

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Guardar Grupo</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: "#f9f9f9" },
  scrollContainer: { flexGrow: 1, padding: 20 },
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
  textArea: { minHeight: 100, textAlignVertical: "top" },
  saveButton: {
    backgroundColor: "#2ecc71",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 30,
  },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
