import type {
  Application,
  Company,
  JobOpportunity,
  MonthlyTrend,
  PlacementDrive,
  StudentProfile,
} from '@/types';

/** Realistic mock data. Swap these imports for API calls once the Spring Boot backend exists. */

export const currentStudent: StudentProfile = {
  id: 'stu_2208',
  name: 'Ananya Reddy',
  rollNumber: '22BQ1A4217',
  branch: 'CSE (AI & ML)',
  cgpa: 8.4,
  graduationYear: 2027,
  profileCompletion: 78,
  skills: ['Java', 'Python', 'DSA', 'SQL', 'React', 'Spring Boot'],
};

export const companies: Company[] = [
  { id: 'c1', name: 'Amazon', sector: 'E-commerce & Cloud', location: 'Hyderabad', averagePackageLpa: 32, hiringRounds: 4 },
  { id: 'c2', name: 'Microsoft', sector: 'Software', location: 'Hyderabad', averagePackageLpa: 40, hiringRounds: 3 },
  { id: 'c3', name: 'Infosys', sector: 'IT Services', location: 'Mysuru', averagePackageLpa: 6.5, hiringRounds: 3 },
  { id: 'c4', name: 'Zoho', sector: 'SaaS', location: 'Chennai', averagePackageLpa: 12, hiringRounds: 3 },
  { id: 'c5', name: 'Flipkart', sector: 'E-commerce', location: 'Bengaluru', averagePackageLpa: 28, hiringRounds: 4 },
];

export const jobOpportunities: JobOpportunity[] = [
  { id: 'j1', companyId: 'c1', title: 'SDE Intern', type: 'Internship', ctcLpa: 1.2, minCgpa: 8.0, eligibleBranches: ['CSE', 'CSE (AI & ML)', 'IT'], deadline: '2026-12-18' },
  { id: 'j2', companyId: 'c2', title: 'Software Engineer', type: 'Full-time', ctcLpa: 40, minCgpa: 7.5, eligibleBranches: ['CSE', 'CSE (AI & ML)'], deadline: '2026-12-22' },
  { id: 'j3', companyId: 'c4', title: 'Member Technical Staff', type: 'Full-time', ctcLpa: 12, minCgpa: 7.0, eligibleBranches: ['CSE', 'CSE (AI & ML)', 'ECE', 'IT'], deadline: '2026-12-15' },
  { id: 'j4', companyId: 'c5', title: 'Backend Developer Intern', type: 'Internship', ctcLpa: 1.0, minCgpa: 8.5, eligibleBranches: ['CSE', 'CSE (AI & ML)'], deadline: '2026-12-28' },
  { id: 'j5', companyId: 'c3', title: 'Systems Engineer', type: 'Full-time', ctcLpa: 6.5, minCgpa: 6.5, eligibleBranches: ['CSE', 'CSE (AI & ML)', 'ECE', 'EEE', 'IT', 'Mechanical'], deadline: '2026-12-12' },
];

export const placementDrives: PlacementDrive[] = [
  { id: 'd1', companyName: 'Zoho', date: '2026-12-14', time: '09:30 AM', venue: 'Seminar Hall A', status: 'Upcoming' },
  { id: 'd2', companyName: 'Microsoft', date: '2026-12-18', time: '10:00 AM', venue: 'Auditorium', status: 'Upcoming' },
  { id: 'd3', companyName: 'Amazon', date: '2026-12-22', time: '09:00 AM', venue: 'CS Block, Lab 3', status: 'Upcoming' },
  { id: 'd4', companyName: 'Infosys', date: '2026-11-28', time: '02:00 PM', venue: 'Seminar Hall B', status: 'Completed' },
];

export const applications: Application[] = [
  { id: 'a1', jobTitle: 'Member Technical Staff', companyName: 'Zoho', appliedOn: '2026-11-30', status: 'Interview' },
  { id: 'a2', jobTitle: 'Systems Engineer', companyName: 'Infosys', appliedOn: '2026-11-18', status: 'Selected' },
  { id: 'a3', jobTitle: 'SDE Intern', companyName: 'Amazon', appliedOn: '2026-12-02', status: 'Shortlisted' },
  { id: 'a4', jobTitle: 'Software Engineer', companyName: 'Microsoft', appliedOn: '2026-12-04', status: 'Applied' },
  { id: 'a5', jobTitle: 'Backend Developer Intern', companyName: 'Flipkart', appliedOn: '2026-10-25', status: 'Rejected' },
];

export const monthlyTrend: MonthlyTrend[] = [
  { month: 'Aug', applications: 1, shortlisted: 0, selected: 0 },
  { month: 'Sep', applications: 2, shortlisted: 1, selected: 0 },
  { month: 'Oct', applications: 3, shortlisted: 1, selected: 0 },
  { month: 'Nov', applications: 4, shortlisted: 2, selected: 1 },
  { month: 'Dec', applications: 5, shortlisted: 3, selected: 1 },
];

export const branchPlacementRates = [
  { branch: 'CSE', rate: 92 },
  { branch: 'AI & ML', rate: 88 },
  { branch: 'IT', rate: 84 },
  { branch: 'ECE', rate: 71 },
  { branch: 'EEE', rate: 64 },
];
