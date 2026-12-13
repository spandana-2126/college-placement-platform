import type { Branch } from './index';

export type GenderOption = 'Female' | 'Male' | 'Non-binary' | 'Prefer not to say' | '';

export type SkillCategory =
  | 'Programming Languages'
  | 'Frameworks and Libraries'
  | 'Databases'
  | 'Development Tools'
  | 'Core Computer Science Subjects'
  | 'Soft Skills';

export type SkillProficiency = 'Beginner' | 'Intermediate' | 'Advanced';

export type ProjectStatus = 'Completed' | 'In Progress' | 'Planned';

export type EmploymentType = 'Internship' | 'Full-time' | 'Part-time' | 'Freelance';

export type AchievementCategory =
  | 'Hackathons'
  | 'Technical competitions'
  | 'Awards'
  | 'Academic achievements'
  | 'Other relevant accomplishments';

export interface UploadedFileMeta {
  fileId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
}

export interface PersonalInfo {
  profilePictureDataUrl: string | null;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: GenderOption;
  currentAddress: string;
  city: string;
  state: string;
  country: string;
}

export interface AcademicInfo {
  collegeName: string;
  universityName: string;
  rollNumber: string;
  branch: Branch;
  degree: string;
  currentYear: number;
  currentSemester: number;
  graduationYear: number;
  cgpa: number;
  tenthPercentage: number;
  intermediatePercentage: number;
  activeBacklogs: number;
  historyOfBacklogs: 'No' | 'Yes';
}

export interface SkillEntry {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: SkillProficiency;
}

export interface ProjectEntry {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  githubUrl: string;
  liveUrl: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
}

export interface ExperienceEntry {
  id: string;
  companyName: string;
  role: string;
  employmentType: EmploymentType;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  description: string;
  technologies: string[];
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  credentialId: string;
  credentialUrl: string;
  certificateFile: UploadedFileMeta | null;
}

export interface AchievementEntry {
  id: string;
  title: string;
  category: AchievementCategory;
  date: string;
  issuerOrEvent: string;
  description: string;
}

export interface OtherSocialLink {
  id: string;
  label: string;
  url: string;
}

export interface SocialProfiles {
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  otherLinks: OtherSocialLink[];
}

export interface StudentFullProfile {
  id: string;
  personal: PersonalInfo;
  academic: AcademicInfo;
  skills: SkillEntry[];
  projects: ProjectEntry[];
  experiences: ExperienceEntry[];
  certifications: CertificationEntry[];
  achievements: AchievementEntry[];
  uploadedResume: UploadedFileMeta | null;
  social: SocialProfiles;
  updatedAt: string;
}

export interface ProfileCompletionBreakdown {
  percentage: number;
  completedChecks: number;
  totalChecks: number;
  missingHighlights: string[];
}
