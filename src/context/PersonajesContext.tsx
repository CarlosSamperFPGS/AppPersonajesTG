import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { Character } from '../types/character';
import { getPersonajes, guardarPersonajes } from '../lib/storage';

interface PersonajesContextType {
  personajes: Character[];
  personajeActivo: Character | null;
  seleccionarPersonaje: (id: string) => void;
  agregarPersonaje: (personaje: Character) => void;
  actualizarPersonaje: (personaje: Character) => void;
  eliminarPersonaje: (id: string) => void;
  volverAlDashboard: () => void;
  setPersonajeActivo: (p: Character | null) => void;
}

const PersonajesContext = createContext<PersonajesContextType | undefined>(undefined);

export function PersonajesProvider({ children }: { children: ReactNode }) {
  const [personajes, setPersonajes] = useState<Character[]>(() => getPersonajes());
  const [personajeActivo, setPersonajeActivo] = useState<Character | null>(null);

  const seleccionarPersonaje = useCallback((id: string) => {
    const p = personajes.find((x) => x.id === id) ?? null;
    setPersonajeActivo(p);
  }, [personajes]);

  const agregarPersonaje = useCallback((personaje: Character) => {
    setPersonajes((prev) => {
      const siguiente = [...prev, personaje];
      guardarPersonajes(siguiente);
      return siguiente;
    });
    setPersonajeActivo(personaje);
  }, []);

  const actualizarPersonaje = useCallback((personaje: Character) => {
    setPersonajes((prev) => {
      const siguiente = prev.map((p) => (p.id === personaje.id ? personaje : p));
      guardarPersonajes(siguiente);
      return siguiente;
    });
    setPersonajeActivo(personaje);
  }, []);

  const eliminarPersonaje = useCallback((id: string) => {
    setPersonajes((prev) => {
      const siguiente = prev.filter((p) => p.id !== id);
      guardarPersonajes(siguiente);
      return siguiente;
    });
    setPersonajeActivo(null);
  }, []);

  const volverAlDashboard = useCallback(() => {
    setPersonajeActivo(null);
  }, []);

  return (
    <PersonajesContext.Provider
      value={{
        personajes,
        personajeActivo,
        seleccionarPersonaje,
        agregarPersonaje,
        actualizarPersonaje,
        eliminarPersonaje,
        volverAlDashboard,
        setPersonajeActivo,
      }}
    >
      {children}
    </PersonajesContext.Provider>
  );
}

export function usePersonajes() {
  const ctx = useContext(PersonajesContext);
  if (!ctx) throw new Error('usePersonajes debe usarse dentro de PersonajesProvider');
  return ctx;
}
