import type { Branch } from './index';
import type { ApplicationTimelineState } from './applications';

export type JobWorkMode = 'On-site' | 'Hybrid' | 'Remote';
export type JobType = 'Internship' | 'Full-time';

export interface CompanyRecruitmentHistoryItem {
  year: number;
  rolesHired: string[];
  summary: string;
}

export interface CompanyDirectoryItem {
  id: string;
  name: string;
  logoInitials: string;
  logoBgClass: string;
  industry: string;
  headquarters: string;
  shortDescription: string;
  about: string;
  website: string;
  companySize: string;
  locations: string[];
  recruitmentHistory?: CompanyRecruitmentHistoryItem[];
  isDemoData: true;
}

export interface JobOpportunityDetail {
  id: string;
  companyId: string;
  title: string;
  type: JobType;
  location: string;
  workMode: JobWorkMode;
  compensationLabel: string;
  ctcLpa: number;
  shortDescription: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  academicQualifications: string;
  minCgpa: number;
  maxActiveBacklogs: number;
  allowBacklogHistory: boolean;
  eligibleGraduationYears: number[];
  eligibleBranches: Branch[];
  openingDate: string;
  deadline: string;
  postedAt: string;
}

export type EligibilityStatus = 'Eligible' | 'Not Eligible' | 'Incomplete Profile';

export interface EligibilityCriterionCheck {
  label: string;
  required: string;
  actual: string;
  passed: boolean | null;
}

export interface EligibilityResult {
  status: EligibilityStatus;
  reasons: string[];
  missingFields: string[];
  checks: EligibilityCriterionCheck[];
}

export interface SkillMatchResult {
  matchedRequired: string[];
  missingRequired: string[];
  matchedPreferred: string[];
  missingPreferred: string[];
  matchPercentage: number;
}

export type StudentApplicationStatus =
  | 'Applied'
  | 'Under Review'
  | 'Shortlisted'
  | 'Rejected'
  | 'Interview in Progress'
  | 'Selected'
  | 'Offer Received'
  | 'Withdrawn';

export interface StudentApplication {
  id: string;
  studentId: string;
  companyId: string;
  jobId: string;
  appliedAt: string;
  status: StudentApplicationStatus;
  isDemoData: boolean;
  notes?: string;
  timelineState?: ApplicationTimelineState;
}

export type InterviewRound =
  | 'Online Assessment'
  | 'Technical Interview 1'
  | 'Technical Interview 2'
  | 'Managerial Interview'
  | 'HR Interview';

export type InterviewMode = 'Online' | 'Offline';
export type InterviewStatus = 'Scheduled' | 'Completed' | 'Cancelled';
export type InterviewResult = 'Pending' | 'Cleared' | 'Not Cleared';

export interface StudentInterview {
  id: string;
  applicationId: string;
  studentId: string;
  companyId: string;
  jobId: string;
  round: InterviewRound;
  scheduledAt: string;
  mode: InterviewMode;
  venueOrLink: string;
  status: InterviewStatus;
  result?: InterviewResult;
  feedback?: string;
  isDemoData: true;
}

export type OfferStatus = 'Received' | 'Accepted' | 'Declined' | 'Expired';

export interface StudentOffer {
  id: string;
  applicationId: string;
  studentId: string;
  companyId: string;
  jobId: string;
  roleTitle: string;
  offeredCtc: string;
  offerDate: string;
  status: OfferStatus;
  acceptanceNote?: string;
  isDemoData: true;
}
