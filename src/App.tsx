import { useApp, AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { PantallaLogin } from './components/PantallaLogin';
import { Dashboard } from './components/Dashboard';
import { VistaPersonaje } from './components/VistaPersonaje';
import { PanelAdmin } from './components/admin/PanelAdmin';
import { AnimatePresence, motion } from 'framer-motion';

function AppContent() {
  const { vista, sesion } = useApp();

  if (!sesion || vista === 'login') {
    return <PantallaLogin />;
  }

  return (
    <AnimatePresence mode="wait">
      {vista === 'dashboard' && (
        <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ height: '100vh' }}>
          <Dashboard />
        </motion.div>
      )}
      {vista === 'personaje' && (
        <motion.div key="personaje" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} style={{ height: '100vh' }}>
          <VistaPersonaje />
        </motion.div>
      )}
      {vista === 'admin' && sesion.rol === 'admin' && (
        <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ height: '100vh' }}>
          <PanelAdmin />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ThemeProvider>
  );
}
