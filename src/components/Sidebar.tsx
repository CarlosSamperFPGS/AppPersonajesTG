import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, FileText, Package, Sparkles, BookOpen,
  ChevronLeft, ChevronRight, LogOut, Menu, Shield,
} from 'lucide-react';
import { SelectorTema } from './SelectorTema';
import { useApp } from '../context/AppContext';

export type PestañaActiva = 'ficha' | 'inventario' | 'hechizos' | 'detalles';

interface SidebarProps {
  pestañaActiva: PestañaActiva;
  onCambiarPestaña: (pestaña: PestañaActiva) => void;
  onVolverDashboard: () => void;
  nombrePersonaje: string;
}

const ITEMS_NAV = [
  { id: 'ficha'       as PestañaActiva, icono: FileText, etiqueta: 'Ficha'      },
  { id: 'inventario'  as PestañaActiva, icono: Package,  etiqueta: 'Inventario' },
  { id: 'hechizos'    as PestañaActiva, icono: Sparkles, etiqueta: 'Hechizos'   },
  { id: 'detalles'    as PestañaActiva, icono: BookOpen, etiqueta: 'Detalles'   },
];

export function Sidebar({ pestañaActiva, onCambiarPestaña, onVolverDashboard, nombrePersonaje }: SidebarProps) {
  const [colapsado, setColapsado] = useState(false);
  const { sesion, irA } = useApp();

  return (
    <motion.aside
      animate={{ width: colapsado ? 72 : 220 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      style={{
        position: 'relative', height: '100vh', display: 'flex', flexDirection: 'column',
        background: '#1f2833', borderRight: '1px solid rgba(255,255,255,0.05)',
        flexShrink: 0,
        // NO overflow: hidden — necesario para que el SelectorTema (fixed) sea visible
      }}
    >
      {/* Cabecera */}
      <div style={{ height: 56, display: 'flex', alignItems: 'center', padding: '0 12px', borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0, gap: 10, overflow: 'hidden' }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, flexShrink: 0, background: 'var(--accent-dim)', border: '1px solid var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--glow)' }}>
          <Users style={{ width: 15, height: 15, color: 'var(--accent)' }} />
        </div>
        <AnimatePresence>
          {!colapsado && (
            <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }} style={{ overflow: 'hidden', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent)', letterSpacing: 2, margin: 0 }}>TG EDITION</p>
              <p style={{ fontSize: 9, color: 'rgba(197,198,199,0.3)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 120 }}>{nombrePersonaje}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navegación */}
      <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {ITEMS_NAV.map(item => {
          const activo = pestañaActiva === item.id;
          return (
            <motion.button
              key={item.id}
              whileHover={{ x: colapsado ? 0 : 3 }}
              onClick={() => onCambiarPestaña(item.id)}
              style={{
                position: 'relative', display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 10px', borderRadius: 8, border: 'none',
                background: activo ? 'var(--accent-dim)' : 'transparent',
                color: activo ? 'var(--accent)' : 'rgba(197,198,199,0.5)',
                cursor: 'pointer', width: '100%', textAlign: 'left',
                boxShadow: activo ? 'var(--glow)' : 'none',
                transition: 'all 0.15s',
              }}
            >
              {activo && (
                <motion.div
                  layoutId="sidebar-indicator"
                  style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: 3, height: 20, background: 'var(--accent)', borderRadius: '0 3px 3px 0' }}
                />
              )}
              <item.icono style={{ width: 18, height: 18, flexShrink: 0 }} />
              <AnimatePresence>
                {!colapsado && (
                  <motion.span initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }} style={{ fontSize: 13, fontWeight: activo ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden' }}>
                    {item.etiqueta}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '8px 8px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {/* Panel Admin (solo admin) */}
        {sesion?.rol === 'admin' && (
          <button
            onClick={() => irA('admin')}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8, border: 'none', background: 'rgba(212,175,55,0.06)', color: '#d4af37', cursor: 'pointer', width: '100%', textAlign: 'left', transition: 'background 0.15s', overflow: 'hidden' }}
          >
            <Shield style={{ width: 16, height: 16, flexShrink: 0 }} />
            <AnimatePresence>
              {!colapsado && (
                <motion.span initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }} style={{ fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden' }}>
                  Panel Admin
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        )}

        {/* Volver dashboard */}
        <button
          onClick={onVolverDashboard}
          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8, border: 'none', background: 'transparent', color: 'rgba(197,198,199,0.3)', cursor: 'pointer', width: '100%', textAlign: 'left', overflow: 'hidden' }}
        >
          <LogOut style={{ width: 17, height: 17, flexShrink: 0 }} />
          <AnimatePresence>
            {!colapsado && (
              <motion.span initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }} style={{ fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden' }}>
                Mis Personajes
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Barra inferior: SelectorTema + Colapsar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 4px' }}>
          <SelectorTema />
          <button
            onClick={() => setColapsado(v => !v)}
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: colapsado ? 'center' : 'flex-end', gap: 4, padding: '6px 8px', borderRadius: 8, border: 'none', background: 'transparent', color: 'rgba(197,198,199,0.2)', cursor: 'pointer', fontSize: 11, overflow: 'hidden' }}
          >
            {colapsado
              ? <><ChevronRight style={{ width: 14, height: 14 }} /><Menu style={{ width: 14, height: 14 }} /></>
              : <><ChevronLeft style={{ width: 14, height: 14 }} /><span>Colapsar</span></>
            }
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
