import { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, UserPlus, Shield, Sword, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function PantallaLogin() {
  const { login, registrar } = useApp();
  const [modo, setModo] = useState<'login' | 'registro'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPass, setMostrarPass] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async () => {
    if (!username.trim() || !password.trim()) { setError('Rellena todos los campos'); return; }
    setCargando(true);
    setError('');
    await new Promise(r => setTimeout(r, 300)); // micro-delay para animación
    if (modo === 'login') {
      const ok = login(username, password);
      if (!ok) setError('Usuario o contraseña incorrectos');
    } else {
      const ok = registrar(username, password);
      if (!ok) setError('Ese nombre de usuario ya existe');
    }
    setCargando(false);
  };

  const accesoRapido = (u: string, p: string) => {
    setUsername(u); setPassword(p);
    setTimeout(() => login(u, p), 100);
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#0b0c10', padding: 24,
      backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(69,166,250,0.07) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(155,89,255,0.05) 0%, transparent 50%)',
    }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ width: '100%', maxWidth: 420 }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16, margin: '0 auto 16px',
            background: 'var(--accent-dim)', border: '2px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--glow)',
          }}>
            <Sword style={{ width: 28, height: 28, color: 'var(--accent)' }} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#c5c6c7', margin: 0 }}>D&D TG Edition</h1>
          <p style={{ fontSize: 12, color: 'rgba(197,198,199,0.4)', margin: '4px 0 0', letterSpacing: 2 }}>2026 · PLATAFORMA PRO</p>
        </div>

        {/* Card */}
        <div style={{
          background: '#1f2833', borderRadius: 16, padding: 32,
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
        }}>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'rgba(0,0,0,0.3)', borderRadius: 10, padding: 4 }}>
            {(['login', 'registro'] as const).map(m => (
              <button key={m} onClick={() => { setModo(m); setError(''); }} style={{
                flex: 1, padding: '8px 0', borderRadius: 8, border: 'none',
                background: modo === m ? 'var(--accent-dim)' : 'transparent',
                color: modo === m ? 'var(--accent)' : 'rgba(197,198,199,0.4)',
                fontSize: 12, fontWeight: 600, cursor: 'pointer', letterSpacing: 0.5,
                transition: 'all 0.15s',
              }}>
                {m === 'login' ? 'Iniciar Sesión' : 'Registrarse'}
              </button>
            ))}
          </div>

          {/* Campos */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 11, color: 'rgba(197,198,199,0.5)', display: 'block', marginBottom: 6 }}>Usuario</label>
              <input
                value={username}
                onChange={e => setUsername(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                placeholder="nombre de usuario"
                autoFocus
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: 10,
                  background: 'rgba(0,0,0,0.3)', border: `1px solid ${error ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.07)'}`,
                  color: '#c5c6c7', fontSize: 14, outline: 'none', boxSizing: 'border-box',
                  transition: 'border-color 0.15s',
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: 'rgba(197,198,199,0.5)', display: 'block', marginBottom: 6 }}>Contraseña</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={mostrarPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '10px 40px 10px 14px', borderRadius: 10,
                    background: 'rgba(0,0,0,0.3)', border: `1px solid ${error ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.07)'}`,
                    color: '#c5c6c7', fontSize: 14, outline: 'none', boxSizing: 'border-box',
                  }}
                />
                <button
                  onClick={() => setMostrarPass(v => !v)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(197,198,199,0.3)' }}
                >
                  {mostrarPass ? <EyeOff style={{ width: 15, height: 15 }} /> : <Eye style={{ width: 15, height: 15 }} />}
                </button>
              </div>
            </div>

            {error && (
              <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: 12, color: '#f87171', margin: 0 }}>
                ⚠️ {error}
              </motion.p>
            )}

            <motion.button
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              onClick={handleSubmit}
              disabled={cargando}
              style={{
                width: '100%', padding: '12px', borderRadius: 10, border: 'none',
                background: cargando ? 'rgba(255,255,255,0.1)' : 'var(--accent)',
                color: cargando ? 'rgba(197,198,199,0.5)' : '#0b0c10',
                fontSize: 14, fontWeight: 700, cursor: cargando ? 'wait' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                boxShadow: cargando ? 'none' : 'var(--glow)',
                transition: 'all 0.15s',
              }}
            >
              {modo === 'login' ? <LogIn style={{ width: 15, height: 15 }} /> : <UserPlus style={{ width: 15, height: 15 }} />}
              {cargando ? 'Verificando...' : modo === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
            </motion.button>
          </div>
        </div>

        {/* Acceso Rápido */}
        <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
          <button
            onClick={() => accesoRapido('admin', 'admin123')}
            style={{
              flex: 1, padding: '10px', borderRadius: 10, border: '1px solid rgba(212,175,55,0.3)',
              background: 'rgba(212,175,55,0.06)', color: '#d4af37',
              fontSize: 11, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}
          >
            <Shield style={{ width: 13, height: 13 }} /> Acceso Admin
          </button>
          <button
            onClick={() => accesoRapido('jugador', 'pass123')}
            style={{
              flex: 1, padding: '10px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)',
              background: 'rgba(255,255,255,0.03)', color: 'rgba(197,198,199,0.5)',
              fontSize: 11, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}
          >
            <Sword style={{ width: 13, height: 13 }} /> Acceso Jugador
          </button>
        </div>
        <p style={{ fontSize: 10, color: 'rgba(197,198,199,0.2)', textAlign: 'center', marginTop: 14 }}>
          admin/admin123 · jugador/pass123
        </p>
      </motion.div>
    </div>
  );
}
