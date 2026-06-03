import { useEffect, useState } from 'react';

interface Props {
  title: string;
  value: string;
  placeholder?: string;
  onSave: (value: string) => Promise<void>;
  emptyLabel?: string;
}

export function EditableFieldCard({ title, value, placeholder, onSave, emptyLabel = 'Sin contenido' }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await onSave(draft);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="sf-card">
      <div className="sf-card-header">
        <h3 style={{ fontSize: '0.875rem', margin: 0 }}>{title}</h3>
        {!editing ? (
          <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm" onClick={() => setEditing(true)}>
            Editar
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <button type="button" className="sf-btn sf-btn--primary sf-btn--sm" disabled={saving} onClick={handleSave}>
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm" disabled={saving}
              onClick={() => { setEditing(false); setDraft(value); setError(null); }}>
              Cancelar
            </button>
          </div>
        )}
      </div>
      <div className="sf-card-body">
        {editing ? (
          <>
            <textarea className="sf-textarea" style={{ minHeight: '120px' }}
              placeholder={placeholder} value={draft} onChange={e => setDraft(e.target.value)} />
            {error && <p style={{ color: 'var(--color-sign-now)', fontSize: '0.8125rem', marginTop: 'var(--space-2)' }}>⚠ {error}</p>}
          </>
        ) : (
          <p style={{ margin: 0, whiteSpace: 'pre-wrap', color: value ? 'var(--color-text-secondary)' : 'var(--color-text-muted)' }}>
            {value || emptyLabel}
          </p>
        )}
      </div>
    </div>
  );
}
