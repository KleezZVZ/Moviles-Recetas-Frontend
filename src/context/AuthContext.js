import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useEffect, useState } from "react";
import api from "../api/axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userToken, setUserToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkLoginStatus = async () => {
    try {
      const token = await AsyncStorage.getItem("userToken");
      if (token) {
        const response = await api.get("/auth/me");
        setUserToken(token);
        setUser(response.data);
      }
    } catch (e) {
      console.log("Error restaurando sesión:", e.message);
      await AsyncStorage.removeItem("userToken");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password });
      const { token, user: userData } = response.data;

      await AsyncStorage.setItem("userToken", token);
      setUserToken(token);
      setUser(userData);
    } catch (error) {
      throw parseError(error);
    }
  };

  const register = async (name, email, password) => {
    try {
      const response = await api.post("/auth/register", {
        name,
        email,
        password,
      });
      const { token, user: userData } = response.data;

      await AsyncStorage.setItem("userToken", token);
      setUserToken(token);
      setUser(userData);
    } catch (error) {
      throw parseError(error);
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem("userToken");
    setUserToken(null);
    setUser(null);
  };

  const updateProfile = async (name, email) => {
    try {
      const response = await api.put("/auth/profile", { name, email });
      // Tu backend devuelve directamente el objeto del usuario modificado
      setUser(response.data);
      return response.data;
    } catch (error) {
      throw parseError(error);
    }
  };

  const deleteAccount = async () => {
    try {
      await api.delete("/auth/account");
      await logout(); // Limpiamos los tokens locales tras borrar la BD
    } catch (error) {
      throw parseError(error);
    }
  };

  const parseError = (error) => {
    if (error.response && error.response.data) {
      if (error.response.data.errors) {
        return error.response.data.errors[0].msg;
      }
      if (error.response.data.error) {
        return error.response.data.error;
      }
    }
    return "Ocurrió un problema de conexión con el servidor.";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userToken,
        isLoading,
        login,
        register,
        logout,
        updateProfile, // Expuesto para la vista de perfil
        deleteAccount, // Expuesto para la vista de perfil
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
