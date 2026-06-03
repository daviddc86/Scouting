import { useState } from 'react';
import type { PlayerProfile } from '@scoutflow/shared-types';
import type { VideoLinkInput } from '@scoutflow/zod-schemas';
import { playersApi } from '../../lib/api/client';

type DraftLink = VideoLinkInput & { id?: string };

interface CreateProps {
  mode: 'create';
  links: DraftLink[];
  onChange: (links: DraftLink[]) => void;
}

interface DetailProps {
  mode: 'detail';
  playerId: string;
  links: PlayerProfile['videoLinks'];
  onUpdated: (player: PlayerProfile) => void;
}

type Props = CreateProps | DetailProps;

export function VideoLinksSection(props: Props) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');

  function resetForm() {
    setTitle('');
    setUrl('');
    setError(null);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !url.trim()) {
      setError('Nombre y URL son obligatorios');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (props.mode === 'create') {
        props.onChange([...props.links, { title: title.trim(), url: url.trim() }]);
        resetForm();
      } else {
        const res = await playersApi.addVideoLink(props.playerId, {
          title: title.trim(),
          url: url.trim(),
        });
        props.onUpdated(res.data);
        resetForm();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el enlace');
    } finally {
      setSaving(false);
    }
  }

  function startEdit(link: { id: string; title: string; url: string }) {
    setEditingId(link.id);
    setEditTitle(link.title);
    setEditUrl(link.url);
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTitle('');
    setEditUrl('');
  }

  async function saveEdit(linkId: string, index: number) {
    if (!editTitle.trim() || !editUrl.trim()) {
      setError('Nombre y URL son obligatorios');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (props.mode === 'create') {
        props.onChange(
          props.links.map((l, i) =>
            i === index ? { title: editTitle.trim(), url: editUrl.trim() } : l
          )
        );
        cancelEdit();
      } else {
        const res = await playersApi.updateVideoLink(props.playerId, linkId, {
          title: editTitle.trim(),
          url: editUrl.trim(),
        });
        props.onUpdated(res.data);
        cancelEdit();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar');
    } finally {
      setSaving(false);
    }
  }

  async function removeLink(linkId: string, index: number) {
    setSaving(true);
    setError(null);

    try {
      if (props.mode === 'create') {
        props.onChange(props.links.filter((_, i) => i !== index));
      } else {
        const res = await playersApi.deleteVideoLink(props.playerId, linkId);
        props.onUpdated(res.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar');
    } finally {
      setSaving(false);
    }
  }

  const list = props.mode === 'create' ? props.links : props.links;

  return (
    <div className="sf-card">
      <div className="sf-card-header">
        <h3 style={{ fontSize: '0.875rem' }}>Enlaces de vídeo</h3>
      </div>
      <div className="sf-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {list.length === 0 ? (
          <p className="sf-text-muted" style={{ margin: 0, fontSize: '0.875rem' }}>
            Aún no hay vídeos. Añade enlaces de YouTube, Vimeo, etc.
          </p>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {list.map((link, index) => {
              const linkId = 'id' in link && link.id ? link.id : String(index);
              const isEditing = editingId === linkId;

              if (isEditing && props.mode === 'detail') {
                return (
                  <li key={linkId} className="sf-card" style={{ padding: 'var(--space-3)' }}>
                    <div className="sf-field">
                      <label className="sf-label">Nombre del vídeo</label>
                      <input className="sf-input" value={editTitle} onChange={e => setEditTitle(e.target.value)} />
                    </div>
                    <div className="sf-field">
                      <label className="sf-label">URL</label>
                      <input className="sf-input" value={editUrl} onChange={e => setEditUrl(e.target.value)} />
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      <button type="button" className="sf-btn sf-btn--primary sf-btn--sm" disabled={saving}
                        onClick={() => saveEdit(linkId, index)}>
                        Guardar
                      </button>
                      <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm" onClick={cancelEdit}>
                        Cancelar
                      </button>
                    </div>
                  </li>
                );
              }

              if (isEditing && props.mode === 'create') {
                return (
                  <li key={linkId} className="sf-card" style={{ padding: 'var(--space-3)' }}>
                    <div className="sf-field">
                      <label className="sf-label">Nombre del vídeo</label>
                      <input className="sf-input" value={editTitle} onChange={e => setEditTitle(e.target.value)} />
                    </div>
                    <div className="sf-field">
                      <label className="sf-label">URL</label>
                      <input className="sf-input" value={editUrl} onChange={e => setEditUrl(e.target.value)} />
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      <button type="button" className="sf-btn sf-btn--primary sf-btn--sm" disabled={saving}
                        onClick={() => {
                          props.onChange(
                            props.links.map((l, i) =>
                              i === index ? { title: editTitle.trim(), url: editUrl.trim() } : l
                            )
                          );
                          cancelEdit();
                        }}>
                        Guardar
                      </button>
                      <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm" onClick={cancelEdit}>
                        Cancelar
                      </button>
                    </div>
                  </li>
                );
              }

              return (
                <li
                  key={linkId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-3)',
                    padding: 'var(--space-2) var(--space-3)',
                    background: 'var(--color-bg-inset)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sf-btn sf-btn--primary sf-btn--sm"
                    style={{
                      minWidth: '36px',
                      padding: '0 var(--space-2)',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    title={`Reproducir: ${link.title}`}
                    aria-label={`Reproducir ${link.title}`}
                  >
                    ▶
                  </a>
                  <span style={{ flex: 1, color: 'var(--color-chalk)', fontSize: '0.9375rem' }}>
                    {link.title}
                  </span>
                  {props.mode === 'detail' && 'id' in link && (
                    <>
                      <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm"
                        onClick={() => startEdit(link as { id: string; title: string; url: string })}>
                        Editar
                      </button>
                      <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm" disabled={saving}
                        onClick={() => removeLink((link as { id: string }).id, index)}>
                        Eliminar
                      </button>
                    </>
                  )}
                  {props.mode === 'create' && (
                    <>
                      <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm"
                        onClick={() => {
                          setEditingId(linkId);
                          setEditTitle(link.title);
                          setEditUrl(link.url);
                        }}>
                        Editar
                      </button>
                      <button type="button" className="sf-btn sf-btn--ghost sf-btn--sm" disabled={saving}
                        onClick={() => removeLink(linkId, index)}>
                        Eliminar
                      </button>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <div className="sf-field">
            <label className="sf-label" htmlFor="video-title">Nombre del vídeo</label>
            <input
              id="video-title"
              className="sf-input"
              placeholder="Ej: Resumen vs Getafe — 12/10/2024"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>
          <div className="sf-field">
            <label className="sf-label" htmlFor="video-url">URL del vídeo</label>
            <input
              id="video-url"
              className="sf-input"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={url}
              onChange={e => setUrl(e.target.value)}
            />
          </div>
          {error && (
            <p style={{ color: 'var(--color-sign-now)', margin: 0, fontSize: '0.875rem' }}>⚠ {error}</p>
          )}
          <button type="submit" className="sf-btn sf-btn--secondary sf-btn--sm" disabled={saving} style={{ alignSelf: 'flex-start' }}>
            {saving ? 'Guardando...' : '+ Añadir enlace'}
          </button>
        </form>
      </div>
    </div>
  );
}
