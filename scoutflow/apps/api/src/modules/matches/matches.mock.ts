import { v4 as uuidv4 } from 'uuid';
import type { EntityRef, MatchProfile } from '@scoutflow/shared-types';

const store = new Map<string, MatchProfile>();

function refName(name: string): EntityRef {
  return { kind: 'external', name };
}

const seed: MatchProfile[] = [
  {
    id: 'c1b2c3d4-2001-0001-0001-000000000001',
    tenantId: 'tenant-demo',
    createdBy: 'scout-demo',
    createdAt: '2024-10-12T16:00:00.000Z',
    updatedAt: '2024-10-12T18:00:00.000Z',
    date: '2024-10-12T16:00:00.000Z',
    competition: '3ª RFEF Grupo 5',
    venueType: 'home',
    location: 'Ciudad Deportiva Fundación Rayo',
    score: '2-1',
    notes: 'Buen partido en transición ofensiva.',
    observations: 'Presión alta efectiva en el tramo final.',
    teams: [refName('Rayo Vallecano B'), refName('Getafe CF C')],
    standoutPlayers: [refName('Marcos (CF)')],
    players: [
      {
        player: refName('Marcos'),
        team: refName('Rayo Vallecano B'),
        minutesPlayed: 90,
        rating: 8,
        notes: 'Dos goles y mucha movilidad.',
      },
    ],
    tags: ['liga', 'seguimiento'],
  },
];

seed.forEach((match) => store.set(match.id, match));

export function getAllMatches(tenantId: string): MatchProfile[] {
  return Array.from(store.values()).filter((match) => match.tenantId === tenantId);
}

export function getMatchById(id: string, tenantId: string): MatchProfile | undefined {
  const match = store.get(id);
  return match?.tenantId === tenantId ? match : undefined;
}

export function createMatch(data: Omit<MatchProfile, 'id' | 'createdAt' | 'updatedAt'>): MatchProfile {
  const match: MatchProfile = {
    ...data,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.set(match.id, match);
  return match;
}

export function updateMatch(id: string, tenantId: string, data: Partial<MatchProfile>): MatchProfile | undefined {
  const existing = getMatchById(id, tenantId);
  if (!existing) return undefined;
  const updated: MatchProfile = { ...existing, ...data, updatedAt: new Date().toISOString() };
  store.set(id, updated);
  return updated;
}

export function deleteMatch(id: string, tenantId: string): boolean {
  const existing = getMatchById(id, tenantId);
  if (!existing) return false;
  store.delete(id);
  return true;
}
