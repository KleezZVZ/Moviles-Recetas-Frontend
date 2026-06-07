import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../api/axios";

export default function GroupsListScreen({ navigation }) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchGroups = async () => {
    try {
      const response = await api.get("/groups");
      setGroups(response.data);
    } catch (error) {
      Alert.alert("Error", "No se pudieron cargar los grupos");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchGroups();
    }, []),
  );

  const handleDelete = (id, name, recipeCount) => {
    Alert.alert(
      "Eliminar Grupo",
      `¿Estás seguro de que deseas borrar el grupo "${name}"? Se perderá la asociación con ${recipeCount || 0} receta(s). Las recetas no se borrarán de tu cuenta, solo saldrán de este grupo.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await api.delete(`/groups/${id}`);
              Alert.alert("Grupo Eliminado", response.data.info);
              fetchGroups();
            } catch (error) {
              Alert.alert("Error", "No se pudo eliminar el grupo");
            }
          },
        },
      ],
    );
  };

  const renderGroup = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => navigation.navigate("GroupRecipes", { group: item })}
    >
      <View style={styles.cardInfo}>
        <Text style={styles.groupName}>{item.name}</Text>
        {item.description ? (
          <Text style={styles.groupDescription}>{item.description}</Text>
        ) : null}
        <Text style={styles.recipeCount}>
          Recetas asociadas: {item.recipe_count || 0}
        </Text>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editBtn]}
          onPress={() => navigation.navigate("GroupForm", { group: item })}
        >
          <Text style={styles.actionText}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteBtn]}
          onPress={() => handleDelete(item.id, item.name, item.recipe_count)}
        >
          <Text style={styles.actionText}>Borrar</Text>
        </TouchableOpacity>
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
      <FlatList
        data={groups}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderGroup}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No tienes grupos creados aún.</Text>
        }
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("GroupForm")}
      >
        <Text style={styles.fabText}>+ Nuevo Grupo</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f6fa" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  listContainer: { padding: 15, paddingBottom: 80 },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  groupName: { fontSize: 18, fontWeight: "bold", color: "#2c3e50" },
  groupDescription: { fontSize: 14, color: "#7f8c8d", marginTop: 5 },
  recipeCount: {
    fontSize: 12,
    color: "#3498db",
    marginTop: 10,
    fontWeight: "bold",
  },
  cardActions: {
    flexDirection: "row",
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 10,
  },
  actionButton: {
    flex: 1,
    padding: 10,
    alignItems: "center",
    borderRadius: 5,
    marginHorizontal: 5,
  },
  editBtn: { backgroundColor: "#f39c12" },
  deleteBtn: { backgroundColor: "#e74c3c" },
  actionText: { color: "#fff", fontWeight: "bold" },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#2ecc71",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 30,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    color: "#7f8c8d",
    fontSize: 16,
  },
});
