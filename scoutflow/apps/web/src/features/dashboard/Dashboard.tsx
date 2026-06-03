import { useState, useEffect } from 'react';
import type { MatchProfile, PlayerProfile, TeamProfile } from '@scoutflow/shared-types';
import { matchesApi, playersApi, teamsApi } from '../../lib/api/client';
import { loadRecentViews } from '../../lib/recent-views';
import { refLabel } from '../../lib/entity-ref';

interface Props {
  onGoToPlayers: () => void;
  onNewPlayer: () => void;
  onGoToTeams: () => void;
  onGoToMatches: () => void;
  onOpenRecent?: (type: 'player' | 'team' | 'match', id: string) => void;
}

export function Dashboard({ onGoToPlayers, onNewPlayer, onGoToTeams, onGoToMatches, onOpenRecent }: Props) {
  const [players, setPlayers] = useState<PlayerProfile[]>([]);
  const [teams, setTeams] = useState<TeamProfile[]>([]);
  const [matches, setMatches] = useState<MatchProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [recentViews, setRecentViews] = useState(loadRecentViews(8));

  useEffect(() => {
    Promise.all([playersApi.list(), teamsApi.list(), matchesApi.list()])
      .then(([p, t, m]) => {
        setPlayers(p.data);
        setTeams(t.data);
        setMatches(m.data);
        setRecentViews(loadRecentViews(8));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: players.length,
    draft: players.filter(p => p.status === 'draft').length,
    basicReport: players.filter(p => p.status === 'basic_report').length,
    authorized: players.filter(p => p.status === 'authorized').length,
    signNow: players.filter(p => p.observations.recommendationLevel === 'sign_now').length,
    priority: players.filter(p => p.observations.recommendationLevel === 'priority').length,
  };

  const recent = players
    .slice()
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1 style={{ marginBottom: '4px' }}>Panel General</h1>
        <p className="sf-text-muted sf-text-mono" style={{ fontSize: '0.75rem', margin: 0 }}>
          TEMPORADA 2024/25 — MODO DEMO
        </p>
      </div>

      {/* Stat cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
        gap: 'var(--space-4)',
        marginBottom: 'var(--space-8)',
      }}>
        {[
          { label: 'Total Jugadores', value: stats.total, color: 'var(--color-chalk)' },
          { label: 'Equipos', value: teams.length, color: 'var(--color-interested)' },
          { label: 'Partidos', value: matches.length, color: 'var(--color-priority)' },
          { label: 'Borradores', value: stats.draft, color: 'var(--color-text-muted)' },
          { label: 'Con Informe', value: stats.basicReport, color: 'var(--color-monitor)' },
          { label: 'Autorizados', value: stats.authorized, color: 'var(--color-interested)' },
          { label: 'Prioritarios', value: stats.priority, color: 'var(--color-priority)' },
          { label: '¡Fichar Ya!', value: stats.signNow, color: 'var(--color-sign-now)' },
        ].map(stat => (
          <div key={stat.label} className="sf-card" style={{ cursor: 'default' }}>
            <div className="sf-card-body" style={{ padding: 'var(--space-4)' }}>
              <div className="sf-text-mono" style={{
                fontSize: '2rem',
                fontWeight: 700,
                color: stat.color,
                lineHeight: 1,
                marginBottom: 'var(--space-2)',
              }}>
                {loading ? '—' : stat.value}
              </div>
              <div className="sf-text-mono" style={{
                fontSize: '0.625rem',
                color: 'var(--color-text-muted)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}>
                {stat.label}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent players + quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 'var(--space-6)' }}>

        {/* Recent activity */}
        <div className="sf-card">
          <div className="sf-card-header">
            <h3 style={{ fontSize: '0.875rem' }}>Actividad Reciente</h3>
            <button className="sf-btn sf-btn--ghost sf-btn--sm" onClick={onGoToPlayers}>
              Ver todos →
            </button>
          </div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-8)' }}>
              <div className="sf-spinner" />
            </div>
          ) : recent.length === 0 ? (
            <div className="sf-empty" style={{ padding: 'var(--space-8)' }}>
              <p>Sin actividad reciente</p>
            </div>
          ) : (
            <table className="sf-table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Nombre</th>
                  <th>Detalle</th>
                  <th>Visto</th>
                </tr>
              </thead>
              <tbody>
                {recentViews.map(item => (
                  <tr
                    key={`${item.type}-${item.id}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => onOpenRecent?.(item.type, item.id)}
                  >
                    <td style={{ color: 'var(--color-worn)', fontWeight: 600 }}>
                      {item.type.toUpperCase()}
                    </td>
                    <td>
                      {item.label}
                    </td>
                    <td style={{ fontSize: '0.8125rem' }}>
                      {item.type === 'player'
                        ? refLabel(players.find((p) => p.id === item.id)?.currentClub)
                        : item.type === 'team'
                          ? teams.find((t) => t.id === item.id)?.category ?? '—'
                          : matches.find((m) => m.id === item.id)?.competition ?? '—'}
                    </td>
                    <td className="sf-text-mono" style={{ fontSize: '0.75rem' }}>
                      {new Date(item.viewedAt).toLocaleDateString('es-ES')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Quick actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="sf-card">
            <div className="sf-card-header">
              <h3 style={{ fontSize: '0.875rem' }}>Acciones Rápidas</h3>
            </div>
            <div className="sf-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <button className="sf-btn sf-btn--primary" onClick={onNewPlayer} style={{ width: '100%' }}>
                + Nuevo Jugador
              </button>
              <button className="sf-btn sf-btn--secondary" onClick={onGoToTeams} style={{ width: '100%' }}>
                + Nuevo / Ver Equipos
              </button>
              <button className="sf-btn sf-btn--secondary" onClick={onGoToMatches} style={{ width: '100%' }}>
                + Nuevo / Ver Partidos
              </button>
              <button className="sf-btn sf-btn--secondary" onClick={onGoToPlayers} style={{ width: '100%' }}>
                Ver todos los perfiles
              </button>
            </div>
          </div>

          {/* Mini pitch decoration */}
          <div className="sf-card">
            <div className="sf-card-header">
              <h3 style={{ fontSize: '0.875rem' }}>Estado de Base de Datos</h3>
            </div>
            <div className="sf-card-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {[
                  { label: 'API', status: 'online', color: 'var(--color-monitor)' },
                  { label: 'Base de datos', status: 'mock', color: 'var(--color-priority)' },
                  { label: 'LLM (Claude)', status: 'mock', color: 'var(--color-priority)' },
                  { label: 'Storage S3', status: 'offline', color: 'var(--color-discard)' },
                ].map(s => (
                  <div key={s.label} className="sf-flex-between">
                    <span className="sf-text-mono" style={{ fontSize: '0.6875rem', color: 'var(--color-text-muted)' }}>
                      {s.label}
                    </span>
                    <span className="sf-text-mono" style={{ fontSize: '0.6875rem', color: s.color, fontWeight: 600 }}>
                      ● {s.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
