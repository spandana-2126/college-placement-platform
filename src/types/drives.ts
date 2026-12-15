import type { Branch, DriveStatus } from './index';

export type { DriveStatus };

export type DriveMode = 'On-campus' | 'Online';

export type DriveRegistrationStatus = 'Registered' | 'Registration Closed' | 'Drive Completed';

export interface DriveSelectionRound {
  order: number;
  title: string;
  description: string;
}

export interface DriveEligibilityCriteria {
  minCgpa: number;
  eligibleBranches: Branch[];
  eligibleGraduationYears: number[];
  maxActiveBacklogs: number;
  allowBacklogHistory: boolean;
  minTenthPercentage?: number;
  minIntermediatePercentage?: number;
  otherRequirements?: string[];
}

export interface PlacementDrive {
  id: string;
  companyId: string;
  jobRole: string;
  employmentType: 'Full-time' | 'Internship';
  ctcPackage: string;
  jobLocation: string;
  mode: DriveMode;
  venueOrPlatform: string;
  driveDate: string;
  reportingTime: string;
  registrationOpeningDate: string;
  registrationDeadline: string;
  postedAt: string;
  status: DriveStatus;
  shortOverview: string;
  jobDescription: string;
  responsibilities: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  eligibility: DriveEligibilityCriteria;
  selectionProcess: DriveSelectionRound[];
  instructions: string[];
  isDemoData: true;
}

export interface DriveRegistration {
  id: string;
  studentId: string;
  driveId: string;
  companyId: string;
  registeredAt: string;
  isDemoData: boolean;
}
