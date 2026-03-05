// ============================================
// TIPOS PRINCIPALES DE D&D TG Edition 2026
// ============================================

export type AtributoKey = 'strength' | 'dexterity' | 'constitution' | 'intelligence' | 'wisdom' | 'charisma';

export type EquipmentSlot =
  | 'yelmo'
  | 'capa'
  | 'pechera'
  | 'pantalones'
  | 'guantes'
  | 'botas'
  | 'collar'
  | 'anillo'
  | 'mano-principal'
  | 'mano-secundaria';

export type TipoArmadura = 'ligera' | 'media' | 'pesada';

export type ArmaPropiedad =
  | 'sutileza'
  | 'pesada'
  | 'ligera'
  | 'alcance'
  | 'a-dos-manos'
  | 'arrojadiza'
  | 'recarga'
  | 'especial'
  | 'versatil';

export type DamageEntry = {
  dice: string;       // ej. "1d8"
  type: string;       // ej. "Cortante"
  label?: string;     // ej. "Base", "Radiante extra"
};

export type Item = {
  id: string;
  name: string;
  description: string;
  quantity: number;

  category: 'EQUIPABLE' | 'CONSUMIBLE' | 'BARATIJA' | 'OTRO';

  // --- Subtipos y propiedades específicas ---

  // EQUIPABLE
  subtipo?: 'Arma' | 'Armadura' | 'Accesorio' | 'Escudo';
  
  // > Arma
  tipoArma?: string; // Espada, Lanza, etc.
  claseArma?: 'Marcial' | 'Simple';
  alcance?: number; // en metros
  dañoBase?: string; // ej: "1d8"
  dañoAdicional?: string; // ej: "+1d6 Radiante"

  // > Armadura
  caBase?: number;
  tipoArmadura?: 'Ligera' | 'Media' | 'Pesada';
  bonusCA?: number; // Para accesorios y escudos
  
  // > Accesorio
  slot?: 'Yelmo' | 'Capa' | 'Pantalones' | 'Guantes' | 'Botas' | 'Collar' | 'Anillo';
  
  // CONSUMIBLE
  subtipoConsumible?: 'Pocion' | 'Suministro' | 'Elixir';
  
  // > Poción
  valorCuracion?: string; // ej: "2d4"
  
  // > Suministro
  cantidadSuministros?: number;
  
  // > Elixir
  bonusElixir?: string; // ej: "+2 Ataque"
  duracionElixir?: number; // en turnos
};

export type Spell = {
  id: string;
  name: string;
  level: number; // 0 = Truco
  school: string;
  castingTime: string;
  range: string;
  durationType: 'instantaneo' | 'concentracion' | 'turnos' | 'especial';
  durationTurns: number | null; // solo si durationType === 'turnos'
  description: string;
  damageDice: string;
};

export type Proficiencias = {
  background: string;
  armorTypes: ('ligera' | 'media' | 'pesada' | 'escudos')[];
  weapons: string[]; // nombres exactos del catálogo de armas
  languages: string[];
  tools: string[];
};

export type Character = {
  id: string;
  version: number;

  basicInfo: {
    name: string;
    race: string;
    class: string;
    level: number;
    experience: number;
    inspiration: number;
  };

  attributes: {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
  };

  combat: {
    hpCurrent: number;
    hpMax: number;
    hpTemp: number;
    speed: number; // en metros
    hitDiceSpent: number;
    deathSaves: { successes: number; failures: number };
  };

  skills: {
    acrobatics: boolean;
    animalHandling: boolean;
    arcana: boolean;
    athletics: boolean;
    deception: boolean;
    history: boolean;
    insight: boolean;
    intimidation: boolean;
    investigation: boolean;
    medicine: boolean;
    nature: boolean;
    perception: boolean;
    performance: boolean;
    persuasion: boolean;
    religion: boolean;
    sleightOfHand: boolean;
    stealth: boolean;
    survival: boolean;
  };

  savingThrows: {
    strength: boolean;
    dexterity: boolean;
    constitution: boolean;
    intelligence: boolean;
    wisdom: boolean;
    charisma: boolean;
  };

  proficiencies: Proficiencias;

  inventory: {
    // Todos los objetos del personaje (equipados o no)
    items: Item[];
    currency: {
      copper: number;
    };
  };

  spells: {
    spellcastingAbility: AtributoKey | null;
    slots: {
      level1: { total: number; spent: number };
      level2: { total: number; spent: number };
      level3: { total: number; spent: number };
      level4: { total: number; spent: number };
      level5: { total: number; spent: number };
      level6: { total: number; spent: number };
      level7: { total: number; spent: number };
      level8: { total: number; spent: number };
      level9: { total: number; spent: number };
    };
    known: Spell[];
  };

  lore: {
    traits: string;
    ideals: string;
    flaws: string;
    bonds: string;
    background: string;
    notes: string;
  };
};
