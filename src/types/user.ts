// ─── TIPOS DE USUARIO Y ROL ──────────────────────────────────────────────────

export type Rol = 'usuario' | 'admin';

export type Usuario = {
  id: string;
  username: string;
  passwordHash: string; // SHA-simple simulado: btoa(username+password)
  rol: Rol;
  creadoEn: string; // ISO date
};

export type SesionActiva = {
  userId: string;
  username: string;
  rol: Rol;
};

// ─── PLANTILLA GLOBAL DE ÍTEMS (Solo Admin puede crear) ──────────────────────

import type { EquipmentSlot, DamageEntry, ArmaPropiedad } from './character';

export type ItemPlantilla = {
  id: string;
  nombre: string;
  descripcion: string;
  cantidad: number;
  creadoPor: string; // userId del admin
  creadoEn: string;
  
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
