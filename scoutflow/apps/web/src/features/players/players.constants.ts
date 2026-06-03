import type { Position, Foot } from '@scoutflow/shared-types';
import type { ScoutingRatings } from '@scoutflow/shared-types';

export const POSITIONS: Position[] = [
  'GK', 'CB', 'RB', 'LB', 'CDM', 'CM', 'CAM', 'RM', 'LM', 'CF', 'SS',
];

export const POSITION_LABELS: Record<Position, string> = {
  GK: 'Portero', CB: 'Central', RB: 'Lat. Der', LB: 'Lat. Izq',
  CDM: 'M. Def', CM: 'Mediocen', CAM: 'Mediapunta',
  RM: 'Ext. Der', LM: 'Ext. Izq', CF: 'Delantero', SS: '2º Del.',
};

export const FOOT_OPTIONS: { value: Foot; label: string }[] = [
  { value: 'right', label: 'Derecha' },
  { value: 'left', label: 'Izquierda' },
  { value: 'both', label: 'Ambas' },
];

export const RATING_KEYS = Object.keys({
  ballControl: 0, passing: 0, shooting: 0, dribbling: 0, defending: 0, heading: 0,
  pace: 0, stamina: 0, strength: 0, positioning: 0, vision: 0, workRate: 0,
  leadership: 0, attitude: 0,
}) as (keyof ScoutingRatings)[];

export const RATING_LABELS: Record<keyof ScoutingRatings, string> = {
  ballControl: 'Control', passing: 'Pase', shooting: 'Disparo',
  dribbling: 'Regate', defending: 'Defensa', heading: 'Cabeza',
  pace: 'Velocidad', stamina: 'Resistencia', strength: 'Físico',
  positioning: 'Posición', vision: 'Visión', workRate: 'Trabajo',
  leadership: 'Liderazgo', attitude: 'Actitud',
};

export const RECOMMENDATION_OPTIONS = [
  { value: 'discard', label: 'Descartar' },
  { value: 'monitor', label: 'Monitorizar' },
  { value: 'interested', label: 'Interesado' },
  { value: 'priority', label: 'Prioridad' },
  { value: 'sign_now', label: 'Fichar ya' },
] as const;

export const REC_COLORS: Record<string, string> = {
  discard: 'var(--color-discard)', monitor: 'var(--color-monitor)',
  interested: 'var(--color-interested)', priority: 'var(--color-priority)',
  sign_now: 'var(--color-sign-now)',
};

export function parseTagList(raw: string): string[] {
  return raw.split(',').map(t => t.trim()).filter(Boolean);
}

export function formatTagList(tags: string[]): string {
  return tags.join(', ');
}
