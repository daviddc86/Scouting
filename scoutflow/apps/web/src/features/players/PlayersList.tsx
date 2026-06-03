import { useState, useEffect } from 'react';
import type { PlayerProfile } from '@scoutflow/shared-types';
import { playersApi } from '../../lib/api/client';
import { refLabel } from '../../lib/entity-ref';

const STATUS_LABEL: Record<PlayerProfile['status'], string> = {
  draft: 'Borrador',
  basic_report: 'Informe Básico',
  consent_pending: 'Pendiente',
  authorized: 'Autorizado',
};

const REC_LABEL: Record<string, string> = {
  discard: 'Descartar',
  monitor: 'Seguimiento',
  interested: 'Interesado',
  priority: 'Prioritario',
  sign_now: '¡FICHAR',
};

interface Props {
  onSelectPlayer: (id: string) => void;
  onNewPlayer: () => void;
}

export function PlayersList({ onSelectPlayer, onNewPlayer }: Props) {
  const [players, setPlayers] = useState<PlayerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    playersApi.list()
      .then(res => setPlayers(res.data))
      .catch(err => setError(err instanceof Error ? err.message : 'Error desconocido'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '64px' }}>
        <div className="sf-spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="sf-card">
        <div className="sf-card-body">
          <p style={{ color: 'var(--color-sign-now)' }}>⚠ {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="sf-flex-between" style={{ marginBottom: 'var(--space-6)' }}>
        <div>
          <h1>Mis Jugadores</h1>
          <p className="sf-text-muted sf-text-mono" style={{ fontSize: '0.75rem', marginTop: '4px' }}>
            {players.length} PERFILES EN BASE DE DATOS
          </p>
        </div>
        <button className="sf-btn sf-btn--primary" onClick={onNewPlayer}>
          + Nuevo Jugador
        </button>
      </div>

      {players.length === 0 ? (
        <div className="sf-empty">
          <div className="sf-empty-icon">⚽</div>
          <h3>Sin jugadores todavía</h3>
          <p>Crea tu primer perfil de jugador para empezar.</p>
          <button className="sf-btn sf-btn--primary sf-btn--lg" onClick={onNewPlayer} style={{ marginTop: 'var(--space-4)' }}>
            Crear primer perfil
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {players.map((player, index) => (
            <div
              key={player.id}
              className="sf-player-card"
              onClick={() => onSelectPlayer(player.id)}
            >
              <div className="sf-player-number">{String(index + 1).padStart(2, '0')}</div>

              <div>
                <div className="sf-player-name">
                  {player.alias ?? player.knownName ?? player.personalData?.fullName ?? 'Sin nombre'}
                </div>
                <div className="sf-player-meta">
                  {refLabel(player.currentClub)} · {player.currentCategory} ·{' '}
                  {player.positions.map(p => (
                    <span key={p} className="sf-position" style={{ marginRight: '4px' }}>{p}</span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-2)' }}>
                <span className={`sf-badge sf-badge--${player.status}`}>
                  {STATUS_LABEL[player.status]}
                </span>
                <span className={`sf-text-mono sf-rec--${player.observations.recommendationLevel}`}
                  style={{ fontSize: '0.6875rem', fontWeight: 600 }}>
                  {REC_LABEL[player.observations.recommendationLevel]}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
