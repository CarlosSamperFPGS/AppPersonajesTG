import type { Character } from '../../types/character';
import { BookOpen } from 'lucide-react';

interface DetallesProps {
  personaje: Character;
  onActualizar: (p: Character) => void;
}

const CAMPOS_LORE = [
  { key: 'traits',     etiqueta: 'Rasgos de Personalidad', placeholder: 'Describe los rasgos únicos de tu personaje, sus manías y costumbres...' },
  { key: 'ideals',     etiqueta: 'Ideales',                placeholder: 'Las convicciones más profundas de tu personaje, lo que le hace seguir adelante...' },
  { key: 'flaws',      etiqueta: 'Defectos',               placeholder: 'Las debilidades y vicios que definen la humanidad de tu aventurero...' },
  { key: 'bonds',      etiqueta: 'Vínculos',               placeholder: 'Las conexiones con personas, lugares o eventos que atan a tu personaje al mundo...' },
  { key: 'background', etiqueta: 'Historia (Lore)',         placeholder: 'El pasado de tu personaje, sus orígenes, sus aventuras previas...' },
  { key: 'notes',      etiqueta: 'Notas y Extras',         placeholder: 'Información adicional, apuntes de campaña, recordatorios...' },
] as const;

type LoreKey = typeof CAMPOS_LORE[number]['key'];

export function Detalles({ personaje, onActualizar }: DetallesProps) {
  const { lore } = personaje;

  const actualizarLore = (key: LoreKey, valor: string) =>
    onActualizar({ ...personaje, lore: { ...lore, [key]: valor } });

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
        <BookOpen style={{ width: 18, height: 18, color: 'var(--accent)' }} />
        <h1 style={{ fontSize: 18, fontWeight: 700, color: '#c5c6c7', margin: 0 }}>
          Detalles de {personaje.basicInfo.name}
        </h1>
      </div>

      {CAMPOS_LORE.map(({ key, etiqueta, placeholder }) => (
        <div
          key={key}
          style={{
            background: '#1f2833',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 12,
            padding: 16,
            transition: 'border-color 0.15s',
          }}
        >
          <label style={{
            display: 'block',
            fontSize: 10,
            fontWeight: 700,
            color: 'var(--accent)',
            textTransform: 'uppercase',
            letterSpacing: 1.5,
            marginBottom: 8,
          }}>
            {etiqueta}
          </label>
          <textarea
            value={lore[key]}
            onChange={e => actualizarLore(key, e.target.value)}
            placeholder={placeholder}
            rows={key === 'background' ? 6 : 3}
            style={{
              width: '100%',
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 8,
              padding: '10px 14px',
              fontSize: 13,
              color: '#c5c6c7',
              resize: 'none',
              outline: 'none',
              boxSizing: 'border-box',
              lineHeight: 1.6,
              fontFamily: 'inherit',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = 'var(--glow)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; e.currentTarget.style.boxShadow = 'none'; }}
          />
        </div>
      ))}
    </div>
  );
}
