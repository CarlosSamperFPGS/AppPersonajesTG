import { useState, useRef } from 'react';
import { Settings, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccent, COLORES_ACENTO } from '../context/AccentContext';

export function SelectorAcento() {
  const { acento, setAcento } = useAccent();
  const [abierto, setAbierto] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  const getPopoverPos = () => {
    if (!btnRef.current) return { bottom: 48, left: 8 };
    const rect = btnRef.current.getBoundingClientRect();
    return { bottom: window.innerHeight - rect.top + 6, left: rect.left };
  };

  const pos = getPopoverPos();

  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <button
        ref={btnRef}
        onClick={() => setAbierto(v => !v)}
        title="Ajustes de color de acento"
        style={{
          width: 32, height: 32, borderRadius: 8,
          border: `1px solid ${abierto ? 'var(--accent)' : 'rgba(255,255,255,0.08)'}`,
          background: abierto ? 'var(--accent-dim)' : 'rgba(255,255,255,0.04)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: 'var(--accent)',
          transition: 'all 0.15s',
        }}
      >
        <Settings style={{ width: 14, height: 14 }} />
      </button>

      <AnimatePresence>
        {abierto && (
          <>
            {/* Overlay invisible para cerrar al hacer clic fuera */}
            <div
              style={{ position: 'fixed', inset: 0, zIndex: 9998 }}
              onClick={() => setAbierto(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 4, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.97 }}
              transition={{ duration: 0.12 }}
              style={{
                position: 'fixed',
                bottom: pos.bottom,
                left: pos.left,
                zIndex: 9999,
                background: '#1a2230',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 10,
                padding: '10px 12px',
                minWidth: 210,
                boxShadow: '0 12px 40px rgba(0,0,0,0.7)',
              }}
            >
              <p style={{
                fontSize: 9, color: 'rgba(197,198,199,0.35)',
                textTransform: 'uppercase', letterSpacing: 1.5,
                marginBottom: 10, fontWeight: 700,
              }}>
                Color de Acento
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {COLORES_ACENTO.map(color => (
                  <button
                    key={color.clase}
                    onClick={() => { setAcento(color); setAbierto(false); }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '6px 8px', borderRadius: 7, border: 'none',
                      background: acento.clase === color.clase ? 'rgba(255,255,255,0.07)' : 'transparent',
                      cursor: 'pointer', width: '100%', textAlign: 'left',
                      transition: 'background 0.1s',
                    }}
                  >
                    <span style={{
                      width: 16, height: 16, borderRadius: '50%',
                      background: color.variable, flexShrink: 0, display: 'inline-block',
                      boxShadow: acento.clase === color.clase ? `0 0 8px ${color.variable}99` : 'none',
                      border: acento.clase === color.clase ? `2px solid ${color.variable}` : '2px solid transparent',
                    }} />
                    <span style={{ fontSize: 12, color: '#c5c6c7', flex: 1 }}>{color.nombre}</span>
                    {acento.clase === color.clase && (
                      <Check style={{ width: 12, height: 12, color: color.variable, flexShrink: 0 }} />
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
