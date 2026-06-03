import type { EntityRef } from '@scoutflow/shared-types';

export function normalizeEntityRef(value: string | EntityRef): EntityRef {
  if (typeof value === 'string') {
    return { kind: 'external', name: value };
  }
  return value;
}

export function normalizeEntityRefs(values: Array<string | EntityRef> | undefined): EntityRef[] {
  return (values ?? []).map(normalizeEntityRef);
}
