import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { login as apiLogin, register as apiRegister } from "../api/authApi";

const AuthContext = createContext();

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  /**
   * Clear all authentication data from state and localStorage
   * Called on logout or when token becomes invalid
   */
  const clearAuth = useCallback(() => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setToken(null);
    setUser(null);
  }, []);

  /**
   * Set authentication data in state and localStorage
   */
  const setAuth = useCallback((tokenData, userData) => {
    localStorage.setItem("auth_token", tokenData);
    localStorage.setItem("auth_user", JSON.stringify(userData));
    setToken(tokenData);
    setUser(userData);
  }, []);

  /**
   * Logout user and redirect to login
   */
  const logout = useCallback(() => {
    clearAuth();
    navigate("/login");
  }, [clearAuth, navigate]);

  useEffect(() => {
    // Initialize auth state from localStorage
    const storedToken = localStorage.getItem("auth_token");
    const storedUser = localStorage.getItem("auth_user");

    if (storedToken && storedUser) {
      try {
        // Verify user data is valid JSON
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
      } catch (e) {
        // Clear corrupted data
        console.error("Corrupted auth data found, clearing:", e);
        clearAuth();
      }
    }
    setLoading(false);
  }, [clearAuth]);

  // Listen for storage events (e.g., token cleared in another tab)
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === "auth_token" || event.key === "auth_user") {
        // Token was modified/removed, sync state
        const newToken = localStorage.getItem("auth_token");
        const newUser = localStorage.getItem("auth_user");

        if (!newToken || !newUser) {
          clearAuth();
        } else {
          try {
            setToken(newToken);
            setUser(JSON.parse(newUser));
          } catch (e) {
            clearAuth();
          }
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [clearAuth]);

  const login = async (email, password) => {
    try {
      const data = await apiLogin(email, password);
      if (data.success) {
        setAuth(data.token, data.user);
        return { success: true, user: data.user };
      }
      return { success: false, message: data.message || "Login failed" };
    } catch (error) {
      return { success: false, message: "Login failed. Please try again." };
    }
  };

   const register = async (name, email, phone, password) => {
     try {
       const data = await apiRegister(name, email, phone, password);
       if (data.success) {
         setAuth(data.token, data.user);
         return { success: true, user: data.user };
       }
       return { success: false, message: data.message || "Registration failed" };
     } catch (error) {
       return { success: false, message: "Registration failed. Please try again." };
     }
   };

  const hasPermission = (requiredRoles) => {
    if (!user) return false;
    if (Array.isArray(requiredRoles)) {
      return requiredRoles.includes(user.role);
    }
    return user.role === requiredRoles;
  };

  const value = {
    user,
    token,
    loading,
    login,
    signup,
    logout,
    clearAuth,
    hasPermission,
    isAuthenticated: !!user && !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};