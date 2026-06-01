// ============================================================
// SCOUTFLOW — Shared Domain Types
// ============================================================

// ---- Enums & Literals ----

export type Position =
  | 'GK'   // Portero
  | 'CB'   // Central
  | 'RB'   // Lateral derecho
  | 'LB'   // Lateral izquierdo
  | 'CDM'  // Mediocentro defensivo
  | 'CM'   // Mediocentro
  | 'CAM'  // Mediapunta
  | 'RM'   // Extremo derecho
  | 'LM'   // Extremo izquierdo
  | 'CF'   // Delantero centro
  | 'SS';  // Segundo delantero

export type Foot = 'right' | 'left' | 'both';

export type ProfileStatus =
  | 'draft'            // Notas privadas del ojeador
  | 'basic_report'     // Informe futbolístico exportable (sin datos sensibles)
  | 'consent_pending'  // Solicitud enviada al club
  | 'authorized';      // Acceso completo autorizado

export type ReportType =
  | 'basic_scouting'   // Solo observación futbolística
  | 'full_profile'     // Perfil completo con contexto
  | 'comparison'       // Comparativa entre jugadores
  | 'presentation';    // Carta de presentación para un club

export type RatingScale = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

// ---- Match Observation ----

export interface MatchNote {
  id: string;
  date: string;          // ISO date string
  opponent: string;
  competition: string;
  venue: 'home' | 'away' | 'neutral';
  minutesPlayed: number;
  rating: RatingScale;
  notes: string;
  videoLink?: string;    // YouTube / Vimeo / Streamable URL
  scoutId: string;
}

// ---- Scouting Ratings ----

export interface ScoutingRatings {
  // Technical
  ballControl: RatingScale;
  passing: RatingScale;
  shooting: RatingScale;
  dribbling: RatingScale;
  defending: RatingScale;
  heading: RatingScale;
  // Physical
  pace: RatingScale;
  stamina: RatingScale;
  strength: RatingScale;
  // Mental
  positioning: RatingScale;
  vision: RatingScale;
  workRate: RatingScale;
  leadership: RatingScale;
  attitude: RatingScale;
}

// ---- Scout Observations (always available, no legal restriction) ----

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
  recommendationLevel: 'discard' | 'monitor' | 'interested' | 'priority' | 'sign_now';
}

// ---- Family Context (only when authorized) ----

export interface FamilyContext {
  // Perceived by the scout — observational, not extracted from documents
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

// ---- Authorization / Consent ----

export interface ConsentRecord {
  id: string;
  profileId: string;
  requestedAt: string;       // ISO date
  requestedTo: string;       // email of club representative
  requestedBy: string;       // scoutId
  consentToken: string;      // unique UUID for the consent link
  status: 'pending' | 'signed' | 'refused' | 'withdrawn';
  signedAt?: string;
  signedBy?: string;
  ipAddress?: string;
  consentTextVersion: string; // version of the legal text shown
}

// ---- Core Player Profile ----

export interface PlayerProfile {
  id: string;
  tenantId: string;            // club or individual scout account
  createdBy: string;           // scoutId
  createdAt: string;
  updatedAt: string;
  status: ProfileStatus;

  // Basic identity — available in all states
  alias?: string;              // "El 9 del Betis Juvenil" — before knowing real name
  knownName?: string;          // Name the scout uses before authorization

  // Personal data — only in 'authorized' status
  personalData?: {
    fullName: string;
    birthDate: string;
    nationality: string;
    contact?: string;
    photoUrl?: string;
  };

  // Sporting data — always available
  currentClub: string;
  currentCategory: string;     // "3ª RFEF", "Cadete A", "Regional Preferente"...
  positions: Position[];
  dominantFoot: Foot;

  // Federative license — populated by OCR module
  federativeLicense?: {
    number: string;
    federation: string;
    validUntil: string;
    extractedAt: string;
    confidence: number;        // 0-1 OCR confidence score
  };

  // Core scouting content — always available
  observations: ScoutingObservations;

  // Family context — only in 'authorized' status
  familyContext?: FamilyContext;

  // Media — links only, no file storage
  videoLinks: Array<{
    id: string;
    url: string;
    title: string;
    addedAt: string;
    thumbnail?: string;
  }>;

  // Generated reports
  reports: Array<{
    id: string;
    type: ReportType;
    generatedAt: string;
    title: string;
    fileKey?: string;
  }>;

  // Consent
  consent?: ConsentRecord;

  // Tags for search/filter
  tags: string[];
}

// ---- Tenant / Account ----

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
  name: string;              // club or agency name
  type: 'club' | 'academy' | 'agency' | 'individual';
  plan: 'free' | 'starter' | 'pro' | 'club';
  createdAt: string;
}

// ---- API Response wrappers ----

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

// ---- Report generation ----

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
  content: string;       // markdown content from LLM
  fileKey?: string;      // S3 key if exported
  generatedAt: string;
}
