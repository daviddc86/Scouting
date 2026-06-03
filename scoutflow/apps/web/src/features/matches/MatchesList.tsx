import { useEffect, useState } from 'react';
import type { MatchProfile } from '@scoutflow/shared-types';
import { matchesApi } from '../../lib/api/client';
import { refLabelList } from '../../lib/entity-ref';

interface Props {
  onSelectMatch: (id: string) => void;
  onNewMatch: () => void;
}

export function MatchesList({ onSelectMatch, onNewMatch }: Props) {
  const [matches, setMatches] = useState<MatchProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    matchesApi.list()
      .then((res) => setMatches(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="sf-spinner" />;

  return (
    <div>
      <div className="sf-flex-between" style={{ marginBottom: 'var(--space-6)' }}>
        <h1>Partidos</h1>
        <button className="sf-btn sf-btn--primary" onClick={onNewMatch}>+ Nuevo Partido</button>
      </div>
      {matches.length === 0 ? (
        <div className="sf-empty">
          <h3>Sin partidos</h3>
          <button className="sf-btn sf-btn--primary" onClick={onNewMatch}>Crear partido</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {matches.map((match) => (
            <div key={match.id} className="sf-player-card" onClick={() => onSelectMatch(match.id)}>
              <div>
                <div className="sf-player-name">{new Date(match.date).toLocaleDateString('es-ES')} · {match.competition}</div>
                <div className="sf-player-meta">{refLabelList(match.teams)}</div>
              </div>
              <span className="sf-text-mono" style={{ fontSize: '0.7rem' }}>{match.score ?? 's/m'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
