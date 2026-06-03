import { useEffect, useState } from 'react';
import type { TeamProfile } from '@scoutflow/shared-types';
import { teamsApi } from '../../lib/api/client';

interface Props {
  onSelectTeam: (id: string) => void;
  onNewTeam: () => void;
}

export function TeamsList({ onSelectTeam, onNewTeam }: Props) {
  const [teams, setTeams] = useState<TeamProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    teamsApi.list()
      .then((res) => setTeams(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="sf-spinner" />;

  return (
    <div>
      <div className="sf-flex-between" style={{ marginBottom: 'var(--space-6)' }}>
        <h1>Equipos</h1>
        <button className="sf-btn sf-btn--primary" onClick={onNewTeam}>+ Nuevo Equipo</button>
      </div>
      {teams.length === 0 ? (
        <div className="sf-empty">
          <h3>Sin equipos</h3>
          <button className="sf-btn sf-btn--primary" onClick={onNewTeam}>Crear equipo</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {teams.map((team) => (
            <div key={team.id} className="sf-player-card" onClick={() => onSelectTeam(team.id)}>
              <div>
                <div className="sf-player-name">{team.name}</div>
                <div className="sf-player-meta">{team.city ?? '—'} · {team.category ?? '—'} · {team.usualFormation ?? '—'}</div>
              </div>
              <span className="sf-text-mono" style={{ fontSize: '0.7rem' }}>{team.relatedMatches.length} partidos</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
