import { useState, useEffect } from 'react';
import type { PlayerProfile, ReportGenerationResult, Position, Foot, RatingScale } from '@scoutflow/shared-types';
import type { ScoutingRatings } from '@scoutflow/shared-types';
import type { UpdateObservationsInput } from '@scoutflow/zod-schemas';
import { playersApi, generateReport } from '../../lib/api/client';
import {
  POSITIONS, POSITION_LABELS, FOOT_OPTIONS, RATING_KEYS, RATING_LABELS,
  RECOMMENDATION_OPTIONS, REC_COLORS, parseTagList, formatTagList,
} from './players.constants';
import { EditableFieldCard } from './EditableFieldCard';
import { VideoLinksSection } from './VideoLinksSection';
import { refLabel, toExternalRef } from '../../lib/entity-ref';
import { pushRecentView } from '../../lib/recent-views';

interface Props {
  playerId: string;
  onBack: () => void;
}

type ActiveTab = 'profile' | 'observations' | 'videos' | 'matches' | 'report';

export function PlayerDetail({ playerId, onBack }: Props) {
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('observations');
  const [report, setReport] = useState<ReportGenerationResult | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingValuation, setEditingValuation] = useState(false);
  const [profileDraft, setProfileDraft] = useState({
    alias: '', knownName: '', currentClub: '', currentCategory: '',
    positions: [] as Position[], dominantFoot: 'right' as Foot, tags: '',
  });
  const [valuationDraft, setValuationDraft] = useState({
    overallPotential: 5 as RatingScale,
    recommendationLevel: 'monitor' as PlayerProfile['observations']['recommendationLevel'],
    strengths: '', weaknesses: '',
    ratings: {} as Partial<ScoutingRatings>,
  });
  const [savingSection, setSavingSection] = useState(false);

  useEffect(() => {
    playersApi.get(playerId)
      .then(res => {
        setPlayer(res.data);
        syncDrafts(res.data);
        pushRecentView({
          id: res.data.id,
          type: 'player',
          label: res.data.alias ?? res.data.knownName ?? 'Jugador',
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [playerId]);

  function syncDrafts(p: PlayerProfile) {
    setProfileDraft({
      alias: p.alias ?? '',
      knownName: p.knownName ?? '',
      currentClub: refLabel(p.currentClub),
      currentCategory: p.currentCategory,
      positions: [...p.positions],
      dominantFoot: p.dominantFoot,
      tags: formatTagList(p.tags),
    });
    setValuationDraft({
      overallPotential: p.observations.overallPotential,
      recommendationLevel: p.observations.recommendationLevel,
      strengths: formatTagList(p.observations.strengths),
      weaknesses: formatTagList(p.observations.weaknesses),
      ratings: { ...p.observations.ratings },
    });
  }

  async function saveObservations(data: UpdateObservationsInput) {
    const res = await playersApi.updateObservations(playerId, data);
    setPlayer(res.data);
    syncDrafts(res.data);
  }

  async function saveProfile() {
    if (profileDraft.positions.length === 0) throw new Error('Selecciona al menos una posición');
    setSavingSection(true);
    try {
      const res = await playersApi.update(playerId, {
        alias: profileDraft.alias || undefined,
        knownName: profileDraft.knownName || undefined,
        currentClub: profileDraft.currentClub ? toExternalRef(profileDraft.currentClub) : undefined,
        currentCategory: profileDraft.currentCategory,
        positions: profileDraft.positions,
        dominantFoot: profileDraft.dominantFoot,
        tags: parseTagList(profileDraft.tags),
      });
      setPlayer(res.data);
      syncDrafts(res.data);
      setEditingProfile(false);
    } finally {
      setSavingSection(false);
    }
  }

  async function saveValuation() {
    setSavingSection(true);
    try {
      const res = await playersApi.updateObservations(playerId, {
        overallPotential: valuationDraft.overallPotential,
        recommendationLevel: valuationDraft.recommendationLevel,
        strengths: parseTagList(valuationDraft.strengths),
        weaknesses: parseTagList(valuationDraft.weaknesses),
        ratings: valuationDraft.ratings,
      });
      setPlayer(res.data);
      syncDrafts(res.data);
      setEditingValuation(false);
    } finally {
      setSavingSection(false);
    }
  }

  function togglePosition(pos: Position) {
    setProfileDraft(f => ({
      ...f,
      positions: f.positions.includes(pos)
        ? f.positions.filter(p => p !== pos)
        : f.positions.length < 3 ? [...f.positions, pos] : f.positions,
    }));
  }

  function setRating(key: keyof ScoutingRatings, value: number) {
    setValuationDraft(v => ({
      ...v,
      ratings: value >= 1 && value <= 10
        ? { ...v.ratings, [key]: value as RatingScale }
        : (() => {
            const next = { ...v.ratings };
            delete next[key];
            return next;
          })(),
    }));
  }

  async function handleGenerateReport() {
    if (!player) return;
    setReportLoading(true);
    setReport(null);
    setActiveTab('report');

    await generateReport(
      { profileId: player.id, type: 'basic_scouting', language: 'es', format: 'json' },
      (result) => setReport(result),
      (err) => { console.error(err); setReportLoading(false); },
      () => setReportLoading(false),
    );
  }

  if (loading || !player) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
        <div className="sf-spinner" />
      </div>
    );
  }

  const { observations: obs } = player;
  const ratings = Object.entries(obs.ratings ?? {}) as [string, number][];

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm" onClick={onBack}
          style={{ marginBottom: 'var(--space-3)' }}>
          ← Volver
        </button>

        <div className="sf-flex-between">
          <div>
            <h1 style={{ marginBottom: '4px' }}>
              {player.alias ?? player.knownName ?? player.personalData?.fullName ?? 'Jugador sin nombre'}
            </h1>
            <div className="sf-flex-center sf-gap-3" style={{ flexWrap: 'wrap' }}>
              <span className="sf-text-muted sf-text-mono" style={{ fontSize: '0.75rem' }}>
                {refLabel(player.currentClub)} · {player.currentCategory}
              </span>
              {player.positions.map(p => (
                <span key={p} className="sf-position">{p}</span>
              ))}
              <span className={`sf-badge sf-badge--${player.status}`}>
                {player.status.replace('_', ' ')}
              </span>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div className="sf-attr-box"
              data-value={obs.overallPotential >= 8 ? 'high' : obs.overallPotential >= 6 ? 'good' : obs.overallPotential >= 4 ? 'medium' : 'low'}
              style={{ width: '48px', height: '48px', fontSize: '1.25rem', display: 'inline-flex' }}>
              {obs.overallPotential}
            </div>
            <div className="sf-text-mono" style={{ fontSize: '0.6rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              POTENCIAL
            </div>
          </div>
        </div>
      </div>

      <div style={{
        padding: 'var(--space-2) var(--space-4)',
        marginBottom: 'var(--space-5)',
        background: 'var(--color-bg-inset)',
        border: `1px solid ${REC_COLORS[obs.recommendationLevel]}`,
        borderRadius: 'var(--radius-sm)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 'var(--space-2)',
      }}>
        <span className="sf-text-mono" style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
          RECOMENDACIÓN
        </span>
        <span className="sf-text-display" style={{ color: REC_COLORS[obs.recommendationLevel], fontSize: '0.875rem' }}>
          {obs.recommendationLevel.replace('_', ' ').toUpperCase()}
        </span>
        <button type="button" className="sf-btn sf-btn--primary sf-btn--sm" onClick={handleGenerateReport}>
          📄 Generar Informe
        </button>
      </div>

      {!editingValuation && ratings.length > 0 && (
        <div className="sf-card" style={{ marginBottom: 'var(--space-5)' }}>
          <div className="sf-card-header">
            <h3 style={{ fontSize: '0.875rem' }}>Valoraciones</h3>
            <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm"
              onClick={() => { syncDrafts(player); setEditingValuation(true); setActiveTab('observations'); }}>
              Editar
            </button>
          </div>
          <div className="sf-card-body">
            <div className="sf-rating-grid">
              {ratings.map(([key, val]) => (
                <div key={key} className="sf-rating-item">
                  <div className="sf-rating-label">{RATING_LABELS[key as keyof ScoutingRatings] ?? key}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <div className="sf-rating-bar-track" style={{ flex: 1 }}>
                      <div className="sf-rating-bar-fill"
                        data-high={val >= 8 ? 'true' : undefined}
                        data-mid={val >= 6 && val < 8 ? 'true' : undefined}
                        style={{ width: `${val * 10}%` }} />
                    </div>
                    <span className="sf-rating-value">{val}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="sf-tabs">
        {([
          ['profile', 'Perfil'],
          ['observations', 'Observaciones'],
          ['videos', `Vídeos (${player.videoLinks.length})`],
          ['matches', `Partidos (${obs.matchesObserved.length})`],
          ['report', 'Informe'],
        ] as [ActiveTab, string][]).map(([tab, label]) => (
          <div key={tab} className={`sf-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}>
            {label}
          </div>
        ))}
      </div>

      {activeTab === 'profile' && (
        <div className="sf-card">
          <div className="sf-card-header">
            <h3 style={{ fontSize: '0.875rem' }}>Datos del perfil</h3>
            {!editingProfile ? (
              <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm"
                onClick={() => { syncDrafts(player); setEditingProfile(true); }}>
                Editar
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <button type="button" className="sf-btn sf-btn--primary sf-btn--sm" disabled={savingSection}
                  onClick={() => saveProfile().catch(e => alert(e.message))}>
                  {savingSection ? 'Guardando...' : 'Guardar'}
                </button>
                <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm"
                  onClick={() => { setEditingProfile(false); syncDrafts(player); }}>
                  Cancelar
                </button>
              </div>
            )}
          </div>
          <div className="sf-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {editingProfile ? (
              <>
                <div className="sf-field">
                  <label className="sf-label">Alias</label>
                  <input className="sf-input" value={profileDraft.alias}
                    onChange={e => setProfileDraft(f => ({ ...f, alias: e.target.value }))} />
                </div>
                <div className="sf-field">
                  <label className="sf-label">Nombre conocido</label>
                  <input className="sf-input" value={profileDraft.knownName}
                    onChange={e => setProfileDraft(f => ({ ...f, knownName: e.target.value }))} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                  <div className="sf-field">
                    <label className="sf-label">Club</label>
                    <input className="sf-input" required value={profileDraft.currentClub}
                      onChange={e => setProfileDraft(f => ({ ...f, currentClub: e.target.value }))} />
                  </div>
                  <div className="sf-field">
                    <label className="sf-label">Categoría</label>
                    <input className="sf-input" required value={profileDraft.currentCategory}
                      onChange={e => setProfileDraft(f => ({ ...f, currentCategory: e.target.value }))} />
                  </div>
                </div>
                <div className="sf-field">
                  <label className="sf-label">Posiciones</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    {POSITIONS.map(pos => (
                      <button key={pos} type="button" onClick={() => togglePosition(pos)} className="sf-btn sf-btn--sm"
                        style={{
                          background: profileDraft.positions.includes(pos) ? 'var(--color-sideline)' : 'transparent',
                          color: profileDraft.positions.includes(pos) ? 'var(--color-dugout)' : 'var(--color-text-muted)',
                          borderColor: profileDraft.positions.includes(pos) ? 'var(--color-sideline)' : 'var(--color-border)',
                        }}>
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sf-field">
                  <label className="sf-label">Pierna dominante</label>
                  <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    {FOOT_OPTIONS.map(({ value, label }) => (
                      <button key={value} type="button" onClick={() => setProfileDraft(f => ({ ...f, dominantFoot: value }))}
                        className="sf-btn sf-btn--sm"
                        style={{
                          background: profileDraft.dominantFoot === value ? 'var(--color-sideline)' : 'transparent',
                          color: profileDraft.dominantFoot === value ? 'var(--color-dugout)' : 'var(--color-text-muted)',
                          borderColor: profileDraft.dominantFoot === value ? 'var(--color-sideline)' : 'var(--color-border)',
                        }}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sf-field">
                  <label className="sf-label">Etiquetas</label>
                  <input className="sf-input" value={profileDraft.tags}
                    onChange={e => setProfileDraft(f => ({ ...f, tags: e.target.value }))} />
                </div>
              </>
            ) : (
              <dl style={{ margin: 0, display: 'grid', gap: 'var(--space-2)', fontSize: '0.9375rem' }}>
                <div><dt className="sf-text-muted" style={{ display: 'inline' }}>Alias: </dt><dd style={{ display: 'inline', margin: 0 }}>{player.alias || '—'}</dd></div>
                <div><dt className="sf-text-muted" style={{ display: 'inline' }}>Nombre: </dt><dd style={{ display: 'inline', margin: 0 }}>{player.knownName || '—'}</dd></div>
                <div><dt className="sf-text-muted" style={{ display: 'inline' }}>Club: </dt><dd style={{ display: 'inline', margin: 0 }}>{refLabel(player.currentClub)}</dd></div>
                <div><dt className="sf-text-muted" style={{ display: 'inline' }}>Categoría: </dt><dd style={{ display: 'inline', margin: 0 }}>{player.currentCategory}</dd></div>
                <div><dt className="sf-text-muted" style={{ display: 'inline' }}>Etiquetas: </dt><dd style={{ display: 'inline', margin: 0 }}>{player.tags.length ? player.tags.join(', ') : '—'}</dd></div>
              </dl>
            )}
          </div>
        </div>
      )}

      {activeTab === 'observations' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="sf-card">
            <div className="sf-card-header">
              <h3 style={{ fontSize: '0.875rem' }}>Valoración y atributos</h3>
              {!editingValuation ? (
                <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm"
                  onClick={() => { syncDrafts(player); setEditingValuation(true); }}>
                  Editar
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  <button type="button" className="sf-btn sf-btn--primary sf-btn--sm" disabled={savingSection}
                    onClick={() => saveValuation().catch(e => alert(e.message))}>
                    {savingSection ? 'Guardando...' : 'Guardar'}
                  </button>
                  <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm"
                    onClick={() => { setEditingValuation(false); syncDrafts(player); }}>
                    Cancelar
                  </button>
                </div>
              )}
            </div>
            <div className="sf-card-body">
              {editingValuation ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                    <div className="sf-field">
                      <label className="sf-label">Potencial (1-10)</label>
                      <input type="number" min={1} max={10} className="sf-input"
                        value={valuationDraft.overallPotential}
                        onChange={e => setValuationDraft(v => ({ ...v, overallPotential: Number(e.target.value) as RatingScale }))} />
                    </div>
                    <div className="sf-field">
                      <label className="sf-label">Recomendación</label>
                      <select className="sf-input" value={valuationDraft.recommendationLevel}
                        onChange={e => setValuationDraft(v => ({ ...v, recommendationLevel: e.target.value as typeof v.recommendationLevel }))}>
                        {RECOMMENDATION_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="sf-field">
                    <label className="sf-label">Fortalezas</label>
                    <input className="sf-input" value={valuationDraft.strengths}
                      onChange={e => setValuationDraft(v => ({ ...v, strengths: e.target.value }))} />
                  </div>
                  <div className="sf-field">
                    <label className="sf-label">Debilidades</label>
                    <input className="sf-input" value={valuationDraft.weaknesses}
                      onChange={e => setValuationDraft(v => ({ ...v, weaknesses: e.target.value }))} />
                  </div>
                  <div className="sf-rating-grid">
                    {RATING_KEYS.map(key => (
                      <div key={key} className="sf-field" style={{ margin: 0 }}>
                        <label className="sf-label" style={{ fontSize: '0.6875rem' }}>{RATING_LABELS[key]}</label>
                        <input type="number" min={1} max={10} className="sf-input" placeholder="—"
                          value={valuationDraft.ratings[key] ?? ''}
                          onChange={e => setRating(key, Number(e.target.value))} />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: '0.9375rem' }}>
                  <p style={{ margin: 0 }}>Potencial: <strong>{obs.overallPotential}/10</strong></p>
                  {obs.strengths.length > 0 && <p style={{ margin: 0 }}>Fortalezas: {obs.strengths.join(', ')}</p>}
                  {obs.weaknesses.length > 0 && <p style={{ margin: 0 }}>Debilidades: {obs.weaknesses.join(', ')}</p>}
                </div>
              )}
            </div>
          </div>

          {([
            ['technicalNotes', 'Técnica'],
            ['tacticalNotes', 'Táctica'],
            ['physicalNotes', 'Físico'],
            ['mentalNotes', 'Mental/Actitud'],
            ['freeNotes', 'Notas libres'],
          ] as const).map(([key, label]) => (
            <EditableFieldCard
              key={key}
              title={label}
              value={(obs[key] as string) ?? ''}
              placeholder={`Observaciones ${label.toLowerCase()}...`}
              onSave={async (value) => {
                await saveObservations({ [key]: value });
              }}
            />
          ))}
        </div>
      )}

      {activeTab === 'videos' && (
        <VideoLinksSection
          mode="detail"
          playerId={player.id}
          links={player.videoLinks}
          onUpdated={p => { setPlayer(p); syncDrafts(p); }}
        />
      )}

      {activeTab === 'matches' && (
        <div className="sf-card">
          {obs.matchesObserved.length === 0 ? (
            <div className="sf-empty" style={{ padding: 'var(--space-10)' }}>
              <div className="sf-empty-icon">🏟</div>
              <h3>Sin partidos registrados</h3>
              <p>Añade el primer partido observado.</p>
            </div>
          ) : (
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Rival</th>
                  <th>Competición</th>
                  <th>Min</th>
                  <th>Val.</th>
                </tr>
              </thead>
              <tbody>
                {obs.matchesObserved.map(m => (
                  <tr key={m.id}>
                    <td className="sf-text-mono" style={{ fontSize: '0.8125rem' }}>
                      {new Date(m.date).toLocaleDateString('es-ES')}
                    </td>
                    <td style={{ color: 'var(--color-chalk)' }}>{m.opponent}</td>
                    <td>{m.competition}</td>
                    <td className="sf-text-mono">{m.minutesPlayed}'</td>
                    <td>
                      <span className="sf-attr-box"
                        data-value={m.rating >= 8 ? 'high' : m.rating >= 6 ? 'good' : 'medium'}>
                        {m.rating}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'report' && (
        <div className="sf-card">
          {reportLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-6)' }}>
              <div className="sf-spinner" />
              <span className="sf-text-muted sf-text-mono" style={{ fontSize: '0.75rem' }}>
                GENERANDO INFORME CON IA...
              </span>
            </div>
          )}
          {!reportLoading && !report && (
            <div className="sf-empty" style={{ padding: 'var(--space-10)' }}>
              <div className="sf-empty-icon">📋</div>
              <h3>Sin informe generado</h3>
              <p>Haz clic en &quot;Generar Informe&quot; para crear un informe de scouting con IA.</p>
            </div>
          )}
          {report && (
            <div className="sf-card-body">
              <h2 style={{ marginBottom: 'var(--space-2)' }}>{report.title}</h2>
              <div className="sf-divider--accent sf-divider" />
              <pre style={{
                fontFamily: 'var(--font-body)',
                whiteSpace: 'pre-wrap',
                fontSize: '0.9375rem',
                lineHeight: 1.7,
                color: 'var(--color-text-secondary)',
              }}>
                {report.content}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
