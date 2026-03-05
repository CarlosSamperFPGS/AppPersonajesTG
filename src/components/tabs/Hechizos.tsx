import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Sparkles, Flame, ChevronDown, ChevronRight } from 'lucide-react';
import type { Character, Spell } from '../../types/character';
import { calcularModificador, calcularBonificadorCompetencia } from '../../lib/storage';
import { v4 as uuidv4 } from 'uuid';

interface HechizosProps {
  personaje: Character;
  onActualizar: (p: Character) => void;
}

type NivelSlot = keyof Character['spells']['slots'];
const NIVELES_NOMBRE = ['Trucos', '1er Nivel','2º Nivel','3er Nivel','4º Nivel','5º Nivel','6º Nivel','7º Nivel','8º Nivel','9º Nivel'];
const ESCUELAS = ['Abjuración','Adivinación','Conjuración','Encantamiento','Evocación','Ilusión','Nigromancia','Transmutación'];
const TIEMPOS_INVOCACION = ['1 acción','1 acción adicional','1 reacción','1 minuto','10 minutos','1 hora'];


const HABILIDADES_LANZAMIENTO = [
  { key: 'intelligence', etiqueta: 'INT', nombre: 'Inteligencia' },
  { key: 'wisdom', etiqueta: 'SAB', nombre: 'Sabiduría' },
  { key: 'charisma', etiqueta: 'CAR', nombre: 'Carisma' },
] as const;

function formatMod(n: number) { return n >= 0 ? `+${n}` : `${n}`; }

function conjuroVacio(): Spell {
  return {
    id: uuidv4(),
    name: '',
    level: 1,
    school: 'Evocación',
    castingTime: '1 acción',
    range: '18 metros',
    durationType: 'instantaneo',
    durationTurns: null,
    description: '',
    damageDice: '',
  };
}

export function Hechizos({ personaje, onActualizar }: HechizosProps) {
  const { spells, attributes, basicInfo } = personaje;
  const [nuevoHechizo, setNuevoHechizo] = useState<Spell | null>(null);
  const [expandido, setExpandido] = useState<string | null>(null);
  const [seccionExpandida, setSeccionExpandida] = useState<number | null>(0);
  const bono = calcularBonificadorCompetencia(basicInfo.level);

  const actualizar = (cambios: Partial<typeof spells>) =>
    onActualizar({ ...personaje, spells: { ...spells, ...cambios } });

  const atributoLanzamiento = spells.spellcastingAbility;
  const modLanzamiento = atributoLanzamiento ? calcularModificador(attributes[atributoLanzamiento]) : 0;
  const cdSalvacion = 8 + bono + modLanzamiento;
  const bonoAtaque = bono + modLanzamiento;

  const agregarHechizo = () => {
    if (!nuevoHechizo || !nuevoHechizo.name.trim()) return;
    actualizar({ known: [...spells.known, nuevoHechizo] });
    setNuevoHechizo(null);
  };

  const eliminarHechizo = (id: string) =>
    actualizar({ known: spells.known.filter((h) => h.id !== id) });

  const toggleSlot = (nivel: NivelSlot) => {
    const slot = spells.slots[nivel];
    if (slot.spent < slot.total) {
      actualizar({ slots: { ...spells.slots, [nivel]: { ...slot, spent: slot.spent + 1 } } });
    } else {
      actualizar({ slots: { ...spells.slots, [nivel]: { ...slot, spent: 0 } } });
    }
  };

  const actualizarSlotTotal = (nivel: NivelSlot, total: number) => {
    const slot = spells.slots[nivel];
    actualizar({ slots: { ...spells.slots, [nivel]: { total: Math.max(0, total), spent: Math.min(slot.spent, total) } } });
  };

  const hechizosAgrupados = NIVELES_NOMBRE.map((nombre, idx) => ({
    nombre,
    nivel: idx,
    conjuros: spells.known.filter((h) => h.level === idx),
  }));

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      {/* Estadísticas de Lanzamiento */}
      <div className="bg-[#1f2833] border border-[#66fcf1]/10 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-[#d4af37]" />
          <h2 className="text-xs font-bold text-[#c5c6c7]/60 uppercase tracking-wider">Estadísticas Mágicas</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-[#c5c6c7]/40 mb-2">Habilidad</p>
            <select
              value={atributoLanzamiento ?? ''}
              onChange={(e) => actualizar({ spellcastingAbility: (e.target.value || null) as Character['spells']['spellcastingAbility'] })}
              className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg px-3 py-2 text-sm text-[#c5c6c7] focus:outline-none focus:border-[#66fcf1]/40"
            >
              <option value="">—</option>
              {HABILIDADES_LANZAMIENTO.map((h) => (
                <option key={h.key} value={h.key}>{h.nombre}</option>
              ))}
            </select>
          </div>
          <div className="text-center">
            <p className="text-xs text-[#c5c6c7]/40 mb-2">CD Salvación</p>
            <p className="text-3xl font-black text-[#d4af37]">{atributoLanzamiento ? cdSalvacion : '—'}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-[#c5c6c7]/40 mb-2">Ataque Mágico</p>
            <p className="text-3xl font-black text-[#66fcf1]">{atributoLanzamiento ? formatMod(bonoAtaque) : '—'}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-[#c5c6c7]/40 mb-2">Comp.</p>
            <p className="text-3xl font-black text-[#c5c6c7]">{formatMod(bono)}</p>
          </div>
        </div>
      </div>

      {/* Gestor de Slots */}
      <div className="bg-[#1f2833] border border-[#66fcf1]/10 rounded-xl p-5">
        <h2 className="text-xs font-bold text-[#c5c6c7]/40 uppercase tracking-wider mb-4">Espacios de Conjuro</h2>
        <div className="space-y-3">
          {(Object.keys(spells.slots) as NivelSlot[]).map((nivel, idx) => {
            const slot = spells.slots[nivel];
            return (
              <div key={nivel} className="flex items-center gap-3">
                <span className="text-xs text-[#c5c6c7]/50 w-14 text-right">Nv.{idx + 1}</span>
                <input
                  type="number"
                  value={slot.total}
                  min={0}
                  max={9}
                  onChange={(e) => actualizarSlotTotal(nivel, parseInt(e.target.value) || 0)}
                  className="w-10 bg-[#0b0c10] border border-[#66fcf1]/10 rounded text-center text-xs text-[#c5c6c7] focus:outline-none py-1"
                />
                <div className="flex gap-1.5 flex-1">
                  {Array.from({ length: slot.total }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => toggleSlot(nivel)}
                      className={`w-6 h-6 rounded-full border transition-all ${
                        i < slot.spent
                          ? 'bg-[#0b0c10] border-[#c5c6c7]/20'
                          : 'bg-[#66fcf1]/30 border-[#66fcf1]/60 hover:bg-[#66fcf1]/50'
                      }`}
                    />
                  ))}
                  {slot.total === 0 && <span className="text-xs text-[#c5c6c7]/20 italic">Sin slots</span>}
                </div>
                <span className="text-xs text-[#c5c6c7]/40">{slot.spent}/{slot.total}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Libro de Conjuros */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-bold text-[#c5c6c7]/40 uppercase tracking-wider">Libro de Conjuros</h2>
          <button
            onClick={() => setNuevoHechizo(conjuroVacio())}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#66fcf1]/10 text-[#66fcf1] rounded-lg text-xs font-medium hover:bg-[#66fcf1]/20 transition-colors border border-[#66fcf1]/20"
          >
            <Plus className="w-3.5 h-3.5" /> Añadir Conjuro
          </button>
        </div>

        {nuevoHechizo && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#1f2833] border border-[#66fcf1]/30 rounded-xl p-4 mb-4 space-y-3"
          >
            <p className="text-xs font-bold text-[#66fcf1] uppercase tracking-widest">Nuevo Conjuro</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#c5c6c7]/40 mb-1">Nombre *</p>
                <input autoFocus type="text" value={nuevoHechizo.name} onChange={(e) => setNuevoHechizo({ ...nuevoHechizo, name: e.target.value })} className="w-full bg-[#0b0c10] border border-[#66fcf1]/20 rounded-lg px-3 py-2 text-sm text-[#c5c6c7] focus:outline-none focus:border-[#66fcf1]/60" />
              </div>
              <div>
                <p className="text-xs text-[#c5c6c7]/40 mb-1">Nivel (0=Truco)</p>
                <input type="number" min={0} max={9} value={nuevoHechizo.level} onChange={(e) => setNuevoHechizo({ ...nuevoHechizo, level: Math.max(0, Math.min(9, parseInt(e.target.value) || 0)) })} className="w-full bg-[#0b0c10] border border-[#66fcf1]/20 rounded-lg px-3 py-2 text-sm text-[#c5c6c7] focus:outline-none text-center" />
              </div>
              <div>
                <p className="text-xs text-[#c5c6c7]/40 mb-1">Escuela</p>
                <select value={nuevoHechizo.school} onChange={(e) => setNuevoHechizo({ ...nuevoHechizo, school: e.target.value })} className="w-full bg-[#0b0c10] border border-[#66fcf1]/20 rounded-lg px-3 py-2 text-sm text-[#c5c6c7] focus:outline-none">
                  {ESCUELAS.map((e) => <option key={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <p className="text-xs text-[#c5c6c7]/40 mb-1">Tiempo de Lanzamiento</p>
                <select value={nuevoHechizo.castingTime} onChange={(e) => setNuevoHechizo({ ...nuevoHechizo, castingTime: e.target.value })} className="w-full bg-[#0b0c10] border border-[#66fcf1]/20 rounded-lg px-3 py-2 text-sm text-[#c5c6c7] focus:outline-none">
                  {TIEMPOS_INVOCACION.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <p className="text-xs text-[#c5c6c7]/40 mb-1">Alcance</p>
                <input type="text" value={nuevoHechizo.range} onChange={(e) => setNuevoHechizo({ ...nuevoHechizo, range: e.target.value })} className="w-full bg-[#0b0c10] border border-[#66fcf1]/20 rounded-lg px-3 py-2 text-sm text-[#c5c6c7] focus:outline-none" />
              </div>
              <div>
                <p className="text-xs text-[#c5c6c7]/40 mb-1">Duración</p>
                <select value={nuevoHechizo.durationType} onChange={(e) => setNuevoHechizo({ ...nuevoHechizo, durationType: e.target.value as Spell['durationType'], durationTurns: null })} className="w-full bg-[#0b0c10] border border-[#66fcf1]/20 rounded-lg px-3 py-2 text-sm text-[#c5c6c7] focus:outline-none">
                  <option value="instantaneo">Instantáneo</option>
                  <option value="concentracion">Concentración</option>
                  <option value="turnos">Contador de turnos</option>
                  <option value="especial">Especial</option>
                </select>
                {nuevoHechizo.durationType === 'turnos' && (
                  <input type="number" min={1} value={nuevoHechizo.durationTurns ?? 1} onChange={(e) => setNuevoHechizo({ ...nuevoHechizo, durationTurns: parseInt(e.target.value) || 1 })} placeholder="Nº de turnos" className="w-full mt-1 bg-[#0b0c10] border border-[#66fcf1]/20 rounded-lg px-3 py-2 text-sm text-[#c5c6c7] focus:outline-none" />
                )}
              </div>
              <div>
                <p className="text-xs text-[#c5c6c7]/40 mb-1">Dados de Daño</p>
                <input type="text" placeholder="ej. 3d6" value={nuevoHechizo.damageDice} onChange={(e) => setNuevoHechizo({ ...nuevoHechizo, damageDice: e.target.value })} className="w-full bg-[#0b0c10] border border-[#66fcf1]/20 rounded-lg px-3 py-2 text-sm text-[#c5c6c7] focus:outline-none" />
              </div>
            </div>
            <div>
              <p className="text-xs text-[#c5c6c7]/40 mb-1">Descripción</p>
              <textarea rows={3} value={nuevoHechizo.description} onChange={(e) => setNuevoHechizo({ ...nuevoHechizo, description: e.target.value })} className="w-full bg-[#0b0c10] border border-[#66fcf1]/20 rounded-lg px-3 py-2 text-sm text-[#c5c6c7] focus:outline-none resize-none" />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setNuevoHechizo(null)} className="px-4 py-2 text-sm text-[#c5c6c7]/50 hover:text-[#c5c6c7]">Cancelar</button>
              <button onClick={agregarHechizo} className="px-4 py-2 bg-[#66fcf1] text-[#0b0c10] text-sm font-bold rounded-lg hover:bg-[#45a29e] transition-colors">Guardar</button>
            </div>
          </motion.div>
        )}

        <div className="space-y-2">
          {hechizosAgrupados.filter((g) => g.conjuros.length > 0 || g.nivel === 0).map((grupo) => (
            <motion.div key={grupo.nivel} className="bg-[#1f2833] border border-[#66fcf1]/10 rounded-xl overflow-hidden">
              <button
                onClick={() => setSeccionExpandida(seccionExpandida === grupo.nivel ? null : grupo.nivel)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {grupo.nivel === 0 ? <Flame className="w-4 h-4 text-orange-400" /> : <Sparkles className="w-4 h-4 text-[#66fcf1]/60" />}
                  <span className="text-sm font-semibold text-[#c5c6c7]">{grupo.nombre}</span>
                  <span className="text-xs px-2 py-0.5 bg-[#66fcf1]/10 text-[#66fcf1] rounded-full">{grupo.conjuros.length}</span>
                </div>
                {seccionExpandida === grupo.nivel ? <ChevronDown className="w-4 h-4 text-[#c5c6c7]/40" /> : <ChevronRight className="w-4 h-4 text-[#c5c6c7]/40" />}
              </button>
              <AnimatePresence>
                {seccionExpandida === grupo.nivel && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-[#66fcf1]/10"
                  >
                    {grupo.conjuros.length === 0 ? (
                      <p className="text-center py-4 text-xs text-[#c5c6c7]/30 italic">Sin conjuros de este nivel</p>
                    ) : (
                      <div className="divide-y divide-[#66fcf1]/5">
                        {grupo.conjuros.map((hechizo) => (
                          <div key={hechizo.id} className="px-4 py-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-semibold text-sm text-[#c5c6c7]">{hechizo.name}</span>
                                  <span className="text-xs text-[#c5c6c7]/40">{hechizo.school}</span>
                                  {hechizo.damageDice && (
                                    <span className="text-xs px-2 py-0.5 bg-red-500/10 text-red-400 rounded-full border border-red-500/20">{hechizo.damageDice}</span>
                                  )}
                                </div>
                                <div className="flex gap-3 mt-1 text-xs text-[#c5c6c7]/40">
                                  <span>⚡ {hechizo.castingTime}</span>
                                  <span>🎯 {hechizo.range}</span>
                                  <span>⏱ {hechizo.durationType === 'concentracion' ? '🔵 Concentración' : hechizo.durationType === 'turnos' ? `${hechizo.durationTurns ?? '?'} turnos` : hechizo.durationType === 'instantaneo' ? 'Instantáneo' : 'Especial'}</span>
                                </div>
                                {expandido === hechizo.id && hechizo.description && (
                                  <p className="mt-2 text-xs text-[#c5c6c7]/60 leading-relaxed">{hechizo.description}</p>
                                )}
                              </div>
                              <div className="flex items-center gap-1 flex-shrink-0">
                                <button onClick={() => setExpandido(expandido === hechizo.id ? null : hechizo.id)} className="p-1.5 text-[#c5c6c7]/30 hover:text-[#66fcf1] transition-colors text-xs">✦</button>
                                <button onClick={() => eliminarHechizo(hechizo.id)} className="p-1.5 text-[#c5c6c7]/30 hover:text-red-400 transition-colors">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
