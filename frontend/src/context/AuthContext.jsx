import { createContext, useContext, useState } from "react";
import { apiPost, apiPut, leerSesion, guardarSesion } from "../api/api";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  // Al cargar la página miramos si ya había una sesión guardada
  const [user, setUser] = useState(() => leerSesion()?.usuario || null);

  const login = async (email, password) => {
    const sesion = await apiPost("/auth/login", { email, password });
    guardarSesion(sesion);
    setUser(sesion.usuario);
    return sesion.usuario;
  };

  const registro = async (name, email, password) => {
    const sesion = await apiPost("/auth/register", { name, email, password });
    guardarSesion(sesion);
    setUser(sesion.usuario);
    return sesion.usuario;
  };

  const actualizarPerfil = async (name, email) => {
    const usuario = await apiPut("/users/me", { name, email });
    guardarSesion({ ...leerSesion(), usuario });
    setUser(usuario);
  };

  const logout = () => {
    guardarSesion(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, registro, actualizarPerfil, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
