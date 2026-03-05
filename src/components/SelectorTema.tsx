import { useState } from 'react';
import { Settings, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme, TEMAS } from '../context/ThemeContext';

export function SelectorTema() {
  const { tema, setTema } = useTheme();
  const [abierto, setAbierto] = useState(false);

  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <button
        onClick={() => setAbierto(v => !v)}
        title="Cambiar tema visual"
        style={{
          width: 32, height: 32, borderRadius: 8,
          border: `1px solid ${abierto ? 'var(--accent)' : 'rgba(255,255,255,0.08)'}`,
          background: abierto ? 'var(--accent-dim)' : 'rgba(255,255,255,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: 'var(--accent)', transition: 'all 0.15s',
        }}
      >
        <Settings style={{ width: 14, height: 14 }} />
      </button>

      <AnimatePresence>
        {abierto && (
          <>
            <div style={{ position: 'fixed', inset: 0, zIndex: 9998 }} onClick={() => setAbierto(false)} />
            <motion.div
              initial={{ opacity: 0, y: 4, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.97 }}
              transition={{ duration: 0.12 }}
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: 8,
                zIndex: 9999,
                background: '#1a2230',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12,
                padding: '12px 14px',
                minWidth: 220,
                boxShadow: '0 12px 40px rgba(0,0,0,0.7)',
              }}
            >
              <p style={{
                fontSize: 9, color: 'rgba(197,198,199,0.35)',
                textTransform: 'uppercase', letterSpacing: 1.5,
                marginBottom: 10, fontWeight: 700,
              }}>
                🎨 Tema Visual
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {TEMAS.map(t => (
                  <button
                    key={t.id}
                    onClick={() => { setTema(t); setAbierto(false); }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '7px 8px', borderRadius: 8, border: 'none',
                      background: tema.id === t.id ? 'rgba(255,255,255,0.07)' : 'transparent',
                      cursor: 'pointer', width: '100%', textAlign: 'left',
                      transition: 'background 0.1s',
                    }}
                  >
                    {/* Muestra el acento del tema, no el activo */}
                    <span style={{
                      width: 18, height: 18, borderRadius: '50%',
                      background: t.accent, flexShrink: 0, display: 'inline-block',
                      boxShadow: tema.id === t.id ? `0 0 10px ${t.accent}88` : 'none',
                      border: tema.id === t.id ? `2px solid ${t.accent}` : '2px solid rgba(255,255,255,0.1)',
                      transition: 'all 0.15s',
                    }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 12, color: tema.id === t.id ? t.accent : '#c5c6c7', margin: 0, fontWeight: tema.id === t.id ? 600 : 400 }}>{t.nombre}</p>
                    </div>
                    {tema.id === t.id && (
                      <Check style={{ width: 13, height: 13, color: t.accent, flexShrink: 0 }} />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
