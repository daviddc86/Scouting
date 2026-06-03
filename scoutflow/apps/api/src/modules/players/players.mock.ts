import { v4 as uuidv4 } from 'uuid';
import type { EntityRef, PlayerProfile } from '@scoutflow/shared-types';

// In-memory store — replace with MongoDB in production
const store = new Map<string, PlayerProfile>();

function refName(name: string): EntityRef {
  return { kind: 'external', name };
}

// Seed with two example players
const seed: PlayerProfile[] = [
  {
    id: 'a1b2c3d4-0001-0001-0001-000000000001',
    tenantId: 'tenant-demo',
    createdBy: 'scout-demo',
    createdAt: '2024-09-01T10:00:00.000Z',
    updatedAt: '2024-10-15T18:30:00.000Z',
    status: 'basic_report',
    alias: 'El 9 del Rayo B',
    knownName: 'Marcos',
    currentClub: refName('Rayo Vallecano B'),
    previousTeams: [],
    currentCategory: '3ª RFEF Grupo 5',
    positions: ['CF'],
    dominantFoot: 'right',
    tags: ['prometedor', 'velocidad', 'cantera'],
    observations: {
      technicalNotes: 'Excelente primer toque. Control orientado natural. Buen remate de cabeza para su edad.',
      tacticalNotes: 'Entiende los movimientos a la espalda de la defensa. Necesita mejorar el juego de espaldas.',
      physicalNotes: 'Muy veloz en los 10-15 metros. Explosivo. Resistencia mejorable en el segundo tiempo.',
      mentalNotes: 'Actitud competitiva. Se frustra cuando pierde el balón. Liderazgo natural entre sus compañeros.',
      freeNotes: 'Partido contra Getafe C el 12/10. Marcó dos goles. El segundo de gran factura individual. Muy a seguir.',
      strengths: ['Velocidad', 'Definición', 'Movimiento sin balón'],
      weaknesses: ['Juego de espaldas', 'Resistencia 2ª parte'],
      ratings: {
        ballControl: 7,
        passing: 6,
        shooting: 8,
        dribbling: 7,
        pace: 9,
        stamina: 6,
        positioning: 7,
        vision: 6,
        attitude: 8,
      },
      matchesObserved: [
        {
          id: uuidv4(),
          date: '2024-10-12T16:00:00.000Z',
          opponent: 'Getafe CF C',
          competition: '3ª RFEF Grupo 5',
          venue: 'home',
          minutesPlayed: 90,
          rating: 8,
          notes: 'Dos goles, uno de penalti y uno en jugada individual brillante. Muy activo.',
          videoLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          scoutId: 'scout-demo',
        },
      ],
      overallPotential: 7,
      recommendationLevel: 'interested',
    },
    relatedMatches: [],
    videoLinks: [
      {
        id: uuidv4(),
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        title: 'Resumen vs Getafe C - 12/10/2024',
        addedAt: '2024-10-13T09:00:00.000Z',
      },
    ],
    reports: [],
  },
  {
    id: 'a1b2c3d4-0002-0002-0002-000000000002',
    tenantId: 'tenant-demo',
    createdBy: 'scout-demo',
    createdAt: '2024-08-20T09:00:00.000Z',
    updatedAt: '2024-11-01T12:00:00.000Z',
    status: 'draft',
    alias: 'Pivote AD Alcorcón juvenil',
    currentClub: refName('AD Alcorcón Juvenil A'),
    previousTeams: [refName('CD Leganés Juvenil B')],
    currentCategory: 'División de Honor Juvenil',
    positions: ['CDM', 'CM'],
    dominantFoot: 'both',
    tags: ['doble_pierna', 'juvenil', 'pivote'],
    observations: {
      technicalNotes: 'Dominio excepcional con ambas piernas. Pase largo preciso.',
      tacticalNotes: 'Colocación perfecta para recuperar. Siempre disponible para sus compañeros.',
      physicalNotes: 'Buena planta física. Fuerte en el duelo.',
      mentalNotes: 'Muy tranquilo bajo presión. Silencioso pero efectivo.',
      freeNotes: 'Lo seguiré tres partidos más antes de elevar a interesado.',
      strengths: ['Ambidextro', 'Recuperación', 'Distribución'],
      weaknesses: ['Llegada al área', 'Cabezazo'],
      ratings: {
        passing: 8,
        defending: 8,
        vision: 7,
        workRate: 9,
        leadership: 6,
      },
      matchesObserved: [],
      overallPotential: 7,
      recommendationLevel: 'monitor',
    },
    relatedMatches: [],
    videoLinks: [],
    reports: [],
  },
];

seed.forEach(p => store.set(p.id, p));

// ---- CRUD ----

export function getAllPlayers(tenantId: string): PlayerProfile[] {
  return Array.from(store.values()).filter(p => p.tenantId === tenantId);
}

export function getPlayerById(id: string, tenantId: string): PlayerProfile | undefined {
  const player = store.get(id);
  return player?.tenantId === tenantId ? player : undefined;
}

export function createPlayer(data: Omit<PlayerProfile, 'id' | 'createdAt' | 'updatedAt'>): PlayerProfile {
  const player: PlayerProfile = {
    ...data,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.set(player.id, player);
  return player;
}

export function updatePlayer(id: string, tenantId: string, data: Partial<PlayerProfile>): PlayerProfile | undefined {
  const existing = getPlayerById(id, tenantId);
  if (!existing) return undefined;
  const updated: PlayerProfile = { ...existing, ...data, updatedAt: new Date().toISOString() };
  store.set(id, updated);
  return updated;
}

export function deletePlayer(id: string, tenantId: string): boolean {
  const existing = getPlayerById(id, tenantId);
  if (!existing) return false;
  store.delete(id);
  return true;
}
