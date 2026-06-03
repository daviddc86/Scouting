export type Position =
  | 'GK'
  | 'CB'
  | 'RB'
  | 'LB'
  | 'CDM'
  | 'CM'
  | 'CAM'
  | 'RM'
  | 'LM'
  | 'CF'
  | 'SS';

export type Foot = 'right' | 'left' | 'both';
export type RatingScale = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type VenueType = 'home' | 'away' | 'neutral';

export type ProfileStatus = 'draft' | 'basic_report' | 'consent_pending' | 'authorized';
export type ReportType = 'basic_scouting' | 'full_profile' | 'comparison' | 'presentation';

export type RecommendationLevel = 'discard' | 'monitor' | 'interested' | 'priority' | 'sign_now';

export type EntityRef =
  | { kind: 'id'; id: string; label?: string }
  | { kind: 'external'; name: string };

export interface MatchNote {
  id: string;
  date: string;
  opponent: string;
  competition: string;
  venue: VenueType;
  minutesPlayed: number;
  rating: RatingScale;
  notes: string;
  videoLink?: string;
  scoutId: string;
}

export interface ScoutingRatings {
  ballControl: RatingScale;
  passing: RatingScale;
  shooting: RatingScale;
  dribbling: RatingScale;
  defending: RatingScale;
  heading: RatingScale;
  pace: RatingScale;
  stamina: RatingScale;
  strength: RatingScale;
  positioning: RatingScale;
  vision: RatingScale;
  workRate: RatingScale;
  leadership: RatingScale;
  attitude: RatingScale;
}

export interface ScoutingObservations {
  technicalNotes: string;
  tacticalNotes: string;
  physicalNotes: string;
  mentalNotes: string;
  freeNotes: string;
  strengths: string[];
  weaknesses: string[];
  ratings: Partial<ScoutingRatings>;
  matchesObserved: MatchNote[];
  overallPotential: RatingScale;
  recommendationLevel: RecommendationLevel;
}

export interface FamilyContext {
  parentBehaviorAtMatches?: string;
  parentBehaviorAtTraining?: string;
  familySupport?: 'none' | 'low' | 'medium' | 'high' | 'excessive';
  economicContextNotes?: string;
  residenceArea?: string;
  distanceToClubKm?: number;
  schoolOrStudies?: string;
  academicPerformanceNotes?: string;
  siblingsNotes?: string;
  playerPersonalityNotes?: string;
  additionalContextNotes?: string;
}

export interface ConsentRecord {
  id: string;
  profileId: string;
  requestedAt: string;
  requestedTo: string;
  requestedBy: string;
  consentToken: string;
  status: 'pending' | 'signed' | 'refused' | 'withdrawn';
  signedAt?: string;
  signedBy?: string;
  ipAddress?: string;
  consentTextVersion: string;
}

export interface PlayerMatchParticipation {
  match: EntityRef;
  team?: EntityRef;
  minutesPlayed?: number;
  rating?: RatingScale;
  notes?: string;
}

export interface PlayerProfile {
  id: string;
  tenantId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  status: ProfileStatus;
  alias?: string;
  knownName?: string;
  personalData?: {
    fullName: string;
    birthDate: string;
    nationality: string;
    contact?: string;
    photoUrl?: string;
  };
  currentClub?: EntityRef;
  previousTeams: EntityRef[];
  currentCategory: string;
  positions: Position[];
  dominantFoot: Foot;
  federativeLicense?: {
    number: string;
    federation: string;
    validUntil: string;
    extractedAt: string;
    confidence: number;
  };
  observations: ScoutingObservations;
  familyContext?: FamilyContext;
  relatedMatches: PlayerMatchParticipation[];
  videoLinks: Array<{
    id: string;
    url: string;
    title: string;
    addedAt: string;
    thumbnail?: string;
  }>;
  reports: Array<{
    id: string;
    type: ReportType;
    generatedAt: string;
    title: string;
    fileKey?: string;
  }>;
  consent?: ConsentRecord;
  tags: string[];
}

export interface TeamProfile {
  id: string;
  tenantId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  city?: string;
  field?: string;
  category?: string;
  coach?: string;
  usualFormation?: string;
  mentality?: 'defensive' | 'balanced' | 'offensive' | 'pressing' | 'reactive';
  styleOfPlay?: string;
  notes?: string;
  squadDepth?: 'short' | 'balanced' | 'deep';
  averageAge?: number;
  standoutPlayers: EntityRef[];
  otherPlayers: EntityRef[];
  relatedMatches: EntityRef[];
  tags: string[];
}

export interface MatchProfile {
  id: string;
  tenantId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  date: string;
  competition: string;
  venueType?: VenueType;
  location?: string;
  score?: string;
  notes?: string;
  observations?: string;
  teams: EntityRef[];
  standoutPlayers: EntityRef[];
  players: Array<{
    player: EntityRef;
    team?: EntityRef;
    minutesPlayed?: number;
    rating?: RatingScale;
    notes?: string;
  }>;
  tags: string[];
}

export interface ScoutAccount {
  id: string;
  email: string;
  name: string;
  role: 'scout' | 'head_scout' | 'admin';
  tenantId: string;
  createdAt: string;
}

export interface Tenant {
  id: string;
  name: string;
  type: 'club' | 'academy' | 'agency' | 'individual';
  plan: 'free' | 'starter' | 'pro' | 'club';
  createdAt: string;
}

export interface ApiResponse<T> {
  data: T;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface ReportGenerationRequest {
  profileId: string;
  type: ReportType;
  language: 'es' | 'en' | 'pt' | 'fr';
  format: 'pdf' | 'pptx' | 'json';
  templateId?: string;
  customInstructions?: string;
}

export interface ReportGenerationResult {
  reportId: string;
  title: string;
  content: string;
  fileKey?: string;
  generatedAt: string;
}
