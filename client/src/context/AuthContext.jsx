
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import {
  googleLogin,
  refreshAuthSession,
  logoutUser,
  clearAccessToken
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = useCallback(async (credential) => {
    const result = await googleLogin(credential);

    setUser(result.user);

    return result.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser((currentUser) => ({
      ...currentUser,
      ...updatedUser
    }));
  }, []);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const result = await refreshAuthSession();

        if (active) {
          setUser(result.user);
        }
      } catch {
        clearAccessToken();

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
    };

    window.addEventListener(
      "ghumigo:session-expired",
      handleSessionExpired
    );

    return () => {
      window.removeEventListener(
        "ghumigo:session-expired",
        handleSessionExpired
      );
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      updateUser
    }),
    [user, loading, login, logout, updateUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
