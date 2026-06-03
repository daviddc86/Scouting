import { useState } from 'react';
import type { EntityRef } from '@scoutflow/shared-types';
import { refLabel, toExternalRef } from '../../lib/entity-ref';

interface Option {
  id: string;
  label: string;
}

interface Props {
  title: string;
  value: EntityRef[];
  options?: Option[];
  onChange: (value: EntityRef[]) => void;
}

export function EntityRefEditor({ title, value, options = [], onChange }: Props) {
  const [externalName, setExternalName] = useState('');
  const [selectedId, setSelectedId] = useState('');

  function addExternal() {
    const name = externalName.trim();
    if (!name) return;
    onChange([...value, toExternalRef(name)]);
    setExternalName('');
  }

  function addFromSystem() {
    if (!selectedId) return;
    const option = options.find((o) => o.id === selectedId);
    if (!option) return;
    onChange([...value, { kind: 'id', id: option.id, label: option.label }]);
    setSelectedId('');
  }

  return (
    <div className="sf-card">
      <div className="sf-card-header">
        <h3 style={{ fontSize: '0.875rem' }}>{title}</h3>
      </div>
      <div className="sf-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {value.length === 0 ? (
          <p className="sf-text-muted" style={{ margin: 0 }}>Sin elementos vinculados</p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: '18px' }}>
            {value.map((item, index) => (
              <li key={`${item.kind}-${item.kind === 'id' ? item.id : item.name}-${index}`}>
                <span>{refLabel(item)}</span>
                <button
                  type="button"
                  className="sf-btn sf-btn--ghost sf-btn--sm"
                  style={{ marginLeft: 'var(--space-2)' }}
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                >
                  quitar
                </button>
              </li>
            ))}
          </ul>
        )}

        {options.length > 0 && (
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <select className="sf-input" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
              <option value="">Seleccionar del sistema</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
            <button type="button" className="sf-btn sf-btn--secondary sf-btn--sm" onClick={addFromSystem}>
              Añadir
            </button>
          </div>
        )}

        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <input
            className="sf-input"
            placeholder="Añadir nombre externo (si no existe en sistema)"
            value={externalName}
            onChange={(e) => setExternalName(e.target.value)}
          />
          <button type="button" className="sf-btn sf-btn--secondary sf-btn--sm" onClick={addExternal}>
            Añadir
          </button>
        </div>
      </div>
    </div>
  );
}
