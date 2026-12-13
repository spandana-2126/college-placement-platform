import { initialStudentProfile } from '@/data/mockProfile';
import type {
  AcademicInfo,
  PersonalInfo,
  ProfileCompletionBreakdown,
  SocialProfiles,
  StudentFullProfile,
} from '@/types/profile';

/**
 * Centralized Student Profile repository.
 * Currently persisted in localStorage; replace loadProfile / saveProfile internals
 * with fetch/axios calls to `/api/student/profile` when connecting Spring Boot.
 */

const STORAGE_KEY = 'placeiq_student_profile_v1';

export function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function loadStudentProfile(): StudentFullProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialStudentProfile));
      return structuredClone(initialStudentProfile);
    }
    const parsed = JSON.parse(raw) as Partial<StudentFullProfile>;
    return {
      ...structuredClone(initialStudentProfile),
      ...parsed,
      personal: { ...initialStudentProfile.personal, ...(parsed.personal ?? {}) },
      academic: { ...initialStudentProfile.academic, ...(parsed.academic ?? {}) },
      social: {
        ...initialStudentProfile.social,
        ...(parsed.social ?? {}),
        otherLinks: Array.isArray(parsed.social?.otherLinks) ? parsed.social.otherLinks : [],
      },
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      experiences: Array.isArray(parsed.experiences) ? parsed.experiences : [],
      certifications: Array.isArray(parsed.certifications) ? parsed.certifications : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      uploadedResume: parsed.uploadedResume ?? null,
    };
  } catch {
    return structuredClone(initialStudentProfile);
  }
}

export function saveStudentProfile(profile: StudentFullProfile): StudentFullProfile {
  const next: StudentFullProfile = {
    ...profile,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function isValidUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/[^\d]/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function validatePersonalInfo(personal: PersonalInfo): Partial<Record<keyof PersonalInfo, string>> {
  const errors: Partial<Record<keyof PersonalInfo, string>> = {};
  if (!personal.fullName.trim()) errors.fullName = 'Full name is required.';
  if (!personal.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(personal.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!personal.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!isValidPhone(personal.phone)) {
    errors.phone = 'Enter a valid 10–15 digit phone number.';
  }
  if (!personal.city.trim()) errors.city = 'City is required.';
  if (!personal.country.trim()) errors.country = 'Country is required.';
  return errors;
}

export function validateAcademicInfo(academic: AcademicInfo): Partial<Record<keyof AcademicInfo, string>> {
  const errors: Partial<Record<keyof AcademicInfo, string>> = {};
  if (!academic.collegeName.trim()) errors.collegeName = 'College name is required.';
  if (!academic.universityName.trim()) errors.universityName = 'University name is required.';
  if (!academic.rollNumber.trim()) errors.rollNumber = 'Roll / Registration number is required.';
  if (!academic.degree.trim()) errors.degree = 'Degree is required.';

  if (!Number.isFinite(academic.currentYear) || academic.currentYear < 1 || academic.currentYear > 6) {
    errors.currentYear = 'Enter a year between 1 and 6.';
  }
  if (!Number.isFinite(academic.currentSemester) || academic.currentSemester < 1 || academic.currentSemester > 12) {
    errors.currentSemester = 'Enter a semester between 1 and 12.';
  }
  if (!Number.isFinite(academic.graduationYear) || academic.graduationYear < 2020 || academic.graduationYear > 2035) {
    errors.graduationYear = 'Enter a valid graduation year (2020–2035).';
  }
  if (!Number.isFinite(academic.cgpa) || academic.cgpa < 0 || academic.cgpa > 10) {
    errors.cgpa = 'CGPA must be between 0.0 and 10.0.';
  }
  if (!Number.isFinite(academic.tenthPercentage) || academic.tenthPercentage < 0 || academic.tenthPercentage > 100) {
    errors.tenthPercentage = '10th percentage must be between 0 and 100.';
  }
  if (
    !Number.isFinite(academic.intermediatePercentage) ||
    academic.intermediatePercentage < 0 ||
    academic.intermediatePercentage > 100
  ) {
    errors.intermediatePercentage = 'Percentage must be between 0 and 100.';
  }
  if (!Number.isInteger(academic.activeBacklogs) || academic.activeBacklogs < 0 || academic.activeBacklogs > 30) {
    errors.activeBacklogs = 'Active backlogs must be a whole number (0 or more).';
  }
  return errors;
}

export function validateSocialProfiles(social: SocialProfiles): {
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  otherLinks: Record<string, string>;
} {
  const otherLinks: Record<string, string> = {};
  for (const link of social.otherLinks) {
    if (!link.label.trim()) {
      otherLinks[link.id] = 'Label is required.';
    } else if (!link.url.trim() || !isValidUrl(link.url)) {
      otherLinks[link.id] = 'Enter a valid http:// or https:// URL.';
    }
  }

  return {
    linkedinUrl: isValidUrl(social.linkedinUrl) ? undefined : 'Enter a valid LinkedIn URL (https://...).',
    githubUrl: isValidUrl(social.githubUrl) ? undefined : 'Enter a valid GitHub URL (https://...).',
    portfolioUrl: isValidUrl(social.portfolioUrl) ? undefined : 'Enter a valid Portfolio URL (https://...).',
    otherLinks,
  };
}

export function calculateProfileCompletion(profile: StudentFullProfile): ProfileCompletionBreakdown {
  const checks: Array<{ ok: boolean; hint: string }> = [
    { ok: Boolean(profile.personal.fullName.trim() && isValidEmail(profile.personal.email)), hint: 'Basic personal info' },
    { ok: Boolean(isValidPhone(profile.personal.phone) && profile.personal.city.trim()), hint: 'Contact & location' },
    { ok: Boolean(profile.personal.dateOfBirth && profile.personal.currentAddress.trim()), hint: 'DOB & current address' },
    { ok: Boolean(profile.personal.profilePictureDataUrl), hint: 'Profile picture' },
    {
      ok: Boolean(
        profile.academic.collegeName.trim() &&
          profile.academic.rollNumber.trim() &&
          profile.academic.degree.trim() &&
          profile.academic.cgpa > 0,
      ),
      hint: 'College & CGPA details',
    },
    {
      ok: Boolean(profile.academic.tenthPercentage > 0 && profile.academic.intermediatePercentage > 0),
      hint: '10th & Intermediate scores',
    },
    { ok: profile.skills.length >= 3, hint: 'At least 3 technical skills' },
    { ok: profile.projects.length >= 1, hint: 'At least 1 project' },
    { ok: profile.experiences.length >= 1, hint: 'Internship or work experience' },
    { ok: profile.certifications.length >= 1 || profile.achievements.length >= 1, hint: 'Certifications or achievements' },
    { ok: Boolean(profile.social.linkedinUrl.trim() && profile.social.githubUrl.trim()), hint: 'LinkedIn & GitHub URLs' },
    { ok: Boolean(profile.uploadedResume), hint: 'Uploaded PDF resume' },
  ];

  const completedChecks = checks.filter((c) => c.ok).length;
  const totalChecks = checks.length;
  const percentage = Math.round((completedChecks / totalChecks) * 100);
  const missingHighlights = checks.filter((c) => !c.ok).map((c) => c.hint);

  return { percentage, completedChecks, totalChecks, missingHighlights };
}
