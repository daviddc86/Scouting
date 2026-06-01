import { useState } from 'react';
import type { Position, Foot } from '@scoutflow/shared-types';
import { playersApi } from '../../lib/api/client';

const POSITIONS: Position[] = ['GK', 'CB', 'RB', 'LB', 'CDM', 'CM', 'CAM', 'RM', 'LM', 'CF', 'SS'];
const POSITION_LABELS: Record<Position, string> = {
  GK: 'Portero', CB: 'Central', RB: 'Lat. Der', LB: 'Lat. Izq',
  CDM: 'M. Def', CM: 'Mediocen', CAM: 'Mediapunta',
  RM: 'Ext. Der', LM: 'Ext. Izq', CF: 'Delantero', SS: '2º Del.',
};

interface Props {
  onCreated: (id: string) => void;
  onCancel: () => void;
}

export function CreatePlayerForm({ onCreated, onCancel }: Props) {
  const [form, setForm] = useState({
    alias: '',
    knownName: '',
    currentClub: '',
    currentCategory: '',
    positions: [] as Position[],
    dominantFoot: 'right' as Foot,
    tags: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function togglePosition(pos: Position) {
    setForm(f => ({
      ...f,
      positions: f.positions.includes(pos)
        ? f.positions.filter(p => p !== pos)
        : f.positions.length < 3 ? [...f.positions, pos] : f.positions,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.positions.length === 0) {
      setError('Selecciona al menos una posición');
      return;
    }
    if (!form.currentClub || !form.currentCategory) {
      setError('Club y categoría son obligatorios');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await playersApi.create({
        alias: form.alias || undefined,
        knownName: form.knownName || undefined,
        currentClub: form.currentClub,
        currentCategory: form.currentCategory,
        positions: form.positions,
        dominantFoot: form.dominantFoot,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      });
      onCreated(res.data.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear el jugador');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="sf-flex-between" style={{ marginBottom: 'var(--space-6)' }}>
        <h1>Nuevo Perfil</h1>
        <button className="sf-btn sf-btn--ghost" onClick={onCancel}>← Cancelar</button>
      </div>

      <div className="sf-card" style={{ maxWidth: '640px' }}>
        <div className="sf-card-header">
          <span className="sf-text-mono" style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            ESTADO: BORRADOR — Sin restricciones legales
          </span>
          <span className="sf-badge sf-badge--draft">Draft</span>
        </div>

        <div className="sf-card-body">
          <form onSubmit={handleSubmit}>

            {/* Alias */}
            <div className="sf-field">
              <label className="sf-label" htmlFor="alias">
                Alias / Apodo del jugador
              </label>
              <input
                id="alias"
                className="sf-input"
                placeholder='Ej: "El 9 del Rayo B" — Puedes no saber el nombre real todavía'
                value={form.alias}
                onChange={e => setForm(f => ({ ...f, alias: e.target.value }))}
              />
            </div>

            {/* Known name */}
            <div className="sf-field">
              <label className="sf-label" htmlFor="knownName">Nombre que conoces</label>
              <input
                id="knownName"
                className="sf-input"
                placeholder='Ej: "Marcos" o "El chico rubio del centro del campo"'
                value={form.knownName}
                onChange={e => setForm(f => ({ ...f, knownName: e.target.value }))}
              />
            </div>

            {/* Club + Category */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div className="sf-field">
                <label className="sf-label" htmlFor="club">Club actual *</label>
                <input
                  id="club"
                  className="sf-input"
                  placeholder="Ej: Rayo Vallecano B"
                  required
                  value={form.currentClub}
                  onChange={e => setForm(f => ({ ...f, currentClub: e.target.value }))}
                />
              </div>
              <div className="sf-field">
                <label className="sf-label" htmlFor="category">Categoría *</label>
                <input
                  id="category"
                  className="sf-input"
                  placeholder="Ej: 3ª RFEF, Cadete A..."
                  required
                  value={form.currentCategory}
                  onChange={e => setForm(f => ({ ...f, currentCategory: e.target.value }))}
                />
              </div>
            </div>

            {/* Positions */}
            <div className="sf-field">
              <label className="sf-label">Posición(es) — máx. 3 *</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {POSITIONS.map(pos => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => togglePosition(pos)}
                    className="sf-btn sf-btn--sm"
                    style={{
                      background: form.positions.includes(pos) ? 'var(--color-sideline)' : 'transparent',
                      color: form.positions.includes(pos) ? 'var(--color-dugout)' : 'var(--color-text-muted)',
                      borderColor: form.positions.includes(pos) ? 'var(--color-sideline)' : 'var(--color-border)',
                    }}
                  >
                    {pos} <span style={{ fontSize: '0.6em', opacity: 0.7 }}>{POSITION_LABELS[pos]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Dominant foot */}
            <div className="sf-field">
              <label className="sf-label">Pierna dominante</label>
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                {(['right', 'left', 'both'] as Foot[]).map(foot => (
                  <button
                    key={foot}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, dominantFoot: foot }))}
                    className="sf-btn sf-btn--sm"
                    style={{
                      background: form.dominantFoot === foot ? 'var(--color-sideline)' : 'transparent',
                      color: form.dominantFoot === foot ? 'var(--color-dugout)' : 'var(--color-text-muted)',
                      borderColor: form.dominantFoot === foot ? 'var(--color-sideline)' : 'var(--color-border)',
                    }}
                  >
                    {foot === 'right' ? 'Derecha' : foot === 'left' ? 'Izquierda' : 'Ambas'}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className="sf-field">
              <label className="sf-label" htmlFor="tags">Etiquetas (separadas por coma)</label>
              <input
                id="tags"
                className="sf-input"
                placeholder="Ej: velocidad, cantera, prometedor"
                value={form.tags}
                onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
              />
            </div>

            {error && (
              <p style={{ color: 'var(--color-sign-now)', marginBottom: 'var(--space-4)', fontSize: '0.875rem' }}>
                ⚠ {error}
              </p>
            )}

            <div style={{ display: 'flex', gap: 'var(--space-3)', paddingTop: 'var(--space-2)' }}>
              <button type="submit" className="sf-btn sf-btn--primary" disabled={loading}>
                {loading ? 'Creando...' : 'Crear Perfil'}
              </button>
              <button type="button" className="sf-btn sf-btn--secondary" onClick={onCancel}>
                Cancelar
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
