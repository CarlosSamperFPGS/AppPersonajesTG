import { createContext, useContext, useState, useEffect } from 'react';

export type ColorAcento = {
  nombre: string;
  variable: string; // valor hex del color
  clase: string;    // nombre interno
};

export const COLORES_ACENTO: ColorAcento[] = [
  { nombre: 'Cian (Default)', variable: '#66fcf1', clase: 'cian' },
  { nombre: 'Blanco',         variable: '#f0f0f0', clase: 'blanco' },
  { nombre: 'Azul Claro',     variable: '#45a6fa', clase: 'azul' },
  { nombre: 'Verde Puro',     variable: '#4cff72', clase: 'verde' },
  { nombre: 'Morado Intenso', variable: '#9b59ff', clase: 'morado' },
  { nombre: 'Rojo Vivo',      variable: '#ff3b3b', clase: 'rojo' },
  { nombre: 'Amarillo Oro',   variable: '#d4af37', clase: 'amarillo' },
];

const STORAGE_ACENTO = 'tg_acento';

interface AccentContextType {
  acento: ColorAcento;
  setAcento: (c: ColorAcento) => void;
}

const AccentContext = createContext<AccentContextType | null>(null);

export function AccentProvider({ children }: { children: React.ReactNode }) {
  const [acento, setAcentoState] = useState<ColorAcento>(() => {
    const guardado = localStorage.getItem(STORAGE_ACENTO);
    if (guardado) {
      const encontrado = COLORES_ACENTO.find(c => c.clase === guardado);
      if (encontrado) return encontrado;
    }
    return COLORES_ACENTO[0];
  });

  useEffect(() => {
    // Aplica el color como CSS variable en el root
    document.documentElement.style.setProperty('--accent', acento.variable);
    // Color más suave para fondos/highlights
    document.documentElement.style.setProperty('--accent-dim', acento.variable + '22');
    localStorage.setItem(STORAGE_ACENTO, acento.clase);
  }, [acento]);

  const setAcento = (c: ColorAcento) => setAcentoState(c);

  return (
    <AccentContext.Provider value={{ acento, setAcento }}>
      {children}
    </AccentContext.Provider>
  );
}

export function useAccent() {
  const ctx = useContext(AccentContext);
  if (!ctx) throw new Error('useAccent debe usarse dentro de AccentProvider');
  return ctx;
}
