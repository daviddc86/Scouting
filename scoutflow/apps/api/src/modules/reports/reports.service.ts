import type { PlayerProfile, ReportGenerationResult } from '@scoutflow/shared-types';
import type { LLMReportResponse } from '@scoutflow/zod-schemas';
import { LLMReportResponseSchema } from '@scoutflow/zod-schemas';
import { buildBasicScoutingPrompt } from '../../prompts/basic-scouting-report.prompt.js';
import { logger } from '../../common/logger/logger.js';
import { v4 as uuidv4 } from 'uuid';

function clubLabel(player: PlayerProfile): string {
  if (!player.currentClub) return 'Sin club';
  return player.currentClub.kind === 'id'
    ? (player.currentClub.label ?? player.currentClub.id)
    : player.currentClub.name;
}

// ---- Mock report for development ----

function buildMockReport(player: PlayerProfile): LLMReportResponse {
  return {
    title: `Informe de Scouting — ${player.alias ?? player.knownName ?? 'Jugador'}`,
    summary: `Jugador observado en ${clubLabel(player)} (${player.currentCategory}). Perfil con potencial ${player.observations.overallPotential}/10 para las categorías en las que se mueve. Se recomienda continuar el seguimiento.`,
    sections: [
      {
        heading: 'Análisis Técnico',
        content: player.observations.technicalNotes || 'Sin observaciones técnicas registradas.',
      },
      {
        heading: 'Análisis Táctico',
        content: player.observations.tacticalNotes || 'Sin observaciones tácticas registradas.',
      },
      {
        heading: 'Perfil Físico',
        content: player.observations.physicalNotes || 'Sin observaciones físicas registradas.',
      },
      {
        heading: 'Perfil Mental y Actitudinal',
        content: player.observations.mentalNotes || 'Sin observaciones mentales registradas.',
      },
      {
        heading: 'Valoración Global',
        content: `[INFORME MOCK - MODO DESARROLLO]\n\nFortalezas detectadas: ${player.observations.strengths?.join(', ') || 'N/A'}.\nÁreas de mejora: ${player.observations.weaknesses?.join(', ') || 'N/A'}.\n\nEsta es una respuesta simulada. Configura ANTHROPIC_API_KEY y establece USE_MOCK_SERVICES=false para generar informes reales con IA.`,
      },
    ],
    recommendation: player.observations.recommendationLevel,
    overallScore: player.observations.overallPotential,
  };
}

// ---- Real LLM report via Claude ----

async function generateWithClaude(player: PlayerProfile, language: string): Promise<LLMReportResponse> {
  // Lazy import to avoid startup crash if SDK not installed
  const Anthropic = (await import('@anthropic-ai/sdk')).default;
  const client = new Anthropic({ apiKey: process.env['ANTHROPIC_API_KEY'] });

  const prompt = buildBasicScoutingPrompt(player, language);

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  });

  const textContent = message.content.find(c => c.type === 'text');
  if (!textContent || textContent.type !== 'text') {
    throw new Error('No text content in Claude response');
  }

  const clean = textContent.text.replace(/```json|```/g, '').trim();
  const parsed = LLMReportResponseSchema.safeParse(JSON.parse(clean));

  if (!parsed.success) {
    logger.error({ errors: parsed.error }, 'LLM response failed schema validation');
    throw new Error('LLM response did not match expected schema');
  }

  return parsed.data;
}

// ---- Main generate function ----

export async function generateBasicScoutingReport(
  player: PlayerProfile,
  language: string
): Promise<ReportGenerationResult> {
  const useMock = process.env['USE_MOCK_SERVICES'] === 'true'
    || !process.env['ANTHROPIC_API_KEY'];

  logger.info({ playerId: player.id, useMock }, 'Generating scouting report');

  let report: LLMReportResponse;

  if (useMock) {
    logger.warn('Using MOCK report service. Set USE_MOCK_SERVICES=false and ANTHROPIC_API_KEY to use real LLM.');
    report = buildMockReport(player);
  } else {
    try {
      report = await generateWithClaude(player, language);
    } catch (err) {
      logger.error({ err, playerId: player.id }, 'Claude API error — falling back to mock');
      report = buildMockReport(player);
    }
  }

  // Convert to markdown for preview / storage
  const markdown = [
    `# ${report.title}`,
    '',
    `> ${report.summary}`,
    '',
    ...report.sections.flatMap(s => [`## ${s.heading}`, '', s.content, '']),
    `---`,
    `**Valoración final:** ${report.overallScore}/10`,
    `**Recomendación:** ${report.recommendation}`,
  ].join('\n');

  return {
    reportId: uuidv4(),
    title: report.title,
    content: markdown,
    generatedAt: new Date().toISOString(),
  };
}
