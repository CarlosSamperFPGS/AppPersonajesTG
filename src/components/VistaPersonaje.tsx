import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, CheckCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Sidebar } from './Sidebar';
import type { PestañaActiva } from './Sidebar';
import { Ficha } from './tabs/Ficha';
import { Inventario } from './tabs/Inventario';
import { Hechizos } from './tabs/Hechizos';
import { Detalles } from './tabs/Detalles';
import type { Character } from '../types/character';


export function VistaPersonaje() {
  const { personajeActivo, actualizarPersonaje, volverAlDashboard } = useApp();
  const [pestañaActiva, setPestañaActiva] = useState<PestañaActiva>('ficha');
  const [guardado, setGuardado] = useState(false);

  const manejarActualizar = useCallback(
    (p: Character) => {
      actualizarPersonaje(p);
      setGuardado(true);
      setTimeout(() => setGuardado(false), 2000);
    },
    [actualizarPersonaje]
  );

  if (!personajeActivo) return null;

  const renderPestaña = () => {
    switch (pestañaActiva) {
      case 'ficha':
        return <Ficha personaje={personajeActivo} onActualizar={manejarActualizar} />;
      case 'inventario':
        return <Inventario personaje={personajeActivo} onActualizar={manejarActualizar} />;
      case 'hechizos':
        return <Hechizos personaje={personajeActivo} onActualizar={manejarActualizar} />;
      case 'detalles':
        return <Detalles personaje={personajeActivo} onActualizar={manejarActualizar} />;
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
        background: '#0b0c10',
      }}
    >
      <Sidebar
        pestañaActiva={pestañaActiva}
        onCambiarPestaña={setPestañaActiva}
        onVolverDashboard={volverAlDashboard}
        nombrePersonaje={personajeActivo.basicInfo.name}
      />

      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          minWidth: 0,
        }}
      >
        {/* Barra de guardado */}
        <div
          style={{
            height: 40,
            flexShrink: 0,
            borderBottom: '1px solid rgba(102,252,241,0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            padding: '0 16px',
            background: '#0b0c10',
          }}
        >
          <AnimatePresence mode="wait">
            {guardado ? (
              <motion.div
                key="saved"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'rgba(102,252,241,0.7)' }}
              >
                <CheckCircle style={{ width: 14, height: 14 }} />
                Guardado automáticamente
              </motion.div>
            ) : (
              <motion.div
                key="autosave"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'rgba(197,198,199,0.2)' }}
              >
                <Save style={{ width: 12, height: 12 }} />
                Auto-guardado activo
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Contenido de pestaña - usa overflow-y:auto directamente, sin AnimatePresence alrededor */}
        <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
          {renderPestaña()}
        </div>
      </main>
    </div>
  );
}
