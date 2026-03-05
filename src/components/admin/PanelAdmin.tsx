import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Package, Users, Plus, Trash2, Send, X, ChevronRight, BookOpen, Sword, Box
} from 'lucide-react';
import type { ItemPlantilla } from '../../types/user';
import { useApp } from '../../context/AppContext';
import { SelectorTema } from '../SelectorTema';
import { v4 as uuidv4 } from 'uuid';

const S = {
  card: { background: '#1f2833', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 16 } as React.CSSProperties,
};
const INP: React.CSSProperties = { background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '7px 10px', fontSize: 12, color: '#c5c6c7', outline: 'none', width: '100%', boxSizing: 'border-box' };
const SEL: React.CSSProperties = { ...INP };
const BTN_ACCENT: React.CSSProperties = { padding: '7px 16px', borderRadius: 8, border: 'none', background: 'var(--accent)', color: '#0b0c10', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 };
const BTN_GHOST: React.CSSProperties = { padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.07)', background: 'transparent', color: 'rgba(197,198,199,0.5)', fontSize: 11, cursor: 'pointer' };
const LABEL: React.CSSProperties = { fontSize: 10, color: 'rgba(197,198,199,0.4)', marginBottom: 4, display: 'block' };



type TabAdmin = 'personajes' | 'catalogo';

function plantillaVacia(userId: string): ItemPlantilla {
  return {
    id: uuidv4(),
    nombre: '',
    descripcion: '',
    cantidad: 1,
    creadoPor: userId,
    creadoEn: new Date().toISOString(),
    category: 'OTRO',
  };
}

export function PanelAdmin() {
  const { sesion, todosPersonajes, catalogoGlobal, agregarAlCatalogo, eliminarDelCatalogo, enviarItem, volverAlDashboard, recargarTodos, seleccionarPersonaje, irA } = useApp();
  const [tab, setTab] = useState<TabAdmin>('personajes');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [formItem, setFormItem] = useState<ItemPlantilla>(plantillaVacia(sesion?.userId ?? ''));
  const [enviandoItem, setEnviandoItem] = useState<ItemPlantilla | null>(null);
  const [destinoPjId, setDestinoPjId] = useState('');
  const [busqueda, setBusqueda] = useState('');

  const guardarItem = () => {
    if (!formItem.nombre.trim()) return;
    agregarAlCatalogo({ ...formItem, id: uuidv4() });
    setMostrarForm(false);
    setFormItem(plantillaVacia(sesion?.userId ?? ''));
  };

  const handleEnviar = () => {
    if (!enviandoItem || !destinoPjId) return;
    enviarItem(enviandoItem, destinoPjId);
    recargarTodos();
    setEnviandoItem(null);
    setDestinoPjId('');
  };

  const pjFiltrados = todosPersonajes.filter(p =>
    p.basicInfo.name.toLowerCase().includes(busqueda.toLowerCase()) ||
    (p as any).ownerId?.includes(busqueda)
  );

  const esArma = formItem.categoria === 'Arma';
  const esArmadura = formItem.categoria === 'Armadura';
  const esAccesorio = formItem.categoria === 'Accesorio';
  const esConsumible = formItem.categoria === 'Consumible';

  const CATEGORIAS: ItemPlantilla['category'][] = ['EQUIPABLE', 'CONSUMIBLE', 'BARATIJA', 'OTRO'];
  const SUBTIPOS_EQUIPABLE: ItemPlantilla['subtipo'][] = ['Arma', 'Armadura', 'Accesorio', 'Escudo'];
  const SUBTIPOS_CONSUMIBLE: ItemPlantilla['subtipoConsumible'][] = ['Pocion', 'Suministro', 'Elixir'];

  const handleEnviar = () => {
    if (!enviandoItem || !destinoPjId) return;
    
    // Deep clone para evitar bugs de referencia
    const itemCopia = JSON.parse(JSON.stringify(enviandoItem));
    
    enviarItem(itemCopia, destinoPjId);
    recargarTodos();
    setEnviandoItem(null);
    setDestinoPjId('');
  };

  const pjFiltrados = todosPersonajes.filter(p =>
    p.basicInfo.name.toLowerCase().includes(busqueda.toLowerCase()) ||
    (p as any).ownerId?.includes(busqueda)
  );

  const esEquipable = formItem.category === 'EQUIPABLE';
  const esConsumible = formItem.category === 'CONSUMIBLE';

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0b0c10', overflow: 'hidden' }}>
      {/* Sidebar Admin */}
      <div style={{ width: 220, background: '#1f2833', borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield style={{ width: 16, height: 16, color: '#d4af37' }} />
            </div>
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#d4af37', margin: 0 }}>ADMIN</p>
              <p style={{ fontSize: 9, color: 'rgba(197,198,199,0.3)', margin: 0 }}>{sesion?.username}</p>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {([
            { id: 'personajes' as TabAdmin, label: 'Personajes', icono: Users },
            { id: 'catalogo'   as TabAdmin, label: 'Catálogo Global', icono: Package },
          ]).map(item => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 10px', borderRadius: 8, border: 'none',
                background: tab === item.id ? 'var(--accent-dim)' : 'transparent',
                color: tab === item.id ? 'var(--accent)' : 'rgba(197,198,199,0.5)',
                cursor: 'pointer', width: '100%', textAlign: 'left', fontSize: 13,
                position: 'relative',
              }}
            >
              {tab === item.id && (
                <motion.div
                  layoutId="admin-indicator"
                  style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: 3, height: 20, background: 'var(--accent)', borderRadius: '0 3px 3px 0' }}
                />
              )}
              <item.icono style={{ width: 16, height: 16, flexShrink: 0 }} />
              <span style={{ fontWeight: tab === item.id ? 600 : 400 }}>{item.label}</span>
              {item.id === 'personajes' && (
                <span style={{ marginLeft: 'auto', fontSize: 10, background: 'rgba(255,255,255,0.08)', padding: '1px 6px', borderRadius: 4, color: 'rgba(197,198,199,0.5)' }}>{todosPersonajes.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div style={{ padding: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            onClick={volverAlDashboard}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, border: 'none', background: 'transparent', color: 'rgba(197,198,199,0.3)', cursor: 'pointer', width: '100%', fontSize: 12 }}
          >
            <ChevronRight style={{ width: 14, height: 14, transform: 'rotate(180deg)' }} />
            Mis Personajes
          </button>
          <div style={{ padding: '0 8px' }}>
            <SelectorTema />
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <main style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
        <AnimatePresence mode="wait">
          {tab === 'personajes' && (
            <motion.div key="personajes" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <h1 style={{ fontSize: 20, fontWeight: 800, color: '#c5c6c7', margin: 0 }}>Todos los Personajes</h1>
                <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar..." style={{ ...INP, maxWidth: 200 }} />
              </div>

              {pjFiltrados.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px 0', color: 'rgba(197,198,199,0.2)' }}>
                  <Users style={{ width: 32, height: 32, margin: '0 auto 8px' }} />
                  <p>Sin personajes registrados</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                  {pjFiltrados.map(p => (
                    <motion.div key={p.id} whileHover={{ y: -2 }} style={{ ...S.card, cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 700, color: '#c5c6c7', margin: 0 }}>{p.basicInfo.name}</p>
                          <p style={{ fontSize: 11, color: 'rgba(197,198,199,0.4)', margin: '2px 0 0' }}>
                            {p.basicInfo.race} · {p.basicInfo.class} nv.{p.basicInfo.level}
                          </p>
                        </div>
                        <span style={{ fontSize: 9, padding: '2px 8px', borderRadius: 4, background: 'rgba(255,255,255,0.05)', color: 'rgba(197,198,199,0.3)' }}>
                          {(p as any).ownerId?.substring(0, 8) ?? 'sin owner'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <div style={{ flex: 1, textAlign: 'center', background: 'rgba(255,255,255,0.03)', borderRadius: 6, padding: '6px 0' }}>
                          <p style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent)', margin: 0 }}>{p.combat.hpCurrent}</p>
                          <p style={{ fontSize: 9, color: 'rgba(197,198,199,0.3)', margin: 0 }}>HP</p>
                        </div>
                        <div style={{ flex: 1, textAlign: 'center', background: 'rgba(255,255,255,0.03)', borderRadius: 6, padding: '6px 0' }}>
                          <p style={{ fontSize: 18, fontWeight: 800, color: '#d4af37', margin: 0 }}>{p.inventory.items.length}</p>
                          <p style={{ fontSize: 9, color: 'rgba(197,198,199,0.3)', margin: 0 }}>ítems</p>
                        </div>
                      </div>
                      <button onClick={() => { seleccionarPersonaje(p.id); irA('personaje'); }} style={BTN_ACCENT}>
                        Ver Ficha <ChevronRight style={{ width: 12, height: 12 }} />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {tab === 'catalogo' && (
            <motion.div key="catalogo" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: 20, fontWeight: 800, color: '#c5c6c7', margin: 0, flex: 1 }}>Catálogo Global</h1>
                <button onClick={() => setMostrarForm(true)} style={BTN_ACCENT}>
                  <Plus style={{ width: 13, height: 13 }} /> Nueva Plantilla
                </button>
              </div>

              {catalogoGlobal.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px 0', color: 'rgba(197,198,199,0.2)' }}>
                  <Package style={{ width: 32, height: 32, margin: '0 auto 8px' }} />
                  <p>El catálogo está vacío. Crea una plantilla de ítem.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {catalogoGlobal.map(item => (
                    <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ ...S.card, display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', flexShrink: 0 }}>
                        <Box style={{ width: 14, height: 14 }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <p style={{ fontSize: 13, fontWeight: 600, color: '#c5c6c7', margin: 0 }}>{item.nombre}</p>
                          <span style={{ fontSize: 9, padding: '1px 6px', borderRadius: 4, background: 'rgba(255,255,255,0.06)', color: 'rgba(197,198,199,0.4)' }}>{item.category}</span>
                        </div>
                        <p style={{ fontSize: 11, color: 'rgba(197,198,199,0.35)', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 400 }}>
                          {item.dañoBase && <span style={{ color: 'var(--accent)' }}>{item.dañoBase}{item.dañoAdicional ? ` + ${item.dañoAdicional}` : ''} · </span>}
                          {item.caBase && <span style={{ color: 'var(--accent)' }}>CA: {item.caBase} · </span>}
                          {item.valorCuracion && <span style={{ color: 'var(--accent)' }}>Cura: {item.valorCuracion} · </span>}
                          {item.descripcion || '—'}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <button onClick={() => setEnviandoItem(item)} style={{ ...BTN_GHOST, display: 'flex', alignItems: 'center', gap: 4, color: 'var(--accent)', borderColor: 'var(--accent-dim)' }}>
                          <Send style={{ width: 12, height: 12 }} /> Enviar
                        </button>
                        <button onClick={() => eliminarDelCatalogo(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(197,198,199,0.2)', padding: 4 }}>
                          <Trash2 style={{ width: 14, height: 14 }} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal: Formulario nueva plantilla */}
      <AnimatePresence>
        {mostrarForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
            onClick={e => e.target === e.currentTarget && setMostrarForm(false)}>
            <motion.div initial={{ scale: 0.96, y: 14 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }}
              style={{ background: '#1f2833', borderRadius: 14, border: '1px solid rgba(255,255,255,0.07)', width: '100%', maxWidth: 520, maxHeight: '88vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '18px 20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#c5c6c7' }}>Nueva Plantilla de Ítem</h3>
                <button onClick={() => setMostrarForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(197,198,199,0.4)' }}><X size={16} /></button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={LABEL}>Nombre *</label>
                  <input value={formItem.nombre} onChange={e => setFormItem(p => ({ ...p, nombre: e.target.value }))} style={INP} placeholder="Nombre del ítem" />
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label style={LABEL}>Categoría</label>
                    <select value={formItem.category} onChange={e => setFormItem(p => ({ ...plantillaVacia(sesion?.userId ?? ''), nombre: p.nombre, descripcion: p.descripcion, category: e.target.value as any }))} style={SEL}>
                      {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  {esEquipable && (
                    <div>
                      <label style={LABEL}>Subtipo</label>
                      <select value={formItem.subtipo ?? ''} onChange={e => setFormItem(p => ({ ...p, subtipo: e.target.value as any }))} style={SEL}>
                        <option value="">— Selecciona —</option>
                        {SUBTIPOS_EQUIPABLE.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  )}

                  {esConsumible && (
                    <div>
                      <label style={LABEL}>Subtipo</label>
                      <select value={formItem.subtipoConsumible ?? ''} onChange={e => setFormItem(p => ({ ...p, subtipoConsumible: e.target.value as any }))} style={SEL}>
                        <option value="">— Selecciona —</option>
                        {SUBTIPOS_CONSUMIBLE.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  )}
                </div>

                {/* --- CAMPOS DINÁMICOS --- */}
                <AnimatePresence>
                  {formItem.category === 'EQUIPABLE' && formItem.subtipo === 'Arma' && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="form-section">
                      <div className="grid-2">
                        <input name="tipoArma" placeholder="Tipo (Espada, Lanza...)" />
                        <select name="claseArma"><option>Simple</option><option>Marcial</option></select>
                        <input name="alcance" type="number" placeholder="Alcance (m)" />
                        <input name="dañoBase" placeholder="Daño Base (1d8...)" />
                        <input name="dañoAdicional" placeholder="Daño Adicional (+1d6...)" />
                      </div>
                    </motion.div>
                  )}
                  {formItem.category === 'EQUIPABLE' && formItem.subtipo === 'Armadura' && (
                     <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="form-section">
                      <div className="grid-2">
                        <input name="caBase" type="number" placeholder="CA Base" />
                        <select name="tipoArmadura"><option>Ligera</option><option>Media</option><option>Pesada</option></select>
                      </div>
                    </motion.div>
                  )}
                  {formItem.category === 'EQUIPABLE' && formItem.subtipo === 'Accesorio' && (
                     <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="form-section">
                      <div className="grid-2">
                        <select name="slot"><option>Yelmo</option><option>Capa</option><option>Pantalones</option></select>
                        <input name="bonusCA" type="number" placeholder="Bonus CA" />
                      </div>
                    </motion.div>
                  )}
                  {formItem.category === 'EQUIPABLE' && formItem.subtipo === 'Escudo' && (
                     <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="form-section">
                        <input name="bonusCA" type="number" placeholder="Bonus CA" />
                    </motion.div>
                  )}

                  {formItem.category === 'CONSUMIBLE' && formItem.subtipoConsumible === 'Pocion' && (
                     <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="form-section">
                        <input name="valorCuracion" placeholder="Valor de Curación (2d4)" />
                    </motion.div>
                  )}
                  {formItem.category === 'CONSUMIBLE' && formItem.subtipoConsumible === 'Suministro' && (
                     <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="form-section">
                        <input name="cantidadSuministros" type="number" placeholder="Suministros" />
                    </motion.div>
                  )}
                  {formItem.category === 'CONSUMIBLE' && formItem.subtipoConsumible === 'Elixir' && (
                     <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="form-section">
                      <div className="grid-2">
                        <input name="bonusElixir" placeholder="Bonus (+2 Ataque)" />
                        <input name="duracionElixir" type="number" placeholder="Duración (turnos)" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <div>
                  <label style={LABEL}>Descripción</label>
                  <textarea value={formItem.descripcion} onChange={e => setFormItem(p => ({ ...p, descripcion: e.target.value }))} style={{ ...INP, minHeight: 60, resize: 'vertical' }} placeholder="Descripción del ítem..." />
                </div>
              </div>
              <div style={{ padding: '12px 20px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button onClick={() => setMostrarForm(false)} style={BTN_GHOST}>Cancelar</button>
                <button onClick={guardarItem} style={BTN_ACCENT}><Plus style={{ width: 13, height: 13 }} />Añadir al Catálogo</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal: Enviar ítem a jugador */}
      <AnimatePresence>
        {enviandoItem && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
            onClick={e => e.target === e.currentTarget && setEnviandoItem(null)}>
            <motion.div initial={{ scale: 0.96 }} animate={{ scale: 1 }} exit={{ scale: 0.96 }}
              style={{ background: '#1f2833', borderRadius: 14, border: '1px solid rgba(255,255,255,0.07)', width: '100%', maxWidth: 420, padding: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#c5c6c7' }}>Enviar a Jugador</h3>
                <button onClick={() => setEnviandoItem(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(197,198,199,0.4)' }}><X size={16} /></button>
              </div>
              <div style={{ background: 'var(--accent-dim)', borderRadius: 8, padding: '10px 14px', marginBottom: 18, border: '1px solid rgba(255,255,255,0.06)' }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)', margin: 0 }}>{enviandoItem.nombre}</p>
                <p style={{ fontSize: 11, color: 'rgba(197,198,199,0.4)', margin: '2px 0 0' }}>{enviandoItem.category}</p>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={LABEL}>Personaje Destinatario</label>
                <select value={destinoPjId} onChange={e => setDestinoPjId(e.target.value)} style={SEL}>
                  <option value="">— Selecciona un personaje —</option>
                  {todosPersonajes.map(p => (
                    <option key={p.id} value={p.id}>{p.basicInfo.name} ({p.basicInfo.race} {p.basicInfo.class})</option>
                  ))}
                </select>
              </div>
              <button onClick={handleEnviar} disabled={!destinoPjId} style={{ ...BTN_ACCENT, width: '100%', justifyContent: 'center', opacity: destinoPjId ? 1 : 0.4 }}>
                <Send style={{ width: 13, height: 13 }} /> Enviar Ítem al Inventario
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
