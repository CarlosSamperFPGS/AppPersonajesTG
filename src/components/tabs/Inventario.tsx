import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Package, Coins, Shield, AlertCircle, ChevronDown, ChevronRight, X } from 'lucide-react';
import type { Character, Item, EquipmentSlot, AtributoKey } from '../../types/character';
import { v4 as uuidv4 } from 'uuid';
import { crearItemVacio, tieneProficienciaArmadura, tieneProficienciaArma } from '../../lib/storage';

import { useApp } from '../../context/AppContext';

interface InventarioProps {
  personaje: Character;
  onActualizar: (p: Character) => void;
}

const SLOTS_CONFIG: { id: EquipmentSlot; label: string; icono: string }[] = [
  { id: 'yelmo',          label: 'Yelmo',       icono: '⛑️' },
  { id: 'capa',           label: 'Capa',        icono: '🧥' },
  { id: 'pechera',        label: 'Pechera',     icono: '🛡️' },
  { id: 'pantalones',     label: 'Pantalones',  icono: '👖' },
  { id: 'guantes',        label: 'Guantes',     icono: '🧤' },
  { id: 'botas',          label: 'Botas',       icono: '👢' },
  { id: 'collar',         label: 'Collar',      icono: '📿' },
  { id: 'anillo',         label: 'Anillo',      icono: '💍' },
  { id: 'mano-principal', label: 'Mano Ppal.',  icono: '⚔️' },
  { id: 'mano-secundaria',label: 'Mano Sec.',   icono: '🛡' },
];

const ATRIBUTOS_NOMBRE: Record<AtributoKey, string> = {
  strength: 'FRZ', dexterity: 'DES', constitution: 'CON',
  intelligence: 'INT', wisdom: 'SAB', charisma: 'CAR',
};

// ── Estilos ──────────────────────────────────────────────────────────────────
const S = {
  card: { background: '#1f2833', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '14px 16px' } as React.CSSProperties,
};
const INP: React.CSSProperties = { background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '6px 10px', fontSize: 12, color: '#c5c6c7', outline: 'none', width: '100%', boxSizing: 'border-box' };
const SEL: React.CSSProperties = { ...INP };
const BTN_GHOST: React.CSSProperties = { padding: '6px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.07)', background: 'transparent', color: 'rgba(197,198,199,0.5)', fontSize: 12, cursor: 'pointer' };
const BTN_ACCENT: React.CSSProperties = { padding: '7px 16px', borderRadius: 8, border: 'none', background: 'var(--accent)', color: '#0b0c10', fontSize: 12, fontWeight: 700, cursor: 'pointer' };
const LABEL: React.CSSProperties = { fontSize: 10, color: 'rgba(197,198,199,0.4)', marginBottom: 4, display: 'block' };
const TITLE: React.CSSProperties = { fontSize: 9, fontWeight: 700, color: 'rgba(197,198,199,0.35)', textTransform: 'uppercase', letterSpacing: 2, margin: 0 } as React.CSSProperties;

export function Inventario({ personaje, onActualizar }: InventarioProps) {
  const { sesion } = useApp();
  const esAdmin = sesion?.rol === 'admin';
  const { inventory, proficiencies } = personaje;
  const items = inventory.items;

  const [filtroCategoria, setFiltroCategoria] = useState<'todos' | Item['category']>('todos');
  const [seccionExpandida, setSeccionExpandida] = useState<string | null>('equipo');
  const [moneda, setMoneda] = useState({ oro: Math.floor(inventory.currency.copper / 10000), plata: Math.floor((inventory.currency.copper % 10000) / 100), cobre: inventory.currency.copper % 100 });

  const upd = (cambios: Partial<Character>) => onActualizar({ ...personaje, ...cambios });
  const updItems = (lista: Item[]) => upd({ inventory: { ...inventory, items: lista } });

  const guardarMoneda = (o: number, p: number, c: number) => {
    const total = (o * 10000) + (p * 100) + c;
    upd({ inventory: { ...inventory, currency: { copper: total } } });
  };

  const eliminarItem = (id: string) => updItems(items.filter(i => i.id !== id));

  const equiparItem = (item: Item) => {
    const nuevoSlot = item.slot;
    if (!nuevoSlot) return;

    // Desequipar cualquier item que ya ocupe el slot
    const itemsDesequipados = items.map(i => 
      i.slot === nuevoSlot ? { ...i, slot: undefined } : i
    );

    // Equipar el nuevo item
    const itemsEquipados = itemsDesequipados.map(i => 
      i.id === item.id ? { ...i, slot: nuevoSlot } : i
    );

    updItems(itemsEquipados);
  };

  const desequiparItem = (item: Item) => {
    updItems(items.map(i => i.id === item.id ? { ...i, slot: undefined } : i));
  };

  const usarConsumible = (item: Item) => {
    if (item.quantity <= 0) return;

    if (item.subtipoConsumible === 'Pocion' && item.valorCuracion) {
      alert(`Usaste ${item.name} y recuperaste ${item.valorCuracion} de vida.`);
      // Aquí iría la lógica para curar al personaje
    } else {
      alert(`Consumiste un ${item.name}.`);
    }

    if (item.quantity > 1) {
      updItems(items.map(i => i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i));
    } else {
      eliminarItem(item.id);
    }
  };

  const itemsEquipados = items.filter(i => i.slot);
  const itemsNoEquipados = items.filter(i => !i.slot);
  const itemsFiltrados = filtroCategoria === 'todos' ? itemsNoEquipados : itemsNoEquipados.filter(i => i.category === filtroCategoria);

  return (
    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* ... (Monedero y Equipo Activo se mantienen igual) */}

      <div style={S.card}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
          <Package style={{ width: 13, height: 13, color: 'var(--accent)' }} />
          <h2 style={TITLE}>Mochilón</h2>
          <div style={{ display: 'flex', gap: 4, marginLeft: 4, flex: 1 }}>
            {(['todos', 'EQUIPABLE', 'CONSUMIBLE', 'BARATIJA', 'OTRO'] as const).map(f => (
              <button key={f} onClick={() => setFiltroCategoria(f)} style={{ padding: '3px 10px', borderRadius: 999, border: `1px solid ${filtroCategoria === f ? 'var(--accent)' : 'rgba(255,255,255,0.07)'}`, background: filtroCategoria === f ? 'var(--accent-dim)' : 'transparent', color: filtroCategoria === f ? 'var(--accent)' : 'rgba(197,198,199,0.4)', fontSize: 11, cursor: 'pointer' }}>
                {f === 'todos' ? 'Todos' : f} {f !== 'todos' ? `(${itemsNoEquipados.filter(i => i.category === f).length})` : `(${itemsNoEquipados.length})`}
              </button>
            ))}
          </div>
        </div>

        {itemsFiltrados.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 0', color: 'rgba(197,198,199,0.2)' }}>
            <Package style={{ width: 28, height: 28, margin: '0 auto 8px' }} />
            <p style={{ fontSize: 12 }}>Sin items en esta categoría</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {itemsFiltrados.map(item => (
              <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#c5c6c7', margin: 0 }}>{item.name}</p>
                    {item.subtipo && <span className="badge-gray">{item.subtipo}</span>}
                    {item.subtipoConsumible && <span className="badge-gray">{item.subtipoConsumible}</span>}
                  </div>
                  <p style={{ fontSize: 11, color: 'rgba(197,198,199,0.4)', margin: '4px 0 0' }}>{item.description}</p>
                  
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 5 }}>
                    {item.dañoBase && <span className="badge-accent">{item.dañoBase} {item.dañoAdicional ? `+ ${item.dañoAdicional}`: ''}</span>}
                    {item.valorCuracion && <span className="badge-green">Cura: {item.valorCuracion}</span>}
                    {item.bonusCA && <span className="badge-blue">CA +{item.bonusCA}</span>}
                    {item.bonusElixir && <span className="badge-purple">{item.bonusElixir} ({item.duracionElixir}t)</span>}
                    {item.alcance && <span className="badge-gray">Alcance: {item.alcance}m</span>}
                    {item.claseArma && <span className="badge-gray">{item.claseArma}</span>}
                    {item.tipoArmadura && <span className="badge-gray">{item.tipoArmadura}</span>}
                    {item.quantity > 1 && <span className="badge-gray">x{item.quantity}</span>}
                  </div>
                </div>
                
                {item.category === 'EQUIPABLE' && (
                  <button onClick={() => item.slot ? desequiparItem(item) : equiparItem(item)} style={{ ...BTN_GHOST, fontSize: 10, padding: '4px 8px' }}>
                    {item.slot ? 'Desequipar' : 'Equipar'}
                  </button>
                )}
                {item.category === 'CONSUMIBLE' && (
                  <button onClick={() => usarConsumible(item)} style={{ ...BTN_GHOST, fontSize: 10, padding: '4px 8px', color: '#d4af37', borderColor: 'rgba(212,175,55,0.3)' }}>
                    Usar
                  </button>
                )}
                {esAdmin && <button onClick={() => eliminarItem(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(197,198,199,0.25)', padding: 4 }}><Trash2 style={{ width: 14, height: 14 }} /></button>}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
