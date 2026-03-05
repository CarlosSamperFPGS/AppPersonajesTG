import { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Heart, Shield as ShieldIcon, Star, TrendingUp, Activity } from 'lucide-react';
import type { Character, AtributoKey } from '../../types/character';
import {
  calcularModificador,
  calcularBonificadorCompetencia,
  calcularCA,
  aplicarDelta,
  velocidadBasePorRaza,
  calcularBonusSalvacionEquipo,
} from '../../lib/storage';

interface FichaProps {
  personaje: Character;
  onActualizar: (p: Character) => void;
}

const ATRIBUTOS = [
  { key: 'strength'      as AtributoKey, etiqueta: 'FRZ', nombre: 'Fuerza' },
  { key: 'dexterity'     as AtributoKey, etiqueta: 'DES', nombre: 'Destreza' },
  { key: 'constitution'  as AtributoKey, etiqueta: 'CON', nombre: 'Constitución' },
  { key: 'intelligence'  as AtributoKey, etiqueta: 'INT', nombre: 'Inteligencia' },
  { key: 'wisdom'        as AtributoKey, etiqueta: 'SAB', nombre: 'Sabiduría' },
  { key: 'charisma'      as AtributoKey, etiqueta: 'CAR', nombre: 'Carisma' },
];

const HABILIDADES = [
  { key: 'acrobatics'    as const, nombre: 'Acrobacias',         atributo: 'dexterity'    as AtributoKey },
  { key: 'animalHandling'as const, nombre: 'Trato con Animales', atributo: 'wisdom'       as AtributoKey },
  { key: 'arcana'        as const, nombre: 'Arcanos',            atributo: 'intelligence' as AtributoKey },
  { key: 'athletics'     as const, nombre: 'Atletismo',          atributo: 'strength'     as AtributoKey },
  { key: 'deception'     as const, nombre: 'Engaño',            atributo: 'charisma'     as AtributoKey },
  { key: 'history'       as const, nombre: 'Historia',          atributo: 'intelligence' as AtributoKey },
  { key: 'insight'       as const, nombre: 'Perspicacia',       atributo: 'wisdom'       as AtributoKey },
  { key: 'intimidation'  as const, nombre: 'Intimidación',      atributo: 'charisma'     as AtributoKey },
  { key: 'investigation' as const, nombre: 'Investigación',     atributo: 'intelligence' as AtributoKey },
  { key: 'medicine'      as const, nombre: 'Medicina',          atributo: 'wisdom'       as AtributoKey },
  { key: 'nature'        as const, nombre: 'Naturaleza',        atributo: 'intelligence' as AtributoKey },
  { key: 'perception'    as const, nombre: 'Percepción',        atributo: 'wisdom'       as AtributoKey },
  { key: 'performance'   as const, nombre: 'Interpretación',    atributo: 'charisma'     as AtributoKey },
  { key: 'persuasion'    as const, nombre: 'Persuasión',        atributo: 'charisma'     as AtributoKey },
  { key: 'religion'      as const, nombre: 'Religión',          atributo: 'intelligence' as AtributoKey },
  { key: 'sleightOfHand' as const, nombre: 'Juego de Manos',    atributo: 'dexterity'    as AtributoKey },
  { key: 'stealth'       as const, nombre: 'Sigilo',            atributo: 'dexterity'    as AtributoKey },
  { key: 'survival'      as const, nombre: 'Supervivencia',     atributo: 'wisdom'       as AtributoKey },
];

type HabilidadKey = typeof HABILIDADES[number]['key'];

function fmt(mod: number) { return mod >= 0 ? `+${mod}` : `${mod}`; }

const S = {
  card: { background: '#1f2833', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 16 } as React.CSSProperties,
};
const btnSm: React.CSSProperties = { width: 20, height: 20, borderRadius: 4, border: 'none', background: 'rgba(0,0,0,0.4)', color: 'rgba(197,198,199,0.5)', cursor: 'pointer', fontSize: 13, lineHeight: '1' };
const INP: React.CSSProperties = { background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '6px 10px', fontSize: 13, color: '#c5c6c7', outline: 'none', boxSizing: 'border-box' };
const TITLE: React.CSSProperties = { fontSize: 9, fontWeight: 700, color: 'rgba(197,198,199,0.35)', textTransform: 'uppercase', letterSpacing: 2, margin: 0 };
const ROW: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 8, padding: '5px 6px', borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', width: '100%' };

const PROPIEDADES_BADGE: Record<string, { label: string; color: string; bg: string }> = {
  sutileza:      { label: 'Sutileza',       color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' },
  pesada:        { label: 'Pesada',          color: '#f87171', bg: 'rgba(248,113,113,0.12)' },
  ligera:        { label: 'Ligera',          color: '#34d399', bg: 'rgba(52,211,153,0.12)' },
  alcance:       { label: 'Alcance',         color: '#60a5fa', bg: 'rgba(96,165,250,0.12)' },
  'a-dos-manos': { label: 'A dos manos',    color: '#fb923c', bg: 'rgba(251,146,60,0.12)' },
  arrojadiza:    { label: 'Arrojadiza',      color: '#fbbf24', bg: 'rgba(251,191,36,0.12)' },
  recarga:       { label: 'Recarga',         color: '#94a3b8', bg: 'rgba(148,163,184,0.12)' },
  especial:      { label: 'Especial',        color: '#e879f9', bg: 'rgba(232,121,249,0.12)' },
  versatil:      { label: 'Versátil',        color: '#2dd4bf', bg: 'rgba(45,212,191,0.12)' },
};

export function Ficha({ personaje, onActualizar }: FichaProps) {
  const { basicInfo, attributes, combat, skills, savingThrows } = personaje;
  const bono = calcularBonificadorCompetencia(basicInfo.level);
  const ca = calcularCA(personaje);
  const velocidadBase = velocidadBasePorRaza(basicInfo.race);
  const [editandoHP, setEditandoHP] = useState(false);
  const [deltaHP, setDeltaHP] = useState('');

  const upd = (c: Partial<Character>) => onActualizar({ ...personaje, ...c });
  const updCombat = (c: Partial<typeof combat>) => upd({ combat: { ...combat, ...c } });
  const updInfo = (c: Partial<typeof basicInfo>) => upd({ basicInfo: { ...basicInfo, ...c } });
  const updStat = (k: AtributoKey, v: number) => upd({ attributes: { ...attributes, [k]: Math.max(1, Math.min(30, v)) } });
  const toggleSkill = (k: HabilidadKey) => upd({ skills: { ...skills, [k]: !skills[k] } });
  const toggleSave = (k: AtributoKey) => upd({ savingThrows: { ...savingThrows, [k]: !savingThrows[k] } });

  const applyDelta = (heal: boolean) => {
    const v = parseInt(deltaHP);
    if (isNaN(v) || v <= 0) return;
    const res = aplicarDelta(combat.hpCurrent, combat.hpMax, combat.hpTemp, heal ? v : -v);
    updCombat(res);
    setDeltaHP(''); setEditandoHP(false);
  };

  const hpPct = combat.hpMax > 0 ? (combat.hpCurrent / combat.hpMax) * 100 : 0;
  const hpColor = hpPct > 50 ? 'linear-gradient(90deg,#45a29e,var(--accent))' : hpPct > 25 ? '#d4af37' : '#ef4444';

  return (
    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Cabecera */}
      <div style={S.card}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: '#c5c6c7', margin: 0 }}>{basicInfo.name}</h1>
              {/* Inspiración: contador numérico acumulable */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 999, border: `1px solid ${basicInfo.inspiration > 0 ? '#d4af37' : 'rgba(197,198,199,0.12)'}`, background: basicInfo.inspiration > 0 ? 'rgba(212,175,55,0.10)' : 'transparent' }}>
                <Star style={{ width: 10, height: 10, color: basicInfo.inspiration > 0 ? '#d4af37' : 'rgba(197,198,199,0.25)' }} />
                <button onClick={() => updInfo({ inspiration: Math.max(0, (basicInfo.inspiration as number) - 1) })} style={{ ...btnSm, width: 16, height: 16, fontSize: 11 }}>−</button>
                <span style={{ fontSize: 13, fontWeight: 700, color: basicInfo.inspiration > 0 ? '#d4af37' : 'rgba(197,198,199,0.3)', minWidth: 14, textAlign: 'center' }}>{basicInfo.inspiration as number}</span>
                <button onClick={() => updInfo({ inspiration: (basicInfo.inspiration as number) + 1 })} style={{ ...btnSm, width: 16, height: 16, fontSize: 11 }}>+</button>
              </div>
            </div>
            <p style={{ color: 'rgba(197,198,199,0.45)', margin: '3px 0 0', fontSize: 13 }}>
              {basicInfo.race} · {basicInfo.class}
              {personaje.proficiencies.background && <span style={{ color: 'rgba(197,198,199,0.25)', marginLeft: 6 }}>· {personaje.proficiencies.background}</span>}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 9, color: 'rgba(197,198,199,0.35)', textTransform: 'uppercase', letterSpacing: 2, margin: '0 0 4px' }}>Nivel</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button onClick={() => updInfo({ level: Math.max(1, basicInfo.level - 1) })} style={btnSm}>−</button>
                <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--accent)', width: 32, textAlign: 'center' }}>{basicInfo.level}</span>
                <button onClick={() => updInfo({ level: Math.min(20, basicInfo.level + 1) })} style={btnSm}>+</button>
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 9, color: 'rgba(197,198,199,0.35)', textTransform: 'uppercase', letterSpacing: 2, margin: '0 0 4px' }}>Comp.</p>
              <p style={{ fontSize: 24, fontWeight: 800, color: '#d4af37', margin: 0 }}>{fmt(bono)}</p>
            </div>
          </div>
        </div>
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
          <TrendingUp style={{ width: 11, height: 11, color: 'rgba(197,198,199,0.35)' }} />
          <input type="number" value={basicInfo.experience} onChange={e => updInfo({ experience: Math.max(0, parseInt(e.target.value) || 0) })} style={{ ...INP, width: 80 }} />
          <span style={{ fontSize: 11, color: 'rgba(197,198,199,0.25)' }}>XP</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px,1fr) 2fr', gap: 16 }}>
        {/* Atributos + Salvaciones */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={TITLE}>Atributos</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {ATRIBUTOS.map(({ key, etiqueta, nombre }) => {
              const p = attributes[key];
              const m = calcularModificador(p);
              return (
                <motion.div key={key} whileHover={{ scale: 1.02 }} style={{ ...S.card, padding: 10, textAlign: 'center' }}>
                  <p style={{ fontSize: 9, fontWeight: 700, color: 'var(--accent)', letterSpacing: 2, margin: 0 }}>{etiqueta}</p>
                  <p style={{ fontSize: 26, fontWeight: 900, color: '#c5c6c7', margin: '2px 0' }}>{fmt(m)}</p>
                  <p style={{ fontSize: 9, color: 'rgba(197,198,199,0.3)', margin: 0 }}>{nombre}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 5 }}>
                    <button onClick={() => updStat(key, p - 1)} style={btnSm}>−</button>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#c5c6c7', width: 22, textAlign: 'center' }}>{p}</span>
                    <button onClick={() => updStat(key, p + 1)} style={btnSm}>+</button>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <h2 style={TITLE}>Salvaciones</h2>
          <div style={S.card}>
            {ATRIBUTOS.map(({ key, etiqueta }) => {
              const m = calcularModificador(attributes[key]);
              const prof = savingThrows[key];
              const bonus = calcularBonusSalvacionEquipo(personaje, key);
              const total = m + (prof ? bono : 0) + bonus;
              return (
                <button key={key} onClick={() => toggleSave(key)} style={ROW}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0, background: prof ? 'var(--accent)' : 'transparent', border: `1.5px solid ${prof ? 'var(--accent)' : 'rgba(197,198,199,0.2)'}` }} />
                  <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--accent)', width: 24 }}>{etiqueta}</span>
                  <span style={{ fontSize: 11, color: 'rgba(197,198,199,0.5)', flex: 1, textAlign: 'left' }}>
                    {['Fuerza','Destreza','Constitución','Inteligencia','Sabiduría','Carisma'][['strength','dexterity','constitution','intelligence','wisdom','charisma'].indexOf(key)]}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#c5c6c7' }}>{fmt(total)}</span>
                  {bonus !== 0 && <span style={{ fontSize: 9, color: '#d4af37' }}>+{bonus}eq</span>}
                </button>
              );
            })}
          </div>

          {/* Proficiencias */}
          {(personaje.proficiencies.armorTypes.length > 0 || personaje.proficiencies.weapons.length > 0 || personaje.proficiencies.languages.length > 0 || personaje.proficiencies.tools.length > 0) && (
            <>
              <h2 style={TITLE}>Proficiencias & Idiomas</h2>
              <div style={{ ...S.card, padding: 12 }}>
                {personaje.proficiencies.armorTypes.length > 0 && (
                  <div style={{ marginBottom: 8 }}>
                    <p style={{ fontSize: 10, color: 'rgba(197,198,199,0.4)', margin: 0, textTransform: 'uppercase' }}>🛡 Armaduras</p>
                    <p style={{ fontSize: 11, color: '#c5c6c7', margin: 0 }}>{personaje.proficiencies.armorTypes.join(', ')}</p>
                  </div>
                )}
                {personaje.proficiencies.weapons.length > 0 && (
                  <div style={{ marginBottom: 8 }}>
                    <p style={{ fontSize: 10, color: 'rgba(197,198,199,0.4)', margin: 0, textTransform: 'uppercase' }}>⚔ Armas</p>
                    <p style={{ fontSize: 11, color: '#c5c6c7', margin: 0 }}>{personaje.proficiencies.weapons.join(', ')}</p>
                  </div>
                )}
                {personaje.proficiencies.tools.length > 0 && (
                  <div style={{ marginBottom: 8 }}>
                    <p style={{ fontSize: 10, color: 'rgba(197,198,199,0.4)', margin: 0, textTransform: 'uppercase' }}>🔨 Herramientas</p>
                    <p style={{ fontSize: 11, color: '#c5c6c7', margin: 0 }}>{personaje.proficiencies.tools.join(', ')}</p>
                  </div>
                )}
                {personaje.proficiencies.languages.length > 0 && (
                  <div>
                    <p style={{ fontSize: 10, color: 'rgba(197,198,199,0.4)', margin: 0, textTransform: 'uppercase' }}>🗣 Idiomas</p>
                    <p style={{ fontSize: 11, color: '#c5c6c7', margin: 0 }}>{personaje.proficiencies.languages.join(', ')}</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Combate + HP + Habilidades */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={TITLE}>Combate</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {/* CA */}
            <div style={{ ...S.card, textAlign: 'center' }}>
              <ShieldIcon style={{ width: 15, height: 15, color: 'var(--accent)', margin: '0 auto 3px' }} />
              <p style={{ fontSize: 30, fontWeight: 900, color: 'var(--accent)', margin: 0 }}>{ca}</p>
              <p style={{ fontSize: 9, color: 'rgba(197,198,199,0.3)', textTransform: 'uppercase', letterSpacing: 1 }}>CA</p>
            </div>
            {/* Iniciativa */}
            <div style={{ ...S.card, textAlign: 'center' }}>
              <Zap style={{ width: 15, height: 15, color: '#d4af37', margin: '0 auto 3px' }} />
              <p style={{ fontSize: 30, fontWeight: 900, color: '#d4af37', margin: 0 }}>{fmt(calcularModificador(attributes.dexterity))}</p>
              <p style={{ fontSize: 9, color: 'rgba(197,198,199,0.3)', textTransform: 'uppercase', letterSpacing: 1 }}>Iniciativa</p>
            </div>
            {/* Velocidad */}
            <div style={{ ...S.card, textAlign: 'center' }}>
              <Activity style={{ width: 15, height: 15, color: 'rgba(197,198,199,0.25)', margin: '0 auto 3px' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <button onClick={() => updCombat({ speed: Math.max(0, combat.speed - 1) })} style={btnSm}>−</button>
                <span style={{ fontSize: 26, fontWeight: 900, color: '#c5c6c7' }}>{combat.speed}</span>
                <button onClick={() => updCombat({ speed: combat.speed + 1 })} style={btnSm}>+</button>
              </div>
              <p style={{ fontSize: 9, color: 'rgba(197,198,199,0.3)', textTransform: 'uppercase', letterSpacing: 1 }}>
                m/turno · base {velocidadBase}m
              </p>
            </div>
          </div>

          {/* HP */}
          <div style={S.card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Heart style={{ width: 13, height: 13, color: '#f87171' }} />
              <h3 style={{ ...TITLE, letterSpacing: 1.5 }}>Puntos de Golpe</h3>
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#c5c6c7' }}>
                  {combat.hpCurrent}
                  {combat.hpTemp > 0 && <span style={{ color: 'var(--accent)', marginLeft: 6, fontSize: 11 }}>(+{combat.hpTemp} tmp)</span>}
                </span>
                <span style={{ fontSize: 13, color: 'rgba(197,198,199,0.35)' }}>/ {combat.hpMax}</span>
              </div>
              <div style={{ height: 9, background: 'rgba(0,0,0,0.4)', borderRadius: 5, overflow: 'hidden' }}>
                <motion.div animate={{ width: `${hpPct}%` }} style={{ height: '100%', borderRadius: 5, background: hpColor }} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
              {[
                { label: 'HP Máximo', value: combat.hpMax, onChange: (v: number) => updCombat({ hpMax: Math.max(1, v) }) },
                { label: 'HP Temporal', value: combat.hpTemp, onChange: (v: number) => updCombat({ hpTemp: Math.max(0, v) }) },
                { label: 'HP Actual', value: combat.hpCurrent, onChange: (v: number) => updCombat({ hpCurrent: Math.max(0, Math.min(combat.hpMax, v)) }) },
              ].map(({ label, value, onChange }) => (
                <div key={label}>
                  <p style={{ fontSize: 10, color: 'rgba(197,198,199,0.3)', margin: '0 0 4px' }}>{label}</p>
                  <input type="number" value={value} onChange={e => onChange(parseInt(e.target.value) || 0)} style={{ ...INP, width: '100%', textAlign: 'center' }} />
                </div>
              ))}
            </div>
            {editandoHP ? (
              <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                <input autoFocus type="number" value={deltaHP} onChange={e => setDeltaHP(e.target.value)} onKeyDown={e => e.key === 'Enter' && applyDelta(false)} placeholder="Cantidad..." style={{ ...INP, flex: 1 }} />
                <button onClick={() => applyDelta(false)} style={{ padding: '6px 10px', borderRadius: 8, border: 'none', background: 'rgba(239,68,68,0.18)', color: '#f87171', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>−Daño</button>
                <button onClick={() => applyDelta(true)}  style={{ padding: '6px 10px', borderRadius: 8, border: 'none', background: 'var(--accent-dim)', color: 'var(--accent)', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>+Curar</button>
                <button onClick={() => setEditandoHP(false)} style={{ padding: '6px 8px', borderRadius: 8, border: 'none', background: 'transparent', color: 'rgba(197,198,199,0.3)', cursor: 'pointer' }}>✕</button>
              </div>
            ) : (
              <button onClick={() => setEditandoHP(true)} style={{ marginTop: 8, width: '100%', padding: 6, borderRadius: 8, border: '1px dashed rgba(255,255,255,0.07)', background: 'transparent', color: 'rgba(197,198,199,0.2)', fontSize: 11, cursor: 'pointer' }}>
                + Aplicar Daño / Curación rápida
              </button>
            )}
          </div>

          {/* Habilidades */}
          <h2 style={TITLE}>Habilidades</h2>
          <div style={{ ...S.card, padding: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
              {HABILIDADES.map(({ key, nombre, atributo }) => {
                const m = calcularModificador(attributes[atributo]);
                const prof = skills[key];
                const total = m + (prof ? bono : 0);
                return (
                  <button key={key} onClick={() => toggleSkill(key)} style={ROW}>
                    <div style={{ width: 9, height: 9, borderRadius: '50%', flexShrink: 0, background: prof ? 'var(--accent)' : 'transparent', border: `1.5px solid ${prof ? 'var(--accent)' : 'rgba(197,198,199,0.18)'}` }} />
                    <span style={{ fontSize: 11, color: 'rgba(197,198,199,0.6)', flex: 1, textAlign: 'left' }}>{nombre}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#c5c6c7' }}>{fmt(total)}</span>
                    <span style={{ fontSize: 9, color: 'rgba(197,198,199,0.2)', width: 22, textAlign: 'right' }}>
                      {atributo.substring(0, 3).toUpperCase()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
