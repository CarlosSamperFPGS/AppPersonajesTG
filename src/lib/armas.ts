import type { ArmaPropiedad } from '../types/character';

export type CatalogoArma = {
  nombre: string;
  categoria: 'sencilla' | 'marcial';
  tipo: 'cuerpo-a-cuerpo' | 'distancia';
  dado: string;
  dado2manos?: string; // para Versátil
  propiedades: ArmaPropiedad[];
  tipoDetalles?: string; // descripción extra para propiedades especiales
};

export const CATALOGO_ARMAS: CatalogoArma[] = [
  // ─── SENCILLAS — CUERPO A CUERPO ───────────────────────────────────────
  { nombre: 'Garrote',         categoria: 'sencilla', tipo: 'cuerpo-a-cuerpo', dado: '1d4', propiedades: ['ligera'] },
  { nombre: 'Daga',            categoria: 'sencilla', tipo: 'cuerpo-a-cuerpo', dado: '1d4', propiedades: ['sutileza', 'ligera', 'arrojadiza'] },
  { nombre: 'Gran garrote',    categoria: 'sencilla', tipo: 'cuerpo-a-cuerpo', dado: '1d8', propiedades: ['a-dos-manos'] },
  { nombre: 'Hacha de mano',   categoria: 'sencilla', tipo: 'cuerpo-a-cuerpo', dado: '1d6', propiedades: ['ligera', 'arrojadiza'] },
  { nombre: 'Jabalina',        categoria: 'sencilla', tipo: 'cuerpo-a-cuerpo', dado: '1d6', propiedades: ['arrojadiza'] },
  { nombre: 'Martillo ligero', categoria: 'sencilla', tipo: 'cuerpo-a-cuerpo', dado: '1d4', propiedades: ['ligera', 'arrojadiza'] },
  { nombre: 'Maza',            categoria: 'sencilla', tipo: 'cuerpo-a-cuerpo', dado: '1d6', propiedades: [] },
  { nombre: 'Bastón',          categoria: 'sencilla', tipo: 'cuerpo-a-cuerpo', dado: '1d6', dado2manos: '1d8', propiedades: ['versatil'] },
  { nombre: 'Hoz',             categoria: 'sencilla', tipo: 'cuerpo-a-cuerpo', dado: '1d4', propiedades: ['ligera'] },
  { nombre: 'Lanza',           categoria: 'sencilla', tipo: 'cuerpo-a-cuerpo', dado: '1d6', dado2manos: '1d8', propiedades: ['arrojadiza', 'versatil'] },

  // ─── SENCILLAS — DISTANCIA ────────────────────────────────────────────
  { nombre: 'Cerbatana',       categoria: 'sencilla', tipo: 'distancia', dado: '1', propiedades: ['recarga'] },
  { nombre: 'Ballesta ligera', categoria: 'sencilla', tipo: 'distancia', dado: '1d8', propiedades: ['recarga', 'a-dos-manos'] },
  { nombre: 'Dardo',           categoria: 'sencilla', tipo: 'distancia', dado: '1d4', propiedades: ['sutileza', 'arrojadiza'] },
  { nombre: 'Arco corto',      categoria: 'sencilla', tipo: 'distancia', dado: '1d6', propiedades: ['a-dos-manos'] },
  { nombre: 'Honda',           categoria: 'sencilla', tipo: 'distancia', dado: '1d4', propiedades: [] },

  // ─── MARCIALES — CUERPO A CUERPO ───────────────────────────────────────
  { nombre: 'Hacha de batalla',    categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d8',  dado2manos: '1d10', propiedades: ['versatil'] },
  { nombre: 'Mangual',             categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d8',  propiedades: [] },
  { nombre: 'Glaive',              categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d10', propiedades: ['pesada', 'alcance', 'a-dos-manos'] },
  { nombre: 'Gran hacha',          categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d12', propiedades: ['pesada', 'a-dos-manos'] },
  { nombre: 'Espadón',             categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '2d6',  propiedades: ['pesada', 'a-dos-manos'] },
  { nombre: 'Alabarda',            categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d10', propiedades: ['pesada', 'alcance', 'a-dos-manos'] },
  { nombre: 'Lanza de caballería', categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d12', propiedades: ['alcance', 'especial'], tipoDetalles: 'Ventaja al atacar montado' },
  { nombre: 'Espada larga',        categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d8',  dado2manos: '1d10', propiedades: ['versatil'] },
  { nombre: 'Mazo',                categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '2d6',  propiedades: ['pesada'] },
  { nombre: 'Lucero del alba',     categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d8',  propiedades: [] },
  { nombre: 'Pica',                categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d10', propiedades: ['pesada', 'alcance', 'a-dos-manos'] },
  { nombre: 'Estoque',             categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d8',  propiedades: ['sutileza'] },
  { nombre: 'Cimitara',            categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d6',  propiedades: ['sutileza', 'ligera'] },
  { nombre: 'Espada corta',        categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d6',  propiedades: ['sutileza', 'ligera'] },
  { nombre: 'Tridente',            categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d6',  dado2manos: '1d8', propiedades: ['arrojadiza', 'versatil'] },
  { nombre: 'Pico de guerra',      categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d8',  propiedades: [] },
  { nombre: 'Martillo de guerra',  categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d8',  dado2manos: '1d10', propiedades: ['versatil'] },
  { nombre: 'Látigo',              categoria: 'marcial', tipo: 'cuerpo-a-cuerpo', dado: '1d4',  propiedades: ['sutileza', 'alcance'] },

  // ─── MARCIALES — DISTANCIA ────────────────────────────────────────────
  { nombre: 'Ballesta pesada',  categoria: 'marcial', tipo: 'distancia', dado: '1d10', propiedades: ['pesada', 'recarga', 'a-dos-manos'] },
  { nombre: 'Ballesta de mano', categoria: 'marcial', tipo: 'distancia', dado: '1d6',  propiedades: ['ligera', 'recarga'] },
  { nombre: 'Arco largo',       categoria: 'marcial', tipo: 'distancia', dado: '1d8',  propiedades: ['pesada', 'a-dos-manos'] },
  { nombre: 'Red',              categoria: 'marcial', tipo: 'distancia', dado: '—',    propiedades: ['especial'], tipoDetalles: 'Apresar: tirada de fuerza CD 10' },
];

export const PROPIEDADES_DESCRIPCION: Record<ArmaPropiedad, string> = {
  'sutileza':    'Usa FRZ o DES para ataque/daño',
  'pesada':      'Desventaja para criaturas pequeñas',
  'ligera':      'Apta para combate con dos armas',
  'alcance':     'Alcance +1,5 m en combate',
  'a-dos-manos': 'Requiere ambas manos',
  'arrojadiza':  'Puede lanzarse (rango limitado)',
  'recarga':     'Solo 1 disparo por turno',
  'especial':    'Ver descripción del arma',
  'versatil':    'Dado mayor a dos manos',
};
