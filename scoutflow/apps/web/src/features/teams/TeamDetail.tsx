import { useEffect, useState } from 'react';
import type { MatchProfile, PlayerProfile, TeamProfile } from '@scoutflow/shared-types';
import { matchesApi, playersApi, teamsApi } from '../../lib/api/client';
import { EntityRefEditor } from '../common/EntityRefEditor';
import { refLabelList } from '../../lib/entity-ref';
import { pushRecentView } from '../../lib/recent-views';

interface Props {
  teamId: string;
  onBack: () => void;
}

export function TeamDetail({ teamId, onBack }: Props) {
  const [team, setTeam] = useState<TeamProfile | null>(null);
  const [players, setPlayers] = useState<PlayerProfile[]>([]);
  const [matches, setMatches] = useState<MatchProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([teamsApi.get(teamId), playersApi.list(), matchesApi.list()])
      .then(([teamRes, p, m]) => {
        setTeam(teamRes.data);
        setPlayers(p.data);
        setMatches(m.data);
        pushRecentView({ id: teamRes.data.id, type: 'team', label: teamRes.data.name });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [teamId]);

  if (loading || !team) return <div className="sf-spinner" />;

  async function save(partial: Partial<TeamProfile>) {
    const res = await teamsApi.update(team.id, partial);
    setTeam(res.data);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className="sf-flex-between">
        <h1>{team.name}</h1>
        <button type="button" className="sf-btn sf-btn--ghost" onClick={onBack}>← Volver</button>
      </div>
      <div className="sf-card"><div className="sf-card-body">
        <p style={{ margin: 0 }}>Ciudad: {team.city ?? '—'}</p>
        <p style={{ margin: 0 }}>Campo: {team.field ?? '—'}</p>
        <p style={{ margin: 0 }}>Categoría: {team.category ?? '—'}</p>
        <p style={{ margin: 0 }}>Entrenador: {team.coach ?? '—'}</p>
        <p style={{ margin: 0 }}>Esquema: {team.usualFormation ?? '—'}</p>
        <p style={{ margin: 0 }}>Tags: {team.tags.join(', ') || '—'}</p>
        <p style={{ margin: 0 }}>Destacados: {refLabelList(team.standoutPlayers)}</p>
      </div></div>
      <EntityRefEditor title="Jugadores destacados" value={team.standoutPlayers} onChange={(v) => save({ standoutPlayers: v })} options={players.map((p) => ({ id: p.id, label: p.alias ?? p.knownName ?? 'Jugador' }))} />
      <EntityRefEditor title="Otros jugadores" value={team.otherPlayers} onChange={(v) => save({ otherPlayers: v })} options={players.map((p) => ({ id: p.id, label: p.alias ?? p.knownName ?? 'Jugador' }))} />
      <EntityRefEditor title="Partidos relacionados" value={team.relatedMatches} onChange={(v) => save({ relatedMatches: v })} options={matches.map((m) => ({ id: m.id, label: `${new Date(m.date).toLocaleDateString('es-ES')} · ${m.competition}` }))} />
    </div>
  );
}
