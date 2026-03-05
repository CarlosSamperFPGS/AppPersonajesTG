import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, User, Sword, Book, X, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TRASFONDOS } from '../lib/trasfondos';
import { crearPersonajeVacio } from '../lib/storage';

const RAZAS = [
  'Humano', 'Elfo', 'Enano', 'Mediano', 'Gnomo',
  'Tiefling', 'Draconido', 'Semiorco', 'Semielfo', 'Aasimar',
];

const CLASES = [
  'Bárbaro', 'Bardo', 'Clérigo', 'Druida', 'Explorador',
  'Guerrero', 'Hechicero', 'Mago', 'Monje', 'Paladín',
  'Pícaro', 'Brujo',
];

interface CreadorPersonajeProps {
  onCancelar: () => void;
}

type PasoId = 'nombre' | 'raza' | 'clase' | 'trasfondo';

const PASOS: { id: PasoId; label: string; icono: React.ReactNode }[] = [
  { id: 'nombre',    label: 'Nombre',    icono: <User size={14} /> },
  { id: 'raza',      label: 'Raza',      icono: <Sparkles size={14} /> },
  { id: 'clase',     label: 'Clase',     icono: <Sword size={14} /> },
  { id: 'trasfondo', label: 'Trasfondo', icono: <Book size={14} /> },
];

export function CreadorPersonaje({ onCancelar }: CreadorPersonajeProps) {
  const { agregarPersonaje } = useApp();
  const [paso, setPaso] = useState(0);
  const [nombre, setNombre] = useState('');
  const [raza, setRaza] = useState('');
  const [clase, setClase] = useState('');
  const [trasfondoNombre, setTrasfondoNombre] = useState('');
  const [error, setError] = useState('');

  const puedeAvanzar = () => {
    setError('');
    switch (paso) {
      case 0: if (!nombre.trim()) { setError('Escribe un nombre para tu personaje'); return false; } return true;
      case 1: if (!raza) { setError('Selecciona una raza'); return false; } return true;
      case 2: if (!clase) { setError('Selecciona una clase'); return false; } return true;
      case 3: return true;
    }
    return true;
  };

  const avanzar = () => { if (puedeAvanzar()) setPaso(p => Math.min(p + 1, PASOS.length - 1)); };
  const retroceder = () => { setError(''); setPaso(p => Math.max(p - 1, 0)); };

  const crear = () => {
    if (!puedeAvanzar()) return;
    const trasfondoData = TRASFONDOS.find(t => t.nombre === trasfondoNombre);
    const personaje = crearPersonajeVacio(
      nombre.trim(),
      raza,
      clase,
      trasfondoNombre,
      trasfondoData?.proficienciasArmadura ?? [],
      trasfondoData?.proficienciasArmas ?? [],
    );
    // agregarPersonaje en AppContext ya navega a 'personaje' automáticamente
    agregarPersonaje(personaje);
  };

  const trasfondoActual = TRASFONDOS.find(t => t.nombre === trasfondoNombre);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
      onClick={e => e.target === e.currentTarget && onCancelar?.()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 20 }}
        transition={{ duration: 0.2 }}
        style={{
          background: '#1f2833',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 16,
          width: '100%',
          maxWidth: 520,
          maxHeight: '90vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{ padding: '20px 24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#fff', margin: 0 }}>Nuevo Personaje</h2>
            <p style={{ fontSize: 12, color: 'rgba(197,198,199,0.5)', margin: '2px 0 0' }}>
              D&D TG Edition 2026
            </p>
          </div>
          <button onClick={onCancelar} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(197,198,199,0.4)', padding: 4 }}>
            <X size={18} />
          </button>
        </div>

        {/* Indicador de pasos */}
        <div style={{ padding: '16px 24px 0', flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {PASOS.map((p, i) => (
              <div key={p.id} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 4, flexDirection: 'column' }}>
                <div style={{
                  height: 3,
                  borderRadius: 2,
                  background: i <= paso ? 'var(--accent)' : 'rgba(255,255,255,0.08)',
                  width: '100%',
                  transition: 'background 0.3s',
                }} />
                <span style={{
                  fontSize: 10,
                  color: i === paso ? 'var(--accent)' : i < paso ? 'rgba(197,198,199,0.4)' : 'rgba(197,198,199,0.2)',
                  display: 'flex', alignItems: 'center', gap: 3,
                }}>
                  {p.icono} {p.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Contenido del paso */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={paso}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.15 }}
            >
              {/* PASO 0: Nombre */}
              {paso === 0 && (
                <div>
                  <label style={{ fontSize: 12, color: 'rgba(197,198,199,0.6)', display: 'block', marginBottom: 8 }}>
                    ¿Cómo se llama tu aventurero?
                  </label>
                  <input
                    autoFocus
                    value={nombre}
                    onChange={e => setNombre(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && avanzar()}
                    placeholder="Ej. Aldric Tempestblade"
                    style={{
                      width: '100%',
                      background: '#0b0c10',
                      border: `1px solid ${nombre ? 'var(--accent)' : 'rgba(255,255,255,0.08)'}`,
                      borderRadius: 8,
                      padding: '10px 14px',
                      fontSize: 16,
                      color: '#fff',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'border-color 0.2s',
                    }}
                  />
                </div>
              )}

              {/* PASO 1: Raza */}
              {paso === 1 && (
                <div>
                  <label style={{ fontSize: 12, color: 'rgba(197,198,199,0.6)', display: 'block', marginBottom: 10 }}>
                    Elige una raza
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                    {RAZAS.map(r => (
                      <button
                        key={r}
                        onClick={() => setRaza(r)}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 8,
                          border: `1px solid ${raza === r ? 'var(--accent)' : 'rgba(255,255,255,0.06)'}`,
                          background: raza === r ? 'var(--accent-dim)' : 'rgba(255,255,255,0.02)',
                          color: raza === r ? 'var(--accent)' : '#c5c6c7',
                          fontSize: 13,
                          cursor: 'pointer',
                          fontWeight: raza === r ? 600 : 400,
                          transition: 'all 0.15s',
                          textAlign: 'left',
                        }}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* PASO 2: Clase */}
              {paso === 2 && (
                <div>
                  <label style={{ fontSize: 12, color: 'rgba(197,198,199,0.6)', display: 'block', marginBottom: 10 }}>
                    Elige una clase
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                    {CLASES.map(c => (
                      <button
                        key={c}
                        onClick={() => setClase(c)}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 8,
                          border: `1px solid ${clase === c ? 'var(--accent)' : 'rgba(255,255,255,0.06)'}`,
                          background: clase === c ? 'var(--accent-dim)' : 'rgba(255,255,255,0.02)',
                          color: clase === c ? 'var(--accent)' : '#c5c6c7',
                          fontSize: 13,
                          cursor: 'pointer',
                          fontWeight: clase === c ? 600 : 400,
                          transition: 'all 0.15s',
                          textAlign: 'left',
                        }}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* PASO 3: Trasfondo */}
              {paso === 3 && (
                <div>
                  <label style={{ fontSize: 12, color: 'rgba(197,198,199,0.6)', display: 'block', marginBottom: 10 }}>
                    Elige un trasfondo <span style={{ color: 'rgba(197,198,199,0.3)' }}>(opcional)</span>
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {TRASFONDOS.map(t => (
                      <button
                        key={t.nombre}
                        onClick={() => setTrasfondoNombre(prev => prev === t.nombre ? '' : t.nombre)}
                        style={{
                          padding: '10px 14px',
                          borderRadius: 8,
                          border: `1px solid ${trasfondoNombre === t.nombre ? 'var(--accent)' : 'rgba(255,255,255,0.06)'}`,
                          background: trasfondoNombre === t.nombre ? 'var(--accent-dim)' : 'rgba(255,255,255,0.02)',
                          color: trasfondoNombre === t.nombre ? 'var(--accent)' : '#c5c6c7',
                          fontSize: 12,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s',
                        }}
                      >
                        <div style={{ fontWeight: trasfondoNombre === t.nombre ? 600 : 400 }}>{t.nombre}</div>
                        <div style={{ fontSize: 10, color: 'rgba(197,198,199,0.4)', marginTop: 2 }}>
                          {t.proficienciasArmadura.length > 0 && `🛡 ${t.proficienciasArmadura.join(', ')} · `}
                          {t.proficienciasArmas.length > 0 && `⚔ ${t.proficienciasArmas.slice(0, 3).join(', ')}${t.proficienciasArmas.length > 3 ? '…' : ''}`}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Resumen del trasfondo seleccionado */}
                  {trasfondoActual && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        marginTop: 12,
                        padding: '10px 14px',
                        borderRadius: 8,
                        background: 'rgba(0,0,0,0.3)',
                        border: '1px solid var(--accent)',
                        fontSize: 11,
                        color: 'rgba(197,198,199,0.7)',
                      }}
                    >
                      <div style={{ fontWeight: 600, color: 'var(--accent)', marginBottom: 4 }}>Proficiencias asignadas</div>
                      {trasfondoActual.proficienciasArmadura.length > 0 && (
                        <div>🛡 <strong>Armadura:</strong> {trasfondoActual.proficienciasArmadura.join(', ')}</div>
                      )}
                      {trasfondoActual.proficienciasArmas.length > 0 && (
                        <div>⚔ <strong>Armas:</strong> {trasfondoActual.proficienciasArmas.join(', ')}</div>
                      )}
                    </motion.div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {error && (
            <p style={{ color: '#ff6b6b', fontSize: 12, marginTop: 10 }}>{error}</p>
          )}
        </div>

        {/* Footer Navegación */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          justifyContent: 'space-between',
          gap: 10,
          flexShrink: 0,
        }}>
          <div>
            <button
              onClick={retroceder}
              disabled={paso === 0}
              style={{
                padding: '9px 16px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(255,255,255,0.03)',
                color: '#c5c6c7',
                fontSize: 13,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                opacity: paso === 0 ? 0.5 : 1,
              }}
            >
              <ChevronLeft size={14} /> Atrás
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={onCancelar}
              style={{
                padding: '9px 16px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(255,255,255,0.03)',
                color: '#c5c6c7',
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              Cancelar
            </button>

            {paso < PASOS.length - 1 ? (
              <button
                onClick={avanzar}
                style={{
                  padding: '9px 20px',
                  borderRadius: 8,
                  border: 'none',
                  background: 'var(--accent)',
                  color: '#0b0c10',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                Siguiente <ChevronRight size={14} />
              </button>
            ) : (
              <button
                onClick={crear}
                style={{
                  padding: '9px 20px',
                  borderRadius: 8,
                  border: 'none',
                  background: 'var(--accent)',
                  color: '#0b0c10',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Sparkles size={14} /> Crear Personaje
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
