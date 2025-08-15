// Import Prisma generated types
import type { 
  User as PrismaUser,
  Hackathon as PrismaHackathon,
  Team as PrismaTeam,
  TeamMember as PrismaTeamMember,
  Registration as PrismaRegistration,
  Submission as PrismaSubmission,
  Judge as PrismaJudge,
  Score as PrismaScore,
  Announcement as PrismaAnnouncement,
  ShortlistedCandidate as PrismaShortlistedCandidate,
  UserRole,
  HackathonMode,
  HackathonStatus,
  RegistrationStatus,
  AnnouncementPriority,
  ShortlistedCandidateStatus
} from '@prisma/client';

// Export Prisma types with additional computed fields
export type User = PrismaUser & {
  organizedHackathons?: Hackathon[];
  registrations?: Registration[];
  teamMemberships?: TeamMember[];
  ledTeams?: Team[];
  judgeAssignments?: Judge[];
  shortlistedCandidates?: ShortlistedCandidate[];
};

export type Hackathon = PrismaHackathon & {
  organizer?: User;
  teams?: Team[];
  registrations?: Registration[];
  submissions?: Submission[];
  judges?: Judge[];
  announcements?: Announcement[];
  shortlistedCandidates?: ShortlistedCandidate[];
};

export type Team = PrismaTeam & {
  hackathon?: Hackathon;
  leader?: User;
  members?: TeamMember[];
  registrations?: Registration[];
  submissions?: Submission[];
};

export type TeamMember = PrismaTeamMember & {
  team?: Team;
  user?: User;
};

export type Registration = PrismaRegistration & {
  hackathon?: Hackathon;
  user?: User;
  team?: Team;
};

export type Submission = PrismaSubmission & {
  hackathon?: Hackathon;
  team?: Team;
  scores?: Score[];
  averageScore?: number;
  rank?: number;
};

export type Judge = PrismaJudge & {
  hackathon?: Hackathon;
  user?: User;
  scores?: Score[];
};

export type Score = PrismaScore & {
  submission?: Submission;
  judge?: Judge;
};

export type Announcement = PrismaAnnouncement & {
  hackathon?: Hackathon;
};

export type ShortlistedCandidate = PrismaShortlistedCandidate & {
  hackathon?: Hackathon;
  user?: User;
};

// Export enums
export { 
  UserRole, 
  HackathonMode, 
  HackathonStatus, 
  RegistrationStatus, 
  AnnouncementPriority, 
  ShortlistedCandidateStatus 
};

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = any> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  error?: string;
}
