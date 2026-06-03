import { useEffect, useState } from 'react';
import type { MatchProfile, PlayerProfile, TeamProfile } from '@scoutflow/shared-types';
import { matchesApi, playersApi, teamsApi } from '../../lib/api/client';
import { refLabelList } from '../../lib/entity-ref';
import { EntityRefEditor } from '../common/EntityRefEditor';
import { pushRecentView } from '../../lib/recent-views';

interface Props {
  matchId: string;
  onBack: () => void;
}

export function MatchDetail({ matchId, onBack }: Props) {
  const [match, setMatch] = useState<MatchProfile | null>(null);
  const [teams, setTeams] = useState<TeamProfile[]>([]);
  const [players, setPlayers] = useState<PlayerProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([matchesApi.get(matchId), teamsApi.list(), playersApi.list()])
      .then(([m, t, p]) => {
        setMatch(m.data);
        setTeams(t.data);
        setPlayers(p.data);
        pushRecentView({ id: m.data.id, type: 'match', label: `${new Date(m.data.date).toLocaleDateString('es-ES')} · ${m.data.competition}` });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [matchId]);

  if (loading || !match) return <div className="sf-spinner" />;

  async function save(partial: Partial<MatchProfile>) {
    const res = await matchesApi.update(match.id, partial);
    setMatch(res.data);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className="sf-flex-between">
        <h1>{new Date(match.date).toLocaleDateString('es-ES')} · {match.competition}</h1>
        <button type="button" className="sf-btn sf-btn--ghost" onClick={onBack}>← Volver</button>
      </div>
      <div className="sf-card"><div className="sf-card-body">
        <p style={{ margin: 0 }}>Equipos: {refLabelList(match.teams)}</p>
        <p style={{ margin: 0 }}>Ubicación: {match.location ?? '—'}</p>
        <p style={{ margin: 0 }}>Marcador: {match.score ?? '—'}</p>
        <p style={{ margin: 0 }}>Observaciones: {match.observations ?? '—'}</p>
      </div></div>
      <EntityRefEditor title="Equipos" value={match.teams} onChange={(v) => save({ teams: v })} options={teams.map((t) => ({ id: t.id, label: t.name }))} />
      <EntityRefEditor title="Jugadores destacados" value={match.standoutPlayers} onChange={(v) => save({ standoutPlayers: v })} options={players.map((p) => ({ id: p.id, label: p.alias ?? p.knownName ?? 'Jugador' }))} />
    </div>
  );
}
