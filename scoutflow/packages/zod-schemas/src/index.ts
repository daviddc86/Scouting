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

export const EntityRefSchema = z.union([
  z.object({
    kind: z.literal('id'),
    id: z.string().uuid(),
    label: z.string().max(120).optional(),
  }),
  z.object({
    kind: z.literal('external'),
    name: z.string().min(1).max(120),
  }),
]);

export const FlexibleEntityRefSchema = z.union([
  EntityRefSchema,
  z.string().min(1).max(120),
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

export const CreateObservationsSchema = UpdateObservationsSchema;

// ---- Video links ----

export const VideoLinkInputSchema = z.object({
  title: z.string().min(1).max(200),
  url: z.string().url().max(500),
});

export type VideoLinkInput = z.infer<typeof VideoLinkInputSchema>;

export const UpdateVideoLinkSchema = VideoLinkInputSchema.partial().refine(
  data => data.title !== undefined || data.url !== undefined,
  { message: 'Debe incluir título o URL' }
);

export type UpdateVideoLinkInput = z.infer<typeof UpdateVideoLinkSchema>;

// ---- Create / Update Player ----

export const CreatePlayerSchema = z.object({
  alias: z.string().max(100).optional(),
  knownName: z.string().max(100).optional(),
  currentClub: FlexibleEntityRefSchema.optional(),
  previousTeams: z.array(FlexibleEntityRefSchema).max(25).default([]),
  currentCategory: z.string().min(1).max(100),
  positions: z.array(PositionSchema).min(1).max(3),
  dominantFoot: FootSchema,
  tags: z.array(z.string().max(50)).max(20).default([]),
  observations: CreateObservationsSchema.optional(),
  videoLinks: z.array(VideoLinkInputSchema).max(20).default([]),
});

export type CreatePlayerInput = z.infer<typeof CreatePlayerSchema>;

export const UpdatePlayerSchema = z.object({
  alias: z.string().max(100).optional(),
  knownName: z.string().max(100).optional(),
  currentClub: FlexibleEntityRefSchema.optional(),
  previousTeams: z.array(FlexibleEntityRefSchema).max(25).optional(),
  relatedMatches: z.array(z.object({
    match: FlexibleEntityRefSchema,
    team: FlexibleEntityRefSchema.optional(),
    minutesPlayed: z.number().int().min(0).max(150).optional(),
    rating: RatingScaleSchema.optional(),
    notes: z.string().max(2000).optional(),
  })).max(200).optional(),
  currentCategory: z.string().min(1).max(100).optional(),
  positions: z.array(PositionSchema).min(1).max(3).optional(),
  dominantFoot: FootSchema.optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
});

export type UpdatePlayerInput = z.infer<typeof UpdatePlayerSchema>;

// ---- Add Match Note ----

export const AddMatchNoteSchema = MatchNoteSchema.omit({ id: true, scoutId: true });
export type AddMatchNoteInput = z.infer<typeof AddMatchNoteSchema>;

export const TeamMentalitySchema = z.enum(['defensive', 'balanced', 'offensive', 'pressing', 'reactive']);
export const TeamDepthSchema = z.enum(['short', 'balanced', 'deep']);

export const CreateTeamSchema = z.object({
  name: z.string().min(1).max(120),
  city: z.string().max(120).optional(),
  field: z.string().max(120).optional(),
  category: z.string().max(120).optional(),
  coach: z.string().max(120).optional(),
  usualFormation: z.string().max(40).optional(),
  mentality: TeamMentalitySchema.optional(),
  styleOfPlay: z.string().max(200).optional(),
  notes: z.string().max(4000).optional(),
  squadDepth: TeamDepthSchema.optional(),
  averageAge: z.number().min(10).max(50).optional(),
  standoutPlayers: z.array(FlexibleEntityRefSchema).max(60).default([]),
  otherPlayers: z.array(FlexibleEntityRefSchema).max(200).default([]),
  relatedMatches: z.array(FlexibleEntityRefSchema).max(200).default([]),
  tags: z.array(z.string().max(50)).max(30).default([]),
});

export type CreateTeamInput = z.infer<typeof CreateTeamSchema>;

export const UpdateTeamSchema = CreateTeamSchema.partial();
export type UpdateTeamInput = z.infer<typeof UpdateTeamSchema>;

export const MatchPlayerParticipationSchema = z.object({
  player: FlexibleEntityRefSchema,
  team: FlexibleEntityRefSchema.optional(),
  minutesPlayed: z.number().int().min(0).max(150).optional(),
  rating: RatingScaleSchema.optional(),
  notes: z.string().max(2000).optional(),
});

export const CreateMatchSchema = z.object({
  date: z.string().datetime(),
  competition: z.string().min(1).max(120),
  venueType: z.enum(['home', 'away', 'neutral']).optional(),
  location: z.string().max(200).optional(),
  score: z.string().max(30).optional(),
  notes: z.string().max(4000).optional(),
  observations: z.string().max(4000).optional(),
  teams: z.array(FlexibleEntityRefSchema).max(10).default([]),
  standoutPlayers: z.array(FlexibleEntityRefSchema).max(60).default([]),
  players: z.array(MatchPlayerParticipationSchema).max(200).default([]),
  tags: z.array(z.string().max(50)).max(30).default([]),
});

export type CreateMatchInput = z.infer<typeof CreateMatchSchema>;

export const UpdateMatchSchema = CreateMatchSchema.partial();
export type UpdateMatchInput = z.infer<typeof UpdateMatchSchema>;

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
