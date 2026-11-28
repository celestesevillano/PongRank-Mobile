export type Gender = 'FEMALE' | 'MALE' | 'PREFER_NOT_TO_SAY';

export type PlayerResponse = {
  id: number;
  name: string;
  email: string;
  username?: string | null;
  birthDate?: string | null;
  gender?: Gender | null;
  whatsapp: string | null;
  shareContact: boolean;
  categoryFdptm: string | null;
  federatedDeclared: boolean;
  ratingGlicko: number;
  ratingDeviation: number;
  volatility: number;
  role: string;
  status: string;
};

export type AuthResponse = {
  token: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  player: PlayerResponse;
};

export type CommunityStatus = 'ACTIVE' | 'ARCHIVED' | 'DELETED';

export type CommunityResponse = {
  id: number;
  name: string;
  description: string | null;
  communityType: 'UNIVERSITY' | 'SCHOOL' | 'PUBLIC_PARK' | 'PLAY_GROUP' | 'OTHER';
  customLabel?: string | null;
  memberCount: number;
  status?: CommunityStatus;
};

export type Page<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

export type PageParams = { page?: number; size?: number };

export type PlayerSummary = {
  id: number;
  name: string;
  username?: string | null;
  ratingGlicko: number;
  categoryFdptm: string | null;
  federatedDeclared: boolean | null;
  whatsapp: string | null;
};

export type MatchStatus = string;

export type MatchResponse = {
  id: number;
  player1: PlayerSummary;
  player2: PlayerSummary | null;
  communityId: number | null;
  communityName: string | null;
  tournamentId: number | null;
  tournamentName: string | null;
  format: 'BO3' | 'BO5' | 'BO7';
  matchType: 'FRIEND' | 'COMMUNITY' | 'LOCATION' | 'TOURNAMENT';
  status: MatchStatus;
  latitude: number | null;
  longitude: number | null;
  scoreSummary: string | null;
  winnerId: number | null;
  ratingDeltaP1: number | null;
  ratingDeltaP2: number | null;
  createdAt: string;
  scheduledAt?: string | null;
  confirmedAt: string | null;
};

export type RankingEntry = {
  position: number;
  playerId: number;
  playerName: string;
  ratingGlicko: number;
  ratingDeviation: number;
};

export type TrainingSessionResponse = {
  id: number;
  player: PlayerSummary;
  swingVelocityMax: number;
  postureScore: number;
  kneeFlexionAngle: number | null;
  shoulderRotationAngle: number | null;
  durationSeconds: number;
  createdAt: string;
  newPersonalBest: boolean;
};

export type CoachInsightsResponse = {
  summary: string;
  tips: string[];
  focusArea: string | null;
  /** 'ai' cuando lo generó el modelo de lenguaje, 'rules' cuando se usó el motor de reglas de respaldo. */
  generatedBy: 'ai' | 'rules';
  lastSessionAt: string;
};

export type MatchSet = {
  id: number;
  setNumber: number;
  scorePlayer1: number;
  scorePlayer2: number;
  winnerPlayerNumber: 1 | 2;
};

export type MatchDetail = MatchResponse & {
  disputeReason: string | null;
  sets: MatchSet[];
};

export type SetScore = { setNumber: number; scorePlayer1: number; scorePlayer2: number };

export type MembershipPlan = 'FREEMIUM' | 'BASIC' | 'PRO' | 'ENTERPRISE';

export type MyPlanResponse = {
  plan: MembershipPlan;
  /** null en el plan gratuito */
  endDate: string | null;
  coachAccess: boolean;
  canCreateClub: boolean;
  maxCommunitiesCreated: number;
  maxCommunitiesTotal: number;
  maxClubsTotal: number;
  maxSpaces?: number;
  usedSpaces?: number;
};

export type PaymentPreference = { initPoint: string; preferenceId: string };
