import { useState } from 'react';
import type { Position, Foot, RatingScale } from '@scoutflow/shared-types';
import type { ScoutingRatings } from '@scoutflow/shared-types';
import type { VideoLinkInput } from '@scoutflow/zod-schemas';
import { playersApi } from '../../lib/api/client';
import {
  POSITIONS, POSITION_LABELS, FOOT_OPTIONS, RATING_KEYS, RATING_LABELS,
  RECOMMENDATION_OPTIONS, parseTagList,
} from './players.constants';
import { VideoLinksSection } from './VideoLinksSection';
import { toExternalRef } from '../../lib/entity-ref';

interface Props {
  onCreated: (id: string) => void;
  onCancel: () => void;
}

export function CreatePlayerForm({ onCreated, onCancel }: Props) {
  const [profile, setProfile] = useState({
    alias: '',
    knownName: '',
    currentClub: '',
    currentCategory: '',
    positions: [] as Position[],
    dominantFoot: 'right' as Foot,
    tags: '',
  });

  const [obs, setObs] = useState({
    technicalNotes: '',
    tacticalNotes: '',
    physicalNotes: '',
    mentalNotes: '',
    freeNotes: '',
    strengths: '',
    weaknesses: '',
    overallPotential: 5 as RatingScale,
    recommendationLevel: 'monitor' as const,
    ratings: {} as Partial<ScoutingRatings>,
  });

  const [videoLinks, setVideoLinks] = useState<VideoLinkInput[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function togglePosition(pos: Position) {
    setProfile(f => ({
      ...f,
      positions: f.positions.includes(pos)
        ? f.positions.filter(p => p !== pos)
        : f.positions.length < 3 ? [...f.positions, pos] : f.positions,
    }));
  }

  function setRating(key: keyof ScoutingRatings, value: number) {
    setObs(o => ({
      ...o,
      ratings: value >= 1 && value <= 10
        ? { ...o.ratings, [key]: value as RatingScale }
        : (() => {
            const next = { ...o.ratings };
            delete next[key];
            return next;
          })(),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (profile.positions.length === 0) {
      setError('Selecciona al menos una posición');
      return;
    }
    if (!profile.currentClub || !profile.currentCategory) {
      setError('Club y categoría son obligatorios');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await playersApi.create({
        alias: profile.alias || undefined,
        knownName: profile.knownName || undefined,
        currentClub: profile.currentClub ? toExternalRef(profile.currentClub) : undefined,
        currentCategory: profile.currentCategory,
        positions: profile.positions,
        dominantFoot: profile.dominantFoot,
        tags: parseTagList(profile.tags),
        observations: {
          technicalNotes: obs.technicalNotes,
          tacticalNotes: obs.tacticalNotes,
          physicalNotes: obs.physicalNotes,
          mentalNotes: obs.mentalNotes,
          freeNotes: obs.freeNotes,
          strengths: parseTagList(obs.strengths),
          weaknesses: parseTagList(obs.weaknesses),
          ratings: obs.ratings,
          overallPotential: obs.overallPotential,
          recommendationLevel: obs.recommendationLevel,
        },
        videoLinks,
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
        <button type="button" className="sf-btn sf-btn--ghost" onClick={onCancel}>← Cancelar</button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', maxWidth: '800px' }}>

        <div className="sf-card">
          <div className="sf-card-header">
            <h3 style={{ fontSize: '0.875rem' }}>Identidad</h3>
            <span className="sf-badge sf-badge--draft">Draft</span>
          </div>
          <div className="sf-card-body">
            <div className="sf-field">
              <label className="sf-label" htmlFor="alias">Alias / Apodo</label>
              <input id="alias" className="sf-input" placeholder='Ej: "El 9 del Rayo B"'
                value={profile.alias} onChange={e => setProfile(f => ({ ...f, alias: e.target.value }))} />
            </div>
            <div className="sf-field">
              <label className="sf-label" htmlFor="knownName">Nombre que conoces</label>
              <input id="knownName" className="sf-input" placeholder='Ej: "Marcos"'
                value={profile.knownName} onChange={e => setProfile(f => ({ ...f, knownName: e.target.value }))} />
            </div>
          </div>
        </div>

        <div className="sf-card">
          <div className="sf-card-header"><h3 style={{ fontSize: '0.875rem' }}>Club y posición</h3></div>
          <div className="sf-card-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div className="sf-field">
                <label className="sf-label" htmlFor="club">Club actual *</label>
                <input id="club" className="sf-input" required placeholder="Rayo Vallecano B"
                  value={profile.currentClub} onChange={e => setProfile(f => ({ ...f, currentClub: e.target.value }))} />
              </div>
              <div className="sf-field">
                <label className="sf-label" htmlFor="category">Categoría *</label>
                <input id="category" className="sf-input" required placeholder="3ª RFEF, Cadete A..."
                  value={profile.currentCategory} onChange={e => setProfile(f => ({ ...f, currentCategory: e.target.value }))} />
              </div>
            </div>
            <div className="sf-field">
              <label className="sf-label">Posición(es) — máx. 3 *</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {POSITIONS.map(pos => (
                  <button key={pos} type="button" onClick={() => togglePosition(pos)} className="sf-btn sf-btn--sm"
                    style={{
                      background: profile.positions.includes(pos) ? 'var(--color-sideline)' : 'transparent',
                      color: profile.positions.includes(pos) ? 'var(--color-dugout)' : 'var(--color-text-muted)',
                      borderColor: profile.positions.includes(pos) ? 'var(--color-sideline)' : 'var(--color-border)',
                    }}>
                    {pos} <span style={{ fontSize: '0.6em', opacity: 0.7 }}>{POSITION_LABELS[pos]}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="sf-field">
              <label className="sf-label">Pierna dominante</label>
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                {FOOT_OPTIONS.map(({ value, label }) => (
                  <button key={value} type="button" onClick={() => setProfile(f => ({ ...f, dominantFoot: value }))}
                    className="sf-btn sf-btn--sm"
                    style={{
                      background: profile.dominantFoot === value ? 'var(--color-sideline)' : 'transparent',
                      color: profile.dominantFoot === value ? 'var(--color-dugout)' : 'var(--color-text-muted)',
                      borderColor: profile.dominantFoot === value ? 'var(--color-sideline)' : 'var(--color-border)',
                    }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="sf-field">
              <label className="sf-label" htmlFor="tags">Etiquetas (separadas por coma)</label>
              <input id="tags" className="sf-input" placeholder="velocidad, cantera, prometedor"
                value={profile.tags} onChange={e => setProfile(f => ({ ...f, tags: e.target.value }))} />
            </div>
          </div>
        </div>

        <div className="sf-card">
          <div className="sf-card-header"><h3 style={{ fontSize: '0.875rem' }}>Observaciones de scouting</h3></div>
          <div className="sf-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {([
              ['technicalNotes', 'Técnica'],
              ['tacticalNotes', 'Táctica'],
              ['physicalNotes', 'Físico'],
              ['mentalNotes', 'Mental / Actitud'],
              ['freeNotes', 'Notas libres'],
            ] as const).map(([key, label]) => (
              <div key={key} className="sf-field">
                <label className="sf-label">{label}</label>
                <textarea className="sf-textarea" style={{ minHeight: '80px' }}
                  placeholder={`Observaciones ${label.toLowerCase()}...`}
                  value={obs[key]}
                  onChange={e => setObs(o => ({ ...o, [key]: e.target.value }))} />
              </div>
            ))}
            <div className="sf-field">
              <label className="sf-label">Fortalezas (separadas por coma)</label>
              <input className="sf-input" placeholder="Velocidad, Definición, Movimiento sin balón"
                value={obs.strengths} onChange={e => setObs(o => ({ ...o, strengths: e.target.value }))} />
            </div>
            <div className="sf-field">
              <label className="sf-label">Debilidades (separadas por coma)</label>
              <input className="sf-input" placeholder="Juego de espaldas, Resistencia"
                value={obs.weaknesses} onChange={e => setObs(o => ({ ...o, weaknesses: e.target.value }))} />
            </div>
          </div>
        </div>

        <div className="sf-card">
          <div className="sf-card-header"><h3 style={{ fontSize: '0.875rem' }}>Valoración</h3></div>
          <div className="sf-card-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
              <div className="sf-field">
                <label className="sf-label">Potencial global (1-10)</label>
                <input type="number" min={1} max={10} className="sf-input"
                  value={obs.overallPotential}
                  onChange={e => setObs(o => ({ ...o, overallPotential: Number(e.target.value) as RatingScale }))} />
              </div>
              <div className="sf-field">
                <label className="sf-label">Recomendación</label>
                <select className="sf-input" value={obs.recommendationLevel}
                  onChange={e => setObs(o => ({ ...o, recommendationLevel: e.target.value as typeof obs.recommendationLevel }))}>
                  {RECOMMENDATION_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <p className="sf-text-muted sf-text-mono" style={{ fontSize: '0.6875rem', marginBottom: 'var(--space-3)' }}>
              ATRIBUTOS (opcional, 1-10)
            </p>
            <div className="sf-rating-grid">
              {RATING_KEYS.map(key => (
                <div key={key} className="sf-field" style={{ margin: 0 }}>
                  <label className="sf-label" style={{ fontSize: '0.6875rem' }}>{RATING_LABELS[key]}</label>
                  <input type="number" min={1} max={10} className="sf-input"
                    placeholder="—"
                    value={obs.ratings[key] ?? ''}
                    onChange={e => setRating(key, Number(e.target.value))} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <VideoLinksSection mode="create" links={videoLinks} onChange={setVideoLinks} />

        {error && (
          <p style={{ color: 'var(--color-sign-now)', fontSize: '0.875rem' }}>⚠ {error}</p>
        )}

        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <button type="submit" className="sf-btn sf-btn--primary" disabled={loading}>
            {loading ? 'Creando...' : 'Crear Perfil'}
          </button>
          <button type="button" className="sf-btn sf-btn--secondary" onClick={onCancel}>Cancelar</button>
        </div>
      </form>
    </div>
  );
}
