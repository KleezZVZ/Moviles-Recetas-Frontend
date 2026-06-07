import { useContext, useEffect, useState } from "react";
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
import { AuthContext } from "../context/AuthContext";

export default function ProfileScreen() {
  const { user, logout, updateProfile, deleteAccount } =
    useContext(AuthContext);

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const handleSaveProfile = async () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert("Error", "El nombre y el correo no pueden estar vacíos.");
      return;
    }

    setLoading(true);
    try {
      await updateProfile(name.trim(), email.trim());
      setIsEditing(false);
      Alert.alert("Éxito", "Perfil actualizado correctamente.");
    } catch (error) {
      Alert.alert("Error al actualizar", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Eliminar Cuenta",
      "¿Estás absolutamente seguro? Esta acción es irreversible y eliminará todas tus recetas y grupos creados.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar Definitivamente",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAccount();
            } catch (error) {
              Alert.alert("Error", "No se pudo eliminar la cuenta.");
            }
          },
        },
      ],
    );
  };

  return (
    // 1. Envolvemos todo en KeyboardAvoidingView
    <KeyboardAvoidingView
      style={styles.mainContainer}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.avatarContainer}>
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </Text>
          </View>
          <Text style={styles.userNameHeader}>{user?.name}</Text>
          <Text style={styles.userEmailHeader}>{user?.email}</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Nombre Completo</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.disabledInput]}
            value={name}
            onChangeText={setName}
            editable={isEditing}
            placeholder="Nombre"
          />

          <Text style={styles.label}>Correo Electrónico</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.disabledInput]}
            value={email}
            onChangeText={setEmail}
            editable={isEditing}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="Correo"
          />

          {isEditing ? (
            <View style={styles.rowButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setIsEditing(false);
                  setName(user?.name || "");
                  setEmail(user?.email || "");
                }}
                disabled={loading}
              >
                <Text style={styles.buttonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={handleSaveProfile}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Guardar</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.editButton]}
              onPress={() => setIsEditing(true)}
            >
              <Text style={styles.buttonText}>Editar Perfil</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.footerContainer}>
          <TouchableOpacity
            style={[styles.button, styles.logoutButton]}
            onPress={logout}
          >
            <Text style={styles.buttonText}>Cerrar Sesión</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteLink}
            onPress={handleDeleteAccount}
          >
            <Text style={styles.deleteLinkText}>
              Eliminar Cuenta Definitivamente
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // Modificamos ligeramente los contenedores principales
  mainContainer: { flex: 1, backgroundColor: "#f5f6fa" },
  scrollContainer: { flexGrow: 1, padding: 20 }, // flexGrow asegura que el contenido se expanda

  avatarContainer: { alignItems: "center", marginTop: 20, marginBottom: 30 },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#3498db",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  avatarText: { color: "#fff", fontSize: 36, fontWeight: "bold" },
  userNameHeader: { fontSize: 22, fontWeight: "bold", color: "#2c3e50" },
  userEmailHeader: { fontSize: 14, color: "#7f8c8d", marginTop: 4 },
  formContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#34495e",
    marginBottom: 6,
    marginTop: 10,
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
  disabledInput: {
    backgroundColor: "#f9f9f9",
    borderColor: "#eee",
    color: "#7f8c8d",
  },
  rowButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  button: {
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  editButton: { backgroundColor: "#3498db", marginTop: 20 },
  saveButton: { backgroundColor: "#2ecc71", flex: 0.48 },
  cancelButton: { backgroundColor: "#95a5a6", flex: 0.48 },
  footerContainer: {
    marginTop: "auto",
    paddingTop: 30,
    marginBottom: 20,
    alignItems: "center",
  }, // Se añadió paddingTop por si se acerca mucho al formulario al hacer scroll
  logoutButton: { backgroundColor: "#e74c3c", width: "100%", marginBottom: 15 },
  deleteLink: { padding: 10 },
  deleteLinkText: {
    color: "#c0392b",
    fontWeight: "bold",
    textDecorationLine: "underline",
    fontSize: 14,
  },
});
