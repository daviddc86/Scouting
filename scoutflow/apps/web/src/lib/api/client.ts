import type {
  PlayerProfile,
  TeamProfile,
  MatchProfile,
  ApiResponse,
  ReportGenerationRequest,
  ReportGenerationResult,
} from '@scoutflow/shared-types';
import type {
  CreatePlayerInput,
  UpdatePlayerInput,
  UpdateObservationsInput,
  AddMatchNoteInput,
  VideoLinkInput,
  UpdateVideoLinkInput,
  CreateTeamInput,
  UpdateTeamInput,
  CreateMatchInput,
  UpdateMatchInput,
} from '@scoutflow/zod-schemas';

const BASE_URL = import.meta.env['VITE_API_URL'] ?? 'http://localhost:3001';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}/api/v1${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Error de red' }));
    throw new Error(error.message ?? `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

// ---- Players ----

export const playersApi = {
  list: () =>
    request<ApiResponse<PlayerProfile[]>>('/players'),

  get: (id: string) =>
    request<ApiResponse<PlayerProfile>>(`/players/${id}`),

  create: (data: CreatePlayerInput) =>
    request<ApiResponse<PlayerProfile>>('/players', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdatePlayerInput) =>
    request<ApiResponse<PlayerProfile>>(`/players/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  updateObservations: (id: string, data: UpdateObservationsInput) =>
    request<ApiResponse<PlayerProfile>>(`/players/${id}/observations`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  addVideoLink: (id: string, data: VideoLinkInput) =>
    request<ApiResponse<PlayerProfile>>(`/players/${id}/video-links`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateVideoLink: (id: string, videoId: string, data: UpdateVideoLinkInput) =>
    request<ApiResponse<PlayerProfile>>(`/players/${id}/video-links/${videoId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteVideoLink: (id: string, videoId: string) =>
    request<ApiResponse<PlayerProfile>>(`/players/${id}/video-links/${videoId}`, {
      method: 'DELETE',
    }),

  addMatch: (id: string, data: AddMatchNoteInput) =>
    request<ApiResponse<PlayerProfile>>(`/players/${id}/matches`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateStatus: (id: string, status: PlayerProfile['status']) =>
    request<ApiResponse<PlayerProfile>>(`/players/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  delete: (id: string) =>
    request<void>(`/players/${id}`, { method: 'DELETE' }),
};

export const teamsApi = {
  list: () => request<ApiResponse<TeamProfile[]>>('/teams'),
  get: (id: string) => request<ApiResponse<TeamProfile>>(`/teams/${id}`),
  create: (data: CreateTeamInput) =>
    request<ApiResponse<TeamProfile>>('/teams', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: UpdateTeamInput) =>
    request<ApiResponse<TeamProfile>>(`/teams/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/teams/${id}`, { method: 'DELETE' }),
};

export const matchesApi = {
  list: () => request<ApiResponse<MatchProfile[]>>('/matches'),
  get: (id: string) => request<ApiResponse<MatchProfile>>(`/matches/${id}`),
  create: (data: CreateMatchInput) =>
    request<ApiResponse<MatchProfile>>('/matches', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: UpdateMatchInput) =>
    request<ApiResponse<MatchProfile>>(`/matches/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/matches/${id}`, { method: 'DELETE' }),
};

// ---- Reports (streaming) ----

export async function generateReport(
  params: ReportGenerationRequest,
  onChunk: (result: ReportGenerationResult) => void,
  onError: (msg: string) => void,
  onDone: () => void
): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/v1/reports/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok || !res.body) {
    onError('Error al conectar con el servidor');
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const text = decoder.decode(value);
    const lines = text.split('\n').filter(l => l.startsWith('data: '));

    for (const line of lines) {
      try {
        const json = JSON.parse(line.slice(6)) as { type: string; data?: ReportGenerationResult; message?: string };
        if (json.type === 'report' && json.data) onChunk(json.data);
        if (json.type === 'done') onDone();
        if (json.type === 'error') onError(json.message ?? 'Error desconocido');
      } catch {
        // skip malformed lines
      }
    }
  }
}

export const reportsApi = {
  templates: () =>
    request<ApiResponse<unknown[]>>('/reports/templates'),
};
