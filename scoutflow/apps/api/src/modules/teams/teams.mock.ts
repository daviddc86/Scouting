import { v4 as uuidv4 } from 'uuid';
import type { EntityRef, TeamProfile } from '@scoutflow/shared-types';

const store = new Map<string, TeamProfile>();

function refName(name: string): EntityRef {
  return { kind: 'external', name };
}

const seed: TeamProfile[] = [
  {
    id: 'b1b2c3d4-1001-0001-0001-000000000001',
    tenantId: 'tenant-demo',
    createdBy: 'scout-demo',
    createdAt: '2024-09-01T10:00:00.000Z',
    updatedAt: '2024-10-15T18:30:00.000Z',
    name: 'Rayo Vallecano B',
    city: 'Madrid',
    field: 'Ciudad Deportiva Fundación Rayo',
    category: '3ª RFEF Grupo 5',
    coach: 'J. Sanz',
    usualFormation: '4-2-3-1',
    mentality: 'pressing',
    styleOfPlay: 'Ataque directo con presión tras pérdida.',
    notes: 'Equipo muy intenso en transiciones.',
    squadDepth: 'balanced',
    averageAge: 21,
    standoutPlayers: [refName('Marcos (CF)')],
    otherPlayers: [refName('Extremo zurdo #11')],
    relatedMatches: [],
    tags: ['intenso', 'vertical'],
  },
  {
    id: 'b1b2c3d4-1002-0001-0001-000000000002',
    tenantId: 'tenant-demo',
    createdBy: 'scout-demo',
    createdAt: '2024-09-01T10:00:00.000Z',
    updatedAt: '2024-10-15T18:30:00.000Z',
    name: 'AD Alcorcón Juvenil A',
    city: 'Alcorcón',
    field: 'Santo Domingo Anexo',
    category: 'División de Honor Juvenil',
    coach: 'A. Fuentes',
    usualFormation: '4-3-3',
    mentality: 'balanced',
    styleOfPlay: 'Posesión con amplitud por fuera.',
    notes: 'Buen trabajo en bloque medio.',
    squadDepth: 'deep',
    averageAge: 18,
    standoutPlayers: [refName('Pivote ambidiestro')],
    otherPlayers: [],
    relatedMatches: [],
    tags: ['juvenil', 'posesion'],
  },
];

seed.forEach((team) => store.set(team.id, team));

export function getAllTeams(tenantId: string): TeamProfile[] {
  return Array.from(store.values()).filter((team) => team.tenantId === tenantId);
}

export function getTeamById(id: string, tenantId: string): TeamProfile | undefined {
  const team = store.get(id);
  return team?.tenantId === tenantId ? team : undefined;
}

export function createTeam(data: Omit<TeamProfile, 'id' | 'createdAt' | 'updatedAt'>): TeamProfile {
  const team: TeamProfile = {
    ...data,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.set(team.id, team);
  return team;
}

export function updateTeam(id: string, tenantId: string, data: Partial<TeamProfile>): TeamProfile | undefined {
  const existing = getTeamById(id, tenantId);
  if (!existing) return undefined;
  const updated: TeamProfile = { ...existing, ...data, updatedAt: new Date().toISOString() };
  store.set(id, updated);
  return updated;
}

export function deleteTeam(id: string, tenantId: string): boolean {
  const existing = getTeamById(id, tenantId);
  if (!existing) return false;
  store.delete(id);
  return true;
}
