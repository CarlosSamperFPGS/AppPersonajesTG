import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Character } from '../types/character';
import type { ItemPlantilla, SesionActiva } from '../types/user';
import {
  getPersonajesDeUsuario,
  getPersonajesAdmin,
  guardarPersonajes,
  getPersonajes,
  loginUsuario,
  registrarUsuario,
  getCatalogoGlobal,
  guardarCatalogoGlobal,
  enviarItemAPersonaje,
} from '../lib/storage';

export type Vista = 'login' | 'dashboard' | 'personaje' | 'admin';

const SESION_KEY = 'tg_sesion_activa';

interface AppContextType {
  // Auth
  sesion: SesionActiva | null;
  login: (username: string, password: string) => boolean;
  registrar: (username: string, password: string) => boolean;
  logout: () => void;

  // Vista
  vista: Vista;
  irA: (v: Vista) => void;

  // Personajes del usuario activo
  personajes: Character[];
  personajeActivo: Character | null;
  seleccionarPersonaje: (id: string) => void;
  agregarPersonaje: (p: Character) => void;
  actualizarPersonaje: (p: Character) => void;
  eliminarPersonaje: (id: string) => void;
  volverAlDashboard: () => void;

  // Admin
  todosPersonajes: Character[];
  recargarTodos: () => void;
  catalogoGlobal: ItemPlantilla[];
  agregarAlCatalogo: (item: ItemPlantilla) => void;
  eliminarDelCatalogo: (id: string) => void;
  enviarItem: (plantilla: ItemPlantilla, personajeId: string) => void;
}

const AppCtx = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<SesionActiva | null>(() => {
    try {
      const s = localStorage.getItem(SESION_KEY);
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  });

  const [vista, setVista] = useState<Vista>(() => sesion ? 'dashboard' : 'login');
  const [personajes, setPersonajes] = useState<Character[]>([]);
  const [personajeActivo, setPersonajeActivo] = useState<Character | null>(null);
  const [todosPersonajes, setTodosPersonajes] = useState<Character[]>([]);
  const [catalogoGlobal, setCatalogoGlobal] = useState<ItemPlantilla[]>([]);

  // Cargar datos cuando cambia la sesión
  useEffect(() => {
    if (!sesion) { setPersonajes([]); setTodosPersonajes([]); return; }
    const misPersonajes = getPersonajesDeUsuario(sesion.userId);
    setPersonajes(misPersonajes);
    if (sesion.rol === 'admin') {
      setTodosPersonajes(getPersonajesAdmin());
      setCatalogoGlobal(getCatalogoGlobal());
    }
  }, [sesion]);

  // ── Auth ──────────────────────────────────────────────────────────────────
  const login = useCallback((username: string, password: string): boolean => {
    const usuario = loginUsuario(username, password);
    if (!usuario) return false;
    const s: SesionActiva = { userId: usuario.id, username: usuario.username, rol: usuario.rol };
    setSesion(s);
    localStorage.setItem(SESION_KEY, JSON.stringify(s));
    setVista('dashboard');
    return true;
  }, []);

  const registrar = useCallback((username: string, password: string): boolean => {
    const nuevo = registrarUsuario(username, password);
    if (!nuevo) return false;
    const s: SesionActiva = { userId: nuevo.id, username: nuevo.username, rol: nuevo.rol };
    setSesion(s);
    localStorage.setItem(SESION_KEY, JSON.stringify(s));
    setVista('dashboard');
    return true;
  }, []);

  const logout = useCallback(() => {
    setSesion(null);
    setPersonajeActivo(null);
    setPersonajes([]);
    localStorage.removeItem(SESION_KEY);
    setVista('login');
  }, []);

  // ── Navegación ───────────────────────────────────────────────────────────
  const irA = useCallback((v: Vista) => setVista(v), []);

  // ── CRUD Personajes ──────────────────────────────────────────────────────

  const seleccionarPersonaje = useCallback((id: string) => {
    // Si somos admin, buscamos en `todosPersonajes` (obtenido al vuelo para la selección).
    // Si no, en nuestros `personajes`.
    const pool = sesion?.rol === 'admin' ? getPersonajesAdmin() : personajes;
    const p = pool.find(x => x.id === id) ?? null;
    setPersonajeActivo(p);
    if (p) setVista('personaje');
  }, [personajes, sesion]);

  const agregarPersonaje = useCallback((p: Character) => {
    if (!sesion) return;
    const conOwner = { ...p, ownerId: sesion.userId };
    const todos = getPersonajes();
    const nueva = [...todos, conOwner];
    guardarPersonajes(nueva);
    setPersonajes(getPersonajesDeUsuario(sesion.userId));
    setPersonajeActivo(conOwner);
    setVista('personaje');
  }, [sesion]);

  const actualizarPersonaje = useCallback((p: Character) => {
    const todos = getPersonajes();
    const nueva = todos.map(x => x.id === p.id ? p : x);
    guardarPersonajes(nueva);
    if (sesion) setPersonajes(getPersonajesDeUsuario(sesion.userId));
    setPersonajeActivo(p);
  }, [sesion]);

  const eliminarPersonaje = useCallback((id: string) => {
    const todos = getPersonajes();
    guardarPersonajes(todos.filter(x => x.id !== id));
    if (sesion) setPersonajes(getPersonajesDeUsuario(sesion.userId));
    setPersonajeActivo(null);
    setVista('dashboard');
  }, [sesion]);

  const volverAlDashboard = useCallback(() => {
    setPersonajeActivo(null);
    setVista('dashboard');
  }, []);

  // ── Admin ─────────────────────────────────────────────────────────────────
  const recargarTodos = useCallback(() => {
    setTodosPersonajes(getPersonajesAdmin());
  }, []);

  const agregarAlCatalogo = useCallback((item: ItemPlantilla) => {
    const nuevo = [...catalogoGlobal, item];
    guardarCatalogoGlobal(nuevo);
    setCatalogoGlobal(nuevo);
  }, [catalogoGlobal]);

  const eliminarDelCatalogo = useCallback((id: string) => {
    const nuevo = catalogoGlobal.filter(x => x.id !== id);
    guardarCatalogoGlobal(nuevo);
    setCatalogoGlobal(nuevo);
  }, [catalogoGlobal]);

  const enviarItem = useCallback((plantilla: ItemPlantilla, personajeId: string) => {
    const actualizados = enviarItemAPersonaje(plantilla, personajeId);
    guardarPersonajes(actualizados);
    setTodosPersonajes(actualizados);
    if (sesion) setPersonajes(getPersonajesDeUsuario(sesion.userId));
  }, [sesion]);

  return (
    <AppCtx.Provider value={{
      sesion, login, registrar, logout,
      vista, irA,
      personajes, personajeActivo,
      seleccionarPersonaje, agregarPersonaje, actualizarPersonaje, eliminarPersonaje, volverAlDashboard,
      todosPersonajes, recargarTodos,
      catalogoGlobal, agregarAlCatalogo, eliminarDelCatalogo, enviarItem,
    }}>
      {children}
    </AppCtx.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}

// Alias compatibles con código antiguo que usaba usePersonajes
export const usePersonajes = useApp;
