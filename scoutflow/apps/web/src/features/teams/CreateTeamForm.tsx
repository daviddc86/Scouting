import { useEffect, useState } from 'react';
import type { EntityRef, MatchProfile, PlayerProfile } from '@scoutflow/shared-types';
import { matchesApi, playersApi, teamsApi } from '../../lib/api/client';
import { EntityRefEditor } from '../common/EntityRefEditor';

interface Props {
  onCreated: (id: string) => void;
  onCancel: () => void;
}

export function CreateTeamForm({ onCreated, onCancel }: Props) {
  const [players, setPlayers] = useState<PlayerProfile[]>([]);
  const [matches, setMatches] = useState<MatchProfile[]>([]);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [field, setField] = useState('');
  const [category, setCategory] = useState('');
  const [coach, setCoach] = useState('');
  const [usualFormation, setUsualFormation] = useState('');
  const [styleOfPlay, setStyleOfPlay] = useState('');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');
  const [standoutPlayers, setStandoutPlayers] = useState<EntityRef[]>([]);
  const [otherPlayers, setOtherPlayers] = useState<EntityRef[]>([]);
  const [relatedMatches, setRelatedMatches] = useState<EntityRef[]>([]);

  useEffect(() => {
    Promise.all([playersApi.list(), matchesApi.list()])
      .then(([p, m]) => {
        setPlayers(p.data);
        setMatches(m.data);
      })
      .catch(console.error);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await teamsApi.create({
      name,
      city: city || undefined,
      field: field || undefined,
      category: category || undefined,
      coach: coach || undefined,
      usualFormation: usualFormation || undefined,
      styleOfPlay: styleOfPlay || undefined,
      notes: notes || undefined,
      standoutPlayers,
      otherPlayers,
      relatedMatches,
      tags: tags.split(',').map((x) => x.trim()).filter(Boolean),
    });
    onCreated(res.data.id);
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className="sf-flex-between"><h1>Nuevo Equipo</h1><button type="button" className="sf-btn sf-btn--ghost" onClick={onCancel}>← Cancelar</button></div>
      <div className="sf-card"><div className="sf-card-body">
        <div className="sf-field"><label className="sf-label">Nombre *</label><input className="sf-input" required value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Ciudad</label><input className="sf-input" value={city} onChange={(e) => setCity(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Campo</label><input className="sf-input" value={field} onChange={(e) => setField(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Categoría</label><input className="sf-input" value={category} onChange={(e) => setCategory(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Entrenador</label><input className="sf-input" value={coach} onChange={(e) => setCoach(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Esquema habitual</label><input className="sf-input" value={usualFormation} onChange={(e) => setUsualFormation(e.target.value)} placeholder="4-3-3" /></div>
        <div className="sf-field"><label className="sf-label">Estilo</label><textarea className="sf-textarea" value={styleOfPlay} onChange={(e) => setStyleOfPlay(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Notas</label><textarea className="sf-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
        <div className="sf-field"><label className="sf-label">Tags</label><input className="sf-input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="juvenil, presion" /></div>
      </div></div>
      <EntityRefEditor title="Jugadores destacados" value={standoutPlayers} onChange={setStandoutPlayers} options={players.map((p) => ({ id: p.id, label: p.alias ?? p.knownName ?? 'Jugador' }))} />
      <EntityRefEditor title="Otros jugadores" value={otherPlayers} onChange={setOtherPlayers} options={players.map((p) => ({ id: p.id, label: p.alias ?? p.knownName ?? 'Jugador' }))} />
      <EntityRefEditor title="Partidos relacionados" value={relatedMatches} onChange={setRelatedMatches} options={matches.map((m) => ({ id: m.id, label: `${new Date(m.date).toLocaleDateString('es-ES')} · ${m.competition}` }))} />
      <div><button className="sf-btn sf-btn--primary" type="submit">Crear equipo</button></div>
    </form>
  );
}
