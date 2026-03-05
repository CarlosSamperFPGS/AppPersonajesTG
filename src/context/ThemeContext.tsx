// ─── SISTEMA DE TEMAS ────────────────────────────────────────────────────────

export type Tema = {
  id: string;
  nombre: string;
  accent: string;
  accentDim: string;   // accent + transparencia
  surfaceAlt: string;  // tono de fondo secundario sutil
  glow: string;        // sombra de glow para elementos activos
};

export const TEMAS: Tema[] = [
  {
    id: 'ethereal',
    nombre: 'Noche Ethereal',
    accent: '#45a6fa',
    accentDim: '#45a6fa22',
    surfaceAlt: '#0d1520',
    glow: '0 0 16px #45a6fa44',
  },
  {
    id: 'bosque',
    nombre: 'Bosque Ancestral',
    accent: '#4cff72',
    accentDim: '#4cff7222',
    surfaceAlt: '#0a1410',
    glow: '0 0 16px #4cff7244',
  },
  {
    id: 'dragon',
    nombre: 'Sangre de Dragón',
    accent: '#ff3b3b',
    accentDim: '#ff3b3b22',
    surfaceAlt: '#1a0808',
    glow: '0 0 16px #ff3b3b44',
  },
  {
    id: 'arcano',
    nombre: 'Vacío Arcano',
    accent: '#9b59ff',
    accentDim: '#9b59ff22',
    surfaceAlt: '#0f0a1a',
    glow: '0 0 16px #9b59ff44',
  },
  {
    id: 'enano',
    nombre: 'Oro de Enano',
    accent: '#d4af37',
    accentDim: '#d4af3722',
    surfaceAlt: '#15120a',
    glow: '0 0 16px #d4af3744',
  },
  {
    id: 'minimal',
    nombre: 'Minimalista',
    accent: '#e0e0e0',
    accentDim: '#e0e0e015',
    surfaceAlt: '#111318',
    glow: '0 0 12px #e0e0e022',
  },
];

const STORAGE_KEY_TEMA = 'tg_tema';

import { createContext, useContext, useState, useEffect } from 'react';

interface ThemeContextType {
  tema: Tema;
  setTema: (t: Tema) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [tema, setTemaState] = useState<Tema>(() => {
    const guardado = localStorage.getItem(STORAGE_KEY_TEMA);
    return TEMAS.find(t => t.id === guardado) ?? TEMAS[0];
  });

  useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty('--accent', tema.accent);
    r.style.setProperty('--accent-dim', tema.accentDim);
    r.style.setProperty('--surface-alt', tema.surfaceAlt);
    r.style.setProperty('--glow', tema.glow);
    localStorage.setItem(STORAGE_KEY_TEMA, tema.id);
  }, [tema]);

  return (
    <ThemeContext.Provider value={{ tema, setTema: setTemaState }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme debe usarse dentro de ThemeProvider');
  return ctx;
}
