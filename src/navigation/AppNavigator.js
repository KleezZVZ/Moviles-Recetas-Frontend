import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useContext } from "react";
import { ActivityIndicator, View } from "react-native";

import { AuthContext } from "../context/AuthContext";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";

import ProfileScreen from "../screens/ProfileScreen";
import RecipeDetailScreen from "../screens/RecipeDetailScreen";
import RecipeFormScreen from "../screens/RecipeFormScreen";
import RecipesListScreen from "../screens/RecipesListScreen";

import GroupFormScreen from "../screens/GroupFormScreen";
import GroupRecipesScreen from "../screens/GroupRecipesScreen";
import GroupsListScreen from "../screens/GroupsListScreen";

import { Ionicons } from "@expo/vector-icons";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#3498db",
        tabBarInactiveTintColor: "gray",

        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === "General") {
            iconName = focused ? "compass" : "compass-outline";
          } else if (route.name === "Personal") {
            iconName = focused ? "book" : "book-outline";
          } else if (route.name === "Groups") {
            iconName = focused ? "people" : "people-outline";
          } else if (route.name === "Profile") {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="General"
        children={() => (
          <RecipesListScreen endpoint="/recipes" title="Todas las Recetas" />
        )}
        options={{ tabBarLabel: "Explorar" }}
      />
      <Tab.Screen
        name="Personal"
        children={() => (
          <RecipesListScreen
            endpoint="/recipes/my-recipes"
            title="Mis Recetas"
            isPersonal={true}
          />
        )}
        options={{ tabBarLabel: "Mis Recetas" }}
      />

      <Tab.Screen
        name="Groups"
        component={GroupsListScreen}
        options={{
          tabBarLabel: "Grupos",
          headerShown: true,
          title: "Mis Grupos",
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: "Perfil",
          headerShown: true,
          title: "Mi Perfil",
        }}
      />
    </Tab.Navigator>
  );
}

function AuthenticatedStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ title: "Detalle de Receta" }}
      />
      <Stack.Screen
        name="RecipeForm"
        component={RecipeFormScreen}
        options={{ title: "Formulario de Receta" }}
      />

      <Stack.Screen
        name="GroupForm"
        component={GroupFormScreen}
        options={{ title: "Formulario de Grupo" }}
      />

      <Stack.Screen
        name="GroupRecipes"
        component={GroupRecipesScreen}
        options={({ route }) => ({ title: route.params.group.name })}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { userToken, isLoading } = useContext(AuthContext);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {userToken == null ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <Stack.Screen name="App" component={AuthenticatedStack} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
