import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [userToken, setUserToken] = useState(
    () => localStorage.getItem("zomato_user_token") || ""
  );
  const [userEmail, setUserEmail] = useState(
    () => localStorage.getItem("zomato_user_email") || ""
  );
  const [riderToken, setRiderToken] = useState(
    () => localStorage.getItem("zomato_rider_token") || ""
  );

  const saveUserSession = (token, email) => {
    localStorage.setItem("zomato_user_token", token);
    localStorage.setItem("zomato_user_email", email);
    setUserToken(token);
    setUserEmail(email);
  };

  const clearUserSession = () => {
    localStorage.removeItem("zomato_user_token");
    localStorage.removeItem("zomato_user_email");
    setUserToken("");
    setUserEmail("");
  };

  const saveRiderSession = (token) => {
    localStorage.setItem("zomato_rider_token", token);
    setRiderToken(token);
  };

  const clearRiderSession = () => {
    localStorage.removeItem("zomato_rider_token");
    setRiderToken("");
  };

  return (
    <AuthContext.Provider
      value={{
        userToken,
        userEmail,
        riderToken,
        saveUserSession,
        clearUserSession,
        saveRiderSession,
        clearRiderSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
