import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Shield, ChevronRight, User, LogOut, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CreadorPersonaje } from './CreadorPersonaje';
import type { Character } from '../types/character';
import { SelectorTema } from './SelectorTema';

export function Dashboard() {
  const { personajes, seleccionarPersonaje, eliminarPersonaje, logout, sesion, irA } = useApp();
  const [creando, setCreando] = useState(false);

  if (creando) {
    return <CreadorPersonaje onCancelar={personajes.length > 0 ? () => setCreando(false) : undefined} />;
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0b0c10', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(31,40,51,0.6)', backdropFilter: 'blur(8px)', padding: '14px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent)', margin: 0, letterSpacing: 2 }}>D&D TG Edition 2026</h1>
          <p style={{ fontSize: 11, color: 'rgba(197,198,199,0.4)', margin: '2px 0 0' }}>
            Sesión: <span style={{ color: 'rgba(197,198,199,0.7)' }}>{sesion?.username}</span>
            {sesion?.rol === 'admin' && <span style={{ marginLeft: 8, color: '#d4af37', fontSize: 9, border: '1px solid rgba(212,175,55,0.4)', borderRadius: 4, padding: '1px 5px', background: 'rgba(212,175,55,0.06)' }}>ADMIN</span>}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SelectorTema />
          {sesion?.rol === 'admin' && (
            <button
              onClick={() => irA('admin')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, border: '1px solid rgba(212,175,55,0.3)', background: 'rgba(212,175,55,0.06)', color: '#d4af37', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
            >
              <Settings style={{ width: 13, height: 13 }} /> Panel Admin
            </button>
          )}
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => setCreando(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', borderRadius: 8, border: 'none', background: 'var(--accent)', color: '#0b0c10', fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: 'var(--glow)' }}
          >
            <Plus style={{ width: 15, height: 15 }} /> Nuevo Personaje
          </motion.button>
          <button
            onClick={logout}
            title="Cerrar sesión"
            style={{ width: 34, height: 34, borderRadius: 8, border: '1px solid rgba(255,255,255,0.07)', background: 'transparent', color: 'rgba(197,198,199,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <LogOut style={{ width: 15, height: 15 }} />
          </button>
        </div>
      </div>

      {/* Grid de personajes */}
      <div style={{ flex: 1, padding: '32px 28px', maxWidth: 1280, width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
        {personajes.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 20, textAlign: 'center' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', border: '2px solid var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User style={{ width: 32, height: 32, color: 'var(--accent)', opacity: 0.5 }} />
            </div>
            <div>
              <h2 style={{ fontSize: 20, color: '#c5c6c7', margin: 0, fontWeight: 600 }}>Sin Aventureros</h2>
              <p style={{ color: 'rgba(197,198,199,0.4)', margin: '6px 0 0', fontSize: 13 }}>Crea tu primer personaje para comenzar la aventura.</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => setCreando(true)}
              style={{ padding: '12px 28px', borderRadius: 10, border: 'none', background: 'var(--accent)', color: '#0b0c10', fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: 'var(--glow)' }}
            >
              Crear mi Primer Personaje
            </motion.button>
          </div>
        ) : (
          <>
            <p style={{ fontSize: 10, fontWeight: 700, color: 'rgba(197,198,199,0.3)', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 20 }}>
              Mis Aventureros ({personajes.length})
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
              <AnimatePresence>
                {personajes.map(p => (
                  <TarjetaPersonaje
                    key={p.id}
                    personaje={p}
                    onSeleccionar={() => seleccionarPersonaje(p.id)}
                    onEliminar={() => { if (confirm(`¿Eliminar a ${p.basicInfo.name}?`)) eliminarPersonaje(p.id); }}
                  />
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function TarjetaPersonaje({ personaje, onSeleccionar, onEliminar }: {
  personaje: Character; onSeleccionar: () => void; onEliminar: () => void;
}) {
  const { basicInfo, combat } = personaje;
  const hpPct = combat.hpMax > 0 ? (combat.hpCurrent / combat.hpMax) * 100 : 0;
  const hpColor = hpPct > 50 ? 'var(--accent)' : hpPct > 25 ? '#d4af37' : '#ef4444';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      onClick={onSeleccionar}
      style={{
        position: 'relative', background: '#1f2833',
        border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14,
        padding: 20, cursor: 'pointer',
        transition: 'box-shadow 0.2s',
      }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = 'var(--glow)')}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
    >
      {/* Línea acento superior */}
      <div style={{ position: 'absolute', top: 0, left: '20%', right: '20%', height: 1, background: `linear-gradient(90deg, transparent, var(--accent), transparent)`, borderRadius: 1 }} />

      {/* Cabecera */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--accent-dim)', border: '1px solid var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield style={{ width: 20, height: 20, color: 'var(--accent)' }} />
          </div>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#c5c6c7', margin: 0 }}>{basicInfo.name}</h3>
            <p style={{ fontSize: 11, color: 'rgba(197,198,199,0.4)', margin: '2px 0 0' }}>{basicInfo.race} · {basicInfo.class}</p>
          </div>
        </div>
        <button
          onClick={e => { e.stopPropagation(); onEliminar(); }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(197,198,199,0.2)', padding: 4, borderRadius: 6, transition: 'color 0.1s' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#f87171')}
          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(197,198,199,0.2)')}
        >
          <Trash2 style={{ width: 15, height: 15 }} />
        </button>
      </div>

      {/* Badge nivel */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 999, background: 'rgba(212,175,55,0.08)', color: '#d4af37', border: '1px solid rgba(212,175,55,0.2)', fontWeight: 600 }}>
          Nv. {basicInfo.level}
        </span>
        <span style={{ fontSize: 11, color: 'rgba(197,198,199,0.3)' }}>{basicInfo.experience} XP</span>
      </div>

      {/* Barra HP */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'rgba(197,198,199,0.4)', marginBottom: 5 }}>
          <span>PG</span>
          <span>{combat.hpCurrent}/{combat.hpMax}</span>
        </div>
        <div style={{ height: 5, background: 'rgba(0,0,0,0.4)', borderRadius: 3, overflow: 'hidden' }}>
          <motion.div
            animate={{ width: `${hpPct}%` }}
            style={{ height: '100%', borderRadius: 3, background: hpColor, transition: 'background 0.3s' }}
          />
        </div>
      </div>

      {/* Flecha */}
      <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
        <ChevronRight style={{ width: 16, height: 16, color: 'rgba(197,198,199,0.2)' }} />
      </div>
    </motion.div>
  );
}
