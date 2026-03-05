import type { Character, Item, AtributoKey } from '../types/character';
import type { Usuario, ItemPlantilla } from '../types/user';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'tg_edition_personajes';
const STORAGE_USUARIOS = 'tg_usuarios';
const STORAGE_CATALOGO = 'tg_catalogo_global';
const SESION_KEY = 'tg_sesion_activa';


// ─── MIGRACIÓN DE DATOS ────────────────────────────────────────────────────────
// Convierte personajes del formato v1 al v2 automáticamente
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function migrarPersonaje(raw: any): Character {
  // v1 usaba inventory.equipment — v2 usa inventory.items
  const hasItems = raw?.inventory?.items !== undefined;
  const items = hasItems
    ? raw.inventory.items
    : (raw?.inventory?.equipment ?? []).map((item: any) => {
      const isArmor = item.type === 'Armadura';
      const isWeapon = item.type === 'Arma';
      const isShield = item.type === 'Escudo';
      return {
        ...item,
        isEquippable: isArmor || isWeapon || isShield || item.category === 'Equipable',
        slot: item.isEquipped ? (isArmor ? 'pechera' : isShield ? 'mano-secundaria' : 'mano-principal') : null,
        acBase: isArmor ? (item.acBonus ?? null) : null,
        armorType: isArmor ? 'media' : null,
        acBonus: isShield ? (item.acBonus ?? 2) : null,
        statBonus: null,
        savingBonus: null,
        weaponCategory: isWeapon ? 'sencilla' : null,
        weaponType: isWeapon ? 'cuerpo-a-cuerpo' : null,
        weaponProperties: [],
        damages: item.damageDice ? [{ dice: item.damageDice, type: item.damageType || 'Cortante', label: 'Base' }] : [],
        consumableType: item.category === 'Consumible' ? 'pocion' : null,
        healDice: null,
        suppliesCount: null,
      };
    });

  // Asegurar campos de combat (speed puede no existir en v1)
  const combat = {
    hpCurrent: raw?.combat?.hpCurrent ?? 10,
    hpMax: raw?.combat?.hpMax ?? 10,
    hpTemp: raw?.combat?.hpTemp ?? 0,
    speed: raw?.combat?.speed ?? velocidadBasePorRaza(raw?.basicInfo?.race ?? ''),
    hitDiceSpent: raw?.combat?.hitDiceSpent ?? 0,
    deathSaves: raw?.combat?.deathSaves ?? { successes: 0, failures: 0 },
  };

  // Asegurar proficiencias (no existían en v1)
  const proficiencies = raw?.proficiencies ?? {
    background: 'Sin trasfondo',
    armorTypes: [],
    weapons: [],
    languages: ['Común'],
    tools: [],
  };

  return {
    ...raw,
    version: 2,
    combat,
    proficiencies,
    inventory: {
      items,
      currency: raw?.inventory?.currency ?? { copper: 0 },
    },
  } as Character;
}

// ─── PERSISTENCIA ────────────────────────────────────────────────────────────

export function getPersonajes(): Character[] {
  try {
    const datos = localStorage.getItem(STORAGE_KEY);
    if (!datos) return [];
    const parsed = JSON.parse(datos);
    return parsed.map(migrarPersonaje);
  } catch {
    return [];
  }
}

/** Devuelve solo los personajes del usuario activo */
export function getPersonajesDeUsuario(userId: string): Character[] {
  return getPersonajes().filter(p => (p as any).ownerId === userId || !(p as any).ownerId);
}

/** Admin: devuelve todos los personajes */
export function getPersonajesAdmin(): Character[] {
  return getPersonajes();
}

export function guardarPersonajes(personajes: Character[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(personajes));
}

// ─── USUARIOS ─────────────────────────────────────────────────────────────────

function hashSimple(username: string, password: string): string {
  return btoa(`${username}:${password}`);
}

function seedUsuarios(): Usuario[] {
  const d = new Date().toISOString();
  return [
    { id: 'admin-001', username: 'Admin', passwordHash: hashSimple('Admin', 'Admin123'), rol: 'admin', creadoEn: d },
    { id: 'usr-001', username: 'Fariña', passwordHash: hashSimple('Fariña', 'Fariña01'), rol: 'usuario', creadoEn: d },
    { id: 'usr-002', username: 'Alfonso', passwordHash: hashSimple('Alfonso', 'Dino02'), rol: 'usuario', creadoEn: d },
    { id: 'usr-003', username: 'Saul', passwordHash: hashSimple('Saul', 'Raxet03'), rol: 'usuario', creadoEn: d },
    { id: 'usr-004', username: 'Jorge', passwordHash: hashSimple('Jorge', 'Jorge04'), rol: 'usuario', creadoEn: d },
    { id: 'usr-005', username: 'Sergio', passwordHash: hashSimple('Sergio', 'Elfo05'), rol: 'usuario', creadoEn: d },
    { id: 'usr-006', username: 'Dani', passwordHash: hashSimple('Dani', 'Abuelito06'), rol: 'usuario', creadoEn: d },
    { id: 'usr-007', username: 'Margarit', passwordHash: hashSimple('Margarit', 'Cazacu07'), rol: 'usuario', creadoEn: d },
    { id: 'usr-008', username: 'Tudor', passwordHash: hashSimple('Tudor', 'Tudorito08'), rol: 'usuario', creadoEn: d },
  ];
}

export function resetearStorage() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(STORAGE_CATALOGO);
  localStorage.removeItem(SESION_KEY);
  const seed = seedUsuarios();
  localStorage.setItem(STORAGE_USUARIOS, JSON.stringify(seed));
  return seed;
}

export function getUsuarios(): Usuario[] {
  try {
    const datos = localStorage.getItem(STORAGE_USUARIOS);
    if (!datos) {
      const seed = seedUsuarios();
      localStorage.setItem(STORAGE_USUARIOS, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(datos);
  } catch {
    return seedUsuarios();
  }
}

export function guardarUsuarios(usuarios: Usuario[]): void {
  localStorage.setItem(STORAGE_USUARIOS, JSON.stringify(usuarios));
}

export function loginUsuario(username: string, password: string): Usuario | null {
  const hash = hashSimple(username, password);
  const usuarios = getUsuarios();
  return usuarios.find(u => u.username === username && u.passwordHash === hash) ?? null;
}

export function registrarUsuario(username: string, password: string): Usuario | null {
  const usuarios = getUsuarios();
  if (usuarios.find(u => u.username === username)) return null; // ya existe
  const nuevo: Usuario = {
    id: uuidv4(),
    username,
    passwordHash: hashSimple(username, password),
    rol: 'usuario',
    creadoEn: new Date().toISOString(),
  };
  guardarUsuarios([...usuarios, nuevo]);
  return nuevo;
}

// ─── CATÁLOGO GLOBAL DE ÍTEMS (Admin) ─────────────────────────────────────────

export function getCatalogoGlobal(): ItemPlantilla[] {
  try {
    const datos = localStorage.getItem(STORAGE_CATALOGO);
    return datos ? JSON.parse(datos) : [];
  } catch {
    return [];
  }
}

export function guardarCatalogoGlobal(catalogo: ItemPlantilla[]): void {
  localStorage.setItem(STORAGE_CATALOGO, JSON.stringify(catalogo));
}

/**
 * Envía un ítem del catálogo global al inventario de un personaje específico.
 * Returns the updated character list.
 */
export function enviarItemAPersonaje(
  plantilla: ItemPlantilla,
  personajeId: string
): Character[] {
  const personajes = getPersonajes();
  const nuevosPersonajes = personajes.map(p => {
    if (p.id !== personajeId) return p;

    // Deep clone para evitar bugs de referencia
    const itemCopia = JSON.parse(JSON.stringify(plantilla));

    const nuevoItem: Item = {
      id: uuidv4(),
      ...itemCopia
    };

    return {
      ...p,
      inventory: { ...p.inventory, items: [...p.inventory.items, nuevoItem] },
    };
  });
  guardarPersonajes(nuevosPersonajes);
  return nuevosPersonajes;
}



// ─── CÁLCULOS ─────────────────────────────────────────────────────────────────

export function calcularModificador(puntuacion: number): number {
  return Math.floor((puntuacion - 10) / 2);
}

export function calcularBonificadorCompetencia(nivel: number): number {
  return Math.ceil(nivel / 4) + 1;
}

/**
 * Velocidad base en metros según la raza (TG Edition 2026).
 * 30 ft = 10 m (base), Enano/Mediano/Gnomo = 8 m, Elfo = 12 m.
 */
export function velocidadBasePorRaza(raza: string): number {
  const r = raza.toLowerCase();
  if (['enano', 'mediano', 'gnomo'].some(n => r.includes(n))) return 8;
  if (r.includes('elfo')) return 12;
  return 10;
}

/**
 * Calcula la Clase de Armadura (CA) dinámicamente.
 *
 * Reglas:
 * - Sin pechera: 10 + ModDES
 * - Pechera Ligera: acBase + ModDES
 * - Pechera Media: acBase + min(ModDES, 2)
 * - Pechera Pesada: acBase
 * - Cada pieza equipada puede sumar su acBonus individual
 */
export function calcularCA(personaje: Character): number {
  const desMod = calcularModificador(personaje.attributes.dexterity);
  const itemsEquipados = personaje.inventory.items.filter(i => i.slot);

  const pechera = itemsEquipados.find(i => i.subtipo === 'Armadura');

  let caBase: number;

  if (!pechera || !pechera.caBase) {
    caBase = 10 + desMod;
  } else {
    switch (pechera.tipoArmadura) {
      case 'Ligera':
        caBase = pechera.caBase + desMod;
        break;
      case 'Media':
        caBase = pechera.caBase + Math.min(desMod, 2);
        break;
      case 'Pesada':
        caBase = pechera.caBase;
        break;
      default:
        caBase = 10 + desMod;
    }
  }

  const bonusTotal = itemsEquipados
    .filter(i => i.subtipo !== 'Armadura')
    .reduce((acc, item) => acc + (item.bonusCA || 0), 0);

  return caBase + bonusTotal;
}

/**
 * Aplica daño o curación respetando las reglas de Vida Temporal:
 * - DAÑO: reduce hpTemp primero; el exceso va a hpCurrent.
 * - CURACIÓN: NUNCA toca hpTemp, solo sube hpCurrent hasta hpMax.
 */
export function aplicarDelta(
  hpCurrent: number,
  hpMax: number,
  hpTemp: number,
  delta: number // positivo = curación, negativo = daño
): { hpCurrent: number; hpTemp: number } {
  if (delta >= 0) {
    // Curación — ignora hpTemp
    return {
      hpCurrent: Math.min(hpCurrent + delta, hpMax),
      hpTemp,
    };
  }

  // Daño
  const daño = Math.abs(delta);
  if (daño <= hpTemp) {
    return { hpCurrent, hpTemp: hpTemp - daño };
  }
  const exceso = daño - hpTemp;
  return {
    hpCurrent: Math.max(hpCurrent - exceso, 0),
    hpTemp: 0,
  };
}

// ─── ITEM VACÍO ───────────────────────────────────────────────────────────────

export function crearItemVacio(): Item {
  return {
    id: uuidv4(),
    name: '',
    description: '',
    quantity: 1,
    category: 'OTRO',
  };
}

// ─── PERSONAJE VACÍO ──────────────────────────────────────────────────────────

export function crearPersonajeVacio(
  nombre: string,
  raza: string,
  clase: string,
  trasfondo: string = '',
  proficienciasArmadura: Character['proficiencies']['armorTypes'] = [],
  proficienciasArmas: string[] = []
): Character {
  return {
    id: uuidv4(),
    version: 2,
    basicInfo: {
      name: nombre,
      race: raza,
      class: clase,
      level: 1,
      experience: 0,
      inspiration: 0,
    },
    attributes: {
      strength: 10,
      dexterity: 10,
      constitution: 10,
      intelligence: 10,
      wisdom: 10,
      charisma: 10,
    },
    combat: {
      hpCurrent: 10,
      hpMax: 10,
      hpTemp: 0,
      speed: velocidadBasePorRaza(raza),
      hitDiceSpent: 0,
      deathSaves: { successes: 0, failures: 0 },
    },
    skills: {
      acrobatics: false,
      animalHandling: false,
      arcana: false,
      athletics: false,
      deception: false,
      history: false,
      insight: false,
      intimidation: false,
      investigation: false,
      medicine: false,
      nature: false,
      perception: false,
      performance: false,
      persuasion: false,
      religion: false,
      sleightOfHand: false,
      stealth: false,
      survival: false,
    },
    savingThrows: {
      strength: false,
      dexterity: false,
      constitution: false,
      intelligence: false,
      wisdom: false,
      charisma: false,
    },
    proficiencies: {
      background: trasfondo,
      armorTypes: proficienciasArmadura,
      weapons: proficienciasArmas,
      languages: ['Común'],
      tools: [],
    },
    inventory: {
      items: [],
      currency: { copper: 0 },
    },
    spells: {
      spellcastingAbility: null,
      slots: {
        level1: { total: 0, spent: 0 },
        level2: { total: 0, spent: 0 },
        level3: { total: 0, spent: 0 },
        level4: { total: 0, spent: 0 },
        level5: { total: 0, spent: 0 },
        level6: { total: 0, spent: 0 },
        level7: { total: 0, spent: 0 },
        level8: { total: 0, spent: 0 },
        level9: { total: 0, spent: 0 },
      },
      known: [],
    },
    lore: {
      traits: '',
      ideals: '',
      flaws: '',
      bonds: '',
      background: '',
      notes: '',
    },
  };
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

export function tieneProficienciaArma(personaje: Character, nombreArma: string): boolean {
  return personaje.proficiencies.weapons.includes(nombreArma);
}

export function tieneProficienciaArmadura(
  personaje: Character,
  tipo: 'ligera' | 'media' | 'pesada' | 'escudos'
): boolean {
  return personaje.proficiencies.armorTypes.includes(tipo);
}

