import type { PlayerProfile } from '@scoutflow/shared-types';

const RECOMMENDATION_LABELS: Record<string, string> = {
  discard: 'Descartado',
  monitor: 'En seguimiento',
  interested: 'Interesado',
  priority: 'Prioritario',
  sign_now: 'Fichar inmediatamente',
};

function refLabel(ref: PlayerProfile['currentClub']): string {
  if (!ref) return 'Sin club';
  return ref.kind === 'id' ? (ref.label ?? ref.id) : ref.name;
}

export function buildBasicScoutingPrompt(player: PlayerProfile, language: string): string {
  const obs = player.observations;
  const positionsStr = player.positions.join(', ');
  const ratingsStr = Object.entries(obs.ratings ?? {})
    .map(([k, v]) => `  - ${k}: ${v}/10`)
    .join('\n');

  return `
Eres un analista de scouting de fútbol profesional con más de 15 años de experiencia en categorías amateur y semiprofesionales en España. 
Tu tarea es redactar un informe de scouting estructurado, claro y profesional sobre un jugador, basándote EXCLUSIVAMENTE en las observaciones del ojeador.

IMPORTANTE:
- El informe debe estar en idioma: ${language === 'es' ? 'Español' : language === 'en' ? 'Inglés' : language === 'pt' ? 'Portugués' : 'Francés'}
- NO inventes datos ni estadísticas que no estén en las observaciones
- Usa terminología futbolística precisa
- El tono debe ser profesional pero accesible
- Responde ÚNICAMENTE con un objeto JSON válido, sin markdown, sin explicaciones adicionales

DATOS DEL JUGADOR:
- Club: ${refLabel(player.currentClub)}
- Categoría: ${player.currentCategory}
- Posición(es): ${positionsStr}
- Pie dominante: ${player.dominantFoot}
- Partidos observados: ${obs.matchesObserved.length}
- Potencial general: ${obs.overallPotential}/10
- Recomendación del ojeador: ${RECOMMENDATION_LABELS[obs.recommendationLevel] ?? obs.recommendationLevel}

NOTAS DEL OJEADOR:
Técnica: ${obs.technicalNotes || 'Sin notas'}
Táctica: ${obs.tacticalNotes || 'Sin notas'}
Físico: ${obs.physicalNotes || 'Sin notas'}
Mental: ${obs.mentalNotes || 'Sin notas'}
Notas libres: ${obs.freeNotes || 'Sin notas'}

FORTALEZAS: ${obs.strengths?.join(', ') || 'No especificadas'}
DEBILIDADES: ${obs.weaknesses?.join(', ') || 'No especificadas'}

VALORACIONES:
${ratingsStr || 'No especificadas'}

ESTRUCTURA JSON REQUERIDA:
{
  "title": "string — título del informe",
  "summary": "string — resumen ejecutivo en 2-3 frases",
  "sections": [
    { "heading": "Análisis Técnico", "content": "string" },
    { "heading": "Análisis Táctico", "content": "string" },
    { "heading": "Perfil Físico", "content": "string" },
    { "heading": "Perfil Mental y Actitudinal", "content": "string" },
    { "heading": "Valoración Global", "content": "string" }
  ],
  "recommendation": "discard|monitor|interested|priority|sign_now",
  "overallScore": number (1-10)
}
`.trim();
}
