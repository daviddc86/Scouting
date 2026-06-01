import { z } from 'zod';

// ---- Primitives ----

export const RatingScaleSchema = z.number().int().min(1).max(10);

export const PositionSchema = z.enum([
  'GK', 'CB', 'RB', 'LB', 'CDM', 'CM', 'CAM', 'RM', 'LM', 'CF', 'SS'
]);

export const FootSchema = z.enum(['right', 'left', 'both']);

export const ProfileStatusSchema = z.enum([
  'draft', 'basic_report', 'consent_pending', 'authorized'
]);

export const RecommendationSchema = z.enum([
  'discard', 'monitor', 'interested', 'priority', 'sign_now'
]);

// ---- Match Note ----

export const MatchNoteSchema = z.object({
  id: z.string().uuid(),
  date: z.string().datetime(),
  opponent: z.string().min(1).max(100),
  competition: z.string().min(1).max(100),
  venue: z.enum(['home', 'away', 'neutral']),
  minutesPlayed: z.number().int().min(0).max(120),
  rating: RatingScaleSchema,
  notes: z.string().max(2000),
  videoLink: z.string().url().optional(),
  scoutId: z.string().uuid(),
});

// ---- Scouting Ratings ----

export const ScoutingRatingsSchema = z.object({
  ballControl: RatingScaleSchema,
  passing: RatingScaleSchema,
  shooting: RatingScaleSchema,
  dribbling: RatingScaleSchema,
  defending: RatingScaleSchema,
  heading: RatingScaleSchema,
  pace: RatingScaleSchema,
  stamina: RatingScaleSchema,
  strength: RatingScaleSchema,
  positioning: RatingScaleSchema,
  vision: RatingScaleSchema,
  workRate: RatingScaleSchema,
  leadership: RatingScaleSchema,
  attitude: RatingScaleSchema,
}).partial();

// ---- Create Player ----

export const CreatePlayerSchema = z.object({
  alias: z.string().max(100).optional(),
  knownName: z.string().max(100).optional(),
  currentClub: z.string().min(1).max(100),
  currentCategory: z.string().min(1).max(100),
  positions: z.array(PositionSchema).min(1).max(3),
  dominantFoot: FootSchema,
  tags: z.array(z.string().max(50)).max(20).default([]),
});

export type CreatePlayerInput = z.infer<typeof CreatePlayerSchema>;

// ---- Update Observations ----

export const UpdateObservationsSchema = z.object({
  technicalNotes: z.string().max(3000).optional(),
  tacticalNotes: z.string().max(3000).optional(),
  physicalNotes: z.string().max(3000).optional(),
  mentalNotes: z.string().max(3000).optional(),
  freeNotes: z.string().max(5000).optional(),
  strengths: z.array(z.string().max(100)).max(10).optional(),
  weaknesses: z.array(z.string().max(100)).max(10).optional(),
  ratings: ScoutingRatingsSchema.optional(),
  overallPotential: RatingScaleSchema.optional(),
  recommendationLevel: RecommendationSchema.optional(),
});

export type UpdateObservationsInput = z.infer<typeof UpdateObservationsSchema>;

// ---- Add Match Note ----

export const AddMatchNoteSchema = MatchNoteSchema.omit({ id: true, scoutId: true });
export type AddMatchNoteInput = z.infer<typeof AddMatchNoteSchema>;

// ---- Report Generation ----

export const ReportGenerationSchema = z.object({
  profileId: z.string().uuid(),
  type: z.enum(['basic_scouting', 'full_profile', 'comparison', 'presentation']),
  language: z.enum(['es', 'en', 'pt', 'fr']).default('es'),
  format: z.enum(['pdf', 'pptx', 'json']).default('pdf'),
  templateId: z.string().optional(),
  customInstructions: z.string().max(500).optional(),
});

export type ReportGenerationInput = z.infer<typeof ReportGenerationSchema>;

// ---- Consent Request ----

export const ConsentRequestSchema = z.object({
  profileId: z.string().uuid(),
  recipientEmail: z.string().email(),
  recipientName: z.string().min(1).max(100),
  message: z.string().max(500).optional(),
});

export type ConsentRequestInput = z.infer<typeof ConsentRequestSchema>;

// ---- LLM Response Validation (Structured Output from Claude) ----

export const LLMReportResponseSchema = z.object({
  title: z.string(),
  summary: z.string(),
  sections: z.array(z.object({
    heading: z.string(),
    content: z.string(),
  })),
  recommendation: RecommendationSchema,
  overallScore: RatingScaleSchema,
});

export type LLMReportResponse = z.infer<typeof LLMReportResponseSchema>;
