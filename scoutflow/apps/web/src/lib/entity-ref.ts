import type { EntityRef } from '@scoutflow/shared-types';

export function refLabel(ref: EntityRef | undefined): string {
  if (!ref) return '—';
  return ref.kind === 'id' ? (ref.label ?? ref.id) : ref.name;
}

export function refLabelList(refs: EntityRef[]): string {
  if (refs.length === 0) return '—';
  return refs.map(refLabel).join(', ');
}

export function toExternalRef(name: string): EntityRef {
  return { kind: 'external', name };
}
