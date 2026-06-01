import { useState, useEffect } from 'react';
import type { PlayerProfile, ReportGenerationResult } from '@scoutflow/shared-types';
import { playersApi, generateReport } from '../../lib/api/client';

const RATING_LABELS: Record<string, string> = {
  ballControl: 'Control', passing: 'Pase', shooting: 'Disparo',
  dribbling: 'Regate', defending: 'Defensa', heading: 'Cabeza',
  pace: 'Velocidad', stamina: 'Resistencia', strength: 'Físico',
  positioning: 'Posición', vision: 'Visión', workRate: 'Trabajo',
  leadership: 'Liderazgo', attitude: 'Actitud',
};

const REC_COLORS: Record<string, string> = {
  discard: 'var(--color-discard)', monitor: 'var(--color-monitor)',
  interested: 'var(--color-interested)', priority: 'var(--color-priority)',
  sign_now: 'var(--color-sign-now)',
};

interface Props {
  playerId: string;
  onBack: () => void;
}

type ActiveTab = 'observations' | 'matches' | 'report';

export function PlayerDetail({ playerId, onBack }: Props) {
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('observations');
  const [report, setReport] = useState<ReportGenerationResult | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    playersApi.get(playerId)
      .then(res => {
        setPlayer(res.data);
        setNotes(res.data.observations.freeNotes ?? '');
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [playerId]);

  async function saveNotes() {
    if (!player) return;
    setSaving(true);
    try {
      const res = await playersApi.updateObservations(player.id, { freeNotes: notes });
      setPlayer(res.data);
    } finally {
      setSaving(false);
    }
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
      {/* Header */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <button className="sf-btn sf-btn--ghost sf-btn--sm" onClick={onBack}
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
                {player.currentClub} · {player.currentCategory}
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

      {/* Recommendation banner */}
      <div style={{
        padding: 'var(--space-2) var(--space-4)',
        marginBottom: 'var(--space-5)',
        background: 'var(--color-bg-inset)',
        border: `1px solid ${REC_COLORS[obs.recommendationLevel]}`,
        borderRadius: 'var(--radius-sm)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <span className="sf-text-mono" style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
          RECOMENDACIÓN
        </span>
        <span className="sf-text-display" style={{ color: REC_COLORS[obs.recommendationLevel], fontSize: '0.875rem' }}>
          {obs.recommendationLevel.replace('_', ' ').toUpperCase()}
        </span>
        <button className="sf-btn sf-btn--primary sf-btn--sm" onClick={handleGenerateReport}>
          📄 Generar Informe
        </button>
      </div>

      {/* Ratings grid */}
      {ratings.length > 0 && (
        <div className="sf-card" style={{ marginBottom: 'var(--space-5)' }}>
          <div className="sf-card-header">
            <h3 style={{ fontSize: '0.875rem' }}>Valoraciones</h3>
          </div>
          <div className="sf-card-body">
            <div className="sf-rating-grid">
              {ratings.map(([key, val]) => (
                <div key={key} className="sf-rating-item">
                  <div className="sf-rating-label">{RATING_LABELS[key] ?? key}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <div className="sf-rating-bar-track" style={{ flex: 1 }}>
                      <div
                        className="sf-rating-bar-fill"
                        data-high={val >= 8 ? 'true' : undefined}
                        data-mid={val >= 6 && val < 8 ? 'true' : undefined}
                        style={{ width: `${val * 10}%` }}
                      />
                    </div>
                    <span className="sf-rating-value">{val}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="sf-tabs">
        {(['observations', 'matches', 'report'] as ActiveTab[]).map(tab => (
          <div key={tab} className={`sf-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}>
            {tab === 'observations' ? 'Observaciones' : tab === 'matches' ? `Partidos (${obs.matchesObserved.length})` : 'Informe'}
          </div>
        ))}
      </div>

      {/* Observations tab */}
      {activeTab === 'observations' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {[
            { key: 'technicalNotes', label: 'Técnica' },
            { key: 'tacticalNotes', label: 'Táctica' },
            { key: 'physicalNotes', label: 'Físico' },
            { key: 'mentalNotes', label: 'Mental/Actitud' },
          ].map(({ key, label }) => {
            const value = obs[key as keyof typeof obs] as string;
            if (!value) return null;
            return (
              <div key={key} className="sf-card">
                <div className="sf-card-header"><h3 style={{ fontSize: '0.875rem' }}>{label}</h3></div>
                <div className="sf-card-body">
                  <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{value}</p>
                </div>
              </div>
            );
          })}

          {/* Free notes — editable */}
          <div className="sf-card">
            <div className="sf-card-header">
              <h3 style={{ fontSize: '0.875rem' }}>Notas libres</h3>
              <button className="sf-btn sf-btn--sm sf-btn--secondary" onClick={saveNotes} disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
            <div className="sf-card-body">
              <textarea
                className="sf-textarea"
                style={{ minHeight: '160px' }}
                placeholder="Escribe aquí tus notas sobre el jugador..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Matches tab */}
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

      {/* Report tab */}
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
              <p>Haz clic en "Generar Informe" para crear un informe de scouting con IA.</p>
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
