/** Domain types shared across the app. These mirror the future Spring Boot DTOs. */

export type UserRole = 'student' | 'tpo' | 'admin';

export type Branch = 'CSE' | 'CSE (AI & ML)' | 'ECE' | 'EEE' | 'IT' | 'Mechanical' | 'Civil';

export type ApplicationStatus = 'Applied' | 'Shortlisted' | 'Interview' | 'Selected' | 'Rejected';

export type DriveStatus = 'Upcoming' | 'Ongoing' | 'Completed';

export interface StudentProfile {
  id: string;
  name: string;
  rollNumber: string;
  branch: Branch;
  cgpa: number;
  graduationYear: number;
  profileCompletion: number;
  skills: string[];
}

export interface Company {
  id: string;
  name: string;
  sector: string;
  location: string;
  averagePackageLpa: number;
  hiringRounds: number;
}

export interface JobOpportunity {
  id: string;
  companyId: string;
  title: string;
  type: 'Full-time' | 'Internship';
  ctcLpa: number;
  minCgpa: number;
  eligibleBranches: Branch[];
  deadline: string;
}

export interface PlacementDrive {
  id: string;
  companyName: string;
  date: string;
  time: string;
  venue: string;
  status: DriveStatus;
}

export interface Application {
  id: string;
  jobTitle: string;
  companyName: string;
  appliedOn: string;
  status: ApplicationStatus;
}

export interface MonthlyTrend {
  month: string;
  applications: number;
  shortlisted: number;
  selected: number;
}

export interface NavItem {
  label: string;
  to: string;
  icon: import('lucide-react').LucideIcon;
}
