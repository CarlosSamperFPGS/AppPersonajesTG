export type Trasfondo = {
  nombre: string;
  proficienciasArmadura: ('ligera' | 'media' | 'pesada' | 'escudos')[];
  proficienciasArmas: string[];
};

export const TRASFONDOS: Trasfondo[] = [
  { nombre: 'Nacido en la Corriente',   proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Espada corta', 'Ballesta ligera'] },
  { nombre: 'Rata del Anillo Exterior', proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Daga', 'Espada corta', 'Garrote'] },
  { nombre: 'Superviviente del Oleaje', proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Lanza', 'Martillo ligero', 'Hoz'] },
  { nombre: 'Erudito Precursor',        proficienciasArmadura: [],                    proficienciasArmas: ['Daga', 'Bastón', 'Dardo'] },
  { nombre: 'Oficial del Vértice',      proficienciasArmadura: ['ligera', 'media'],   proficienciasArmas: ['Espada larga', 'Ballesta pesada'] },
  { nombre: 'Corsario de Aguas Muertas',proficienciasArmadura: ['ligera', 'media'],   proficienciasArmas: ['Cimitara', 'Ballesta de mano'] },
  { nombre: 'Justiciario del Consejo',  proficienciasArmadura: ['media', 'escudos'],  proficienciasArmas: ['Tridente', 'Espada corta', 'Ballesta ligera'] },
  { nombre: 'Agente de las Sombras',    proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Estoque', 'Daga', 'Arco corto'] },
  { nombre: 'Ingeniero de Flotilla',    proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Martillo ligero', 'Ballesta de mano'] },
  { nombre: 'Experimento Árcano',       proficienciasArmadura: [],                    proficienciasArmas: ['Látigo', 'Garrote', 'Daga', 'Maza', 'Bastón', 'Gran garrote'] },
  { nombre: 'Diplomático de la Capital',proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Estoque', 'Daga'] },
  { nombre: 'Médico de a Bordo',        proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Daga', 'Dardo', 'Hoz'] },
  { nombre: 'Contrabandista de Reliquias', proficienciasArmadura: ['ligera'],         proficienciasArmas: ['Ballesta de mano', 'Espada corta'] },
  { nombre: 'Gladiador del Foso',       proficienciasArmadura: ['media'],             proficienciasArmas: ['Gran hacha', 'Martillo de guerra', 'Jabalina'] },
  { nombre: 'Vigilante Renegado',       proficienciasArmadura: ['ligera', 'media'],   proficienciasArmas: ['Arco largo', 'Ballesta pesada'] },
  { nombre: 'Exiliado Nómada',          proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Lanza', 'Arco corto'] },
  { nombre: 'Cazador de Aberraciones',  proficienciasArmadura: ['media'],             proficienciasArmas: ['Espada larga', 'Alabarda'] },
  { nombre: 'Ladrón de Cajas Fuertes',  proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Daga', 'Espada corta'] },
  { nombre: 'Saboteador de Pólvora',    proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Ballesta ligera', 'Espada corta', 'Hacha de mano'] },
  { nombre: 'Aristócrata Caído',        proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Estoque', 'Espada corta'] },
  { nombre: 'Timonel Temerario',        proficienciasArmadura: [],                    proficienciasArmas: ['Daga', 'Ballesta ligera'] },
  { nombre: 'Chatarrero de Pecios',     proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Pico de guerra', 'Martillo de guerra', 'Red'] },
  { nombre: 'Guardián del Faro',        proficienciasArmadura: ['media', 'escudos'],  proficienciasArmas: ['Espada larga', 'Lanza'] },
  { nombre: 'Sobreviviente de la Plaga',proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Hacha de batalla', 'Jabalina'] },
  { nombre: 'Acólito del Abismo',       proficienciasArmadura: ['ligera'],            proficienciasArmas: ['Hoz', 'Daga', 'Látigo'] },
];
