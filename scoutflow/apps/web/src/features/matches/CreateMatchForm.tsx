import { useEffect, useState } from 'react';
import type { EntityRef, PlayerProfile, TeamProfile } from '@scoutflow/shared-types';
import { matchesApi, playersApi, teamsApi } from '../../lib/api/client';
import { EntityRefEditor } from '../common/EntityRefEditor';

interface Props {
  onCreated: (id: string) => void;
  onCancel: () => void;
}

export function CreateMatchForm({ onCreated, onCancel }: Props) {
  const [teamsSystem, setTeamsSystem] = useState<TeamProfile[]>([]);
  const [playersSystem, setPlayersSystem] = useState<PlayerProfile[]>([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [competition, setCompetition] = useState('');
  const [location, setLocation] = useState('');
  const [score, setScore] = useState('');
  const [notes, setNotes] = useState('');
  const [observations, setObservations] = useState('');
  const [tags, setTags] = useState('');
  const [teams, setTeams] = useState<EntityRef[]>([]);
  const [standoutPlayers, setStandoutPlayers] = useState<EntityRef[]>([]);

  useEffect(() => {
    Promise.all([teamsApi.list(), playersApi.list()])
      .then(([t, p]) => {
        setTeamsSystem(t.data);
        setPlayersSystem(p.data);
      })
      .catch(console.error);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await matchesApi.create({
      date: new Date(date).toISOString(),
      competition,
      location: location || undefined,
      score: score || undefined,
      notes: notes || undefined,
      observations: observations || undefined,
      teams,
      standoutPlayers,
      players: [],
      tags: tags.split(',').map((x) => x.trim()).filter(Boolean),
    });
    onCreated(res.data.id);
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className="sf-flex-between"><h1>Nuevo Partido</h1><button type="button" className="sf-btn sf-btn--ghost" onClick={onCancel}>← Cancelar</button></div>
      <div className="sf-card"><div className="sf-card-body">
        <div className="sf-field"><label className="sf-label">Fecha *</label><input type="datetime-local" className="sf-input" required value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Competición *</label><input className="sf-input" required value={competition} onChange={(e) => setCompetition(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Localización</label><input className="sf-input" value={location} onChange={(e) => setLocation(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Marcador</label><input className="sf-input" value={score} onChange={(e) => setScore(e.target.value)} placeholder="2-1" /></div>
        <div className="sf-field"><label className="sf-label">Notas</label><textarea className="sf-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Observaciones</label><textarea className="sf-textarea" value={observations} onChange={(e) => setObservations(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Tags</label><input className="sf-input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="liga, seguimiento" /></div>
      </div></div>
      <EntityRefEditor title="Equipos del partido" value={teams} onChange={setTeams} options={teamsSystem.map((t) => ({ id: t.id, label: t.name }))} />
      <EntityRefEditor title="Jugadores destacados" value={standoutPlayers} onChange={setStandoutPlayers} options={playersSystem.map((p) => ({ id: p.id, label: p.alias ?? p.knownName ?? 'Jugador' }))} />
      <div><button className="sf-btn sf-btn--primary" type="submit">Crear partido</button></div>
    </form>
  );
}
