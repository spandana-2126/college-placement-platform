import {
  demoCompanies,
  demoInterviews,
  demoJobOpportunities,
  initialDemoApplications,
  initialDemoOffers,
} from '@/data/mockPlacementData';
import { createId, loadStudentProfile } from '@/services/profileService';
import type { ApplicationTimelineState } from '@/types/applications';
import type {
  CompanyDirectoryItem,
  JobOpportunityDetail,
  OfferStatus,
  StudentApplication,
  StudentApplicationStatus,
  StudentInterview,
  StudentOffer,
} from '@/types/placement';
import { evaluateEligibility, isDeadlinePassed } from '@/utils/eligibilityEngine';

/**
 * Single source of truth for Companies, Job Opportunities, Applications, Interviews,
 * and Offers. Student application and offer updates persist in localStorage so the
 * Job Opportunities Apply action and Placement Details share live state across refreshes.
 * Replace storage calls with Spring Boot REST API requests when backend is ready.
 */

const APPLICATIONS_STORAGE_KEY = 'placeiq_student_applications_v1';
const OFFERS_STORAGE_KEY = 'placeiq_student_offers_v1';

// --- Companies Directory (read-only demonstration data) ---

export function getAllCompanies(): CompanyDirectoryItem[] {
  return demoCompanies;
}

export function getCompanyById(companyId: string): CompanyDirectoryItem | undefined {
  return demoCompanies.find((c) => c.id === companyId);
}

// --- Job Opportunities ---

export function getAllJobOpportunities(): JobOpportunityDetail[] {
  return demoJobOpportunities;
}

export function getJobOpportunityById(jobId: string): JobOpportunityDetail | undefined {
  return demoJobOpportunities.find((j) => j.id === jobId);
}

// --- Student Applications (single source of truth) ---

export function loadStudentApplications(studentId?: string): StudentApplication[] {
  const activeStudentId = studentId ?? loadStudentProfile().id;
  try {
    const raw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(initialDemoApplications));
      return initialDemoApplications.filter((a) => a.studentId === activeStudentId);
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return initialDemoApplications.filter((a) => a.studentId === activeStudentId);
    }
    return (parsed as StudentApplication[]).filter((a) => a.studentId === activeStudentId);
  } catch {
    return initialDemoApplications.filter((a) => a.studentId === activeStudentId);
  }
}

function saveAllApplications(all: StudentApplication[]): void {
  localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(all));
}

export function getApplicationForJob(jobId: string, studentId?: string): StudentApplication | undefined {
  const activeStudentId = studentId ?? loadStudentProfile().id;
  const apps = loadStudentApplications(activeStudentId);
  return apps.find((a) => a.studentId === activeStudentId && a.jobId === jobId && a.status !== 'Withdrawn');
}

export function getStudentApplicationById(applicationId: string, studentId?: string): StudentApplication | undefined {
  const activeStudentId = studentId ?? loadStudentProfile().id;
  const apps = loadStudentApplications(activeStudentId);
  return apps.find((a) => a.studentId === activeStudentId && a.id === applicationId);
}

/**
 * Administrative update hook reserved for future TPO/Admin module integration.
 * Allows updating current stage, completed/skipped stages, remarks, and final outcome.
 */
export function updateApplicationProgressByTpo(
  applicationId: string,
  update: {
    status: StudentApplicationStatus;
    timelineState: ApplicationTimelineState;
    notes?: string;
  },
): StudentApplication | undefined {
  let allApps: StudentApplication[] = [];
  try {
    const raw = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : initialDemoApplications;
    allApps = Array.isArray(parsed) ? (parsed as StudentApplication[]) : [...initialDemoApplications];
  } catch {
    allApps = [...initialDemoApplications];
  }

  let updatedRecord: StudentApplication | undefined;
  const nextAll = allApps.map((app) => {
    if (app.id !== applicationId) return app;
    updatedRecord = {
      ...app,
      status: update.status,
      notes: update.notes ?? app.notes,
      timelineState: {
        ...(app.timelineState ?? {}),
        ...update.timelineState,
      },
    };
    return updatedRecord;
  });

  if (updatedRecord) {
    saveAllApplications(nextAll);
  }
  return updatedRecord;
}

export interface SubmitApplicationOutcome {
  ok: boolean;
  application?: StudentApplication;
  error?: string;
}

export function submitJobApplication(jobId: string): SubmitApplicationOutcome {
  const profile = loadStudentProfile();
  const job = getJobOpportunityById(jobId);

  if (!job) {
    return { ok: false, error: 'Selected job opportunity could not be found.' };
  }
  if (isDeadlinePassed(job.deadline)) {
    return { ok: false, error: `The application deadline (${job.deadline}) has passed.` };
  }

  const eligibility = evaluateEligibility(profile, job);
  if (eligibility.status === 'Incomplete Profile') {
    return {
      ok: false,
      error: `Complete your profile before applying: ${eligibility.missingFields.join(', ')}.`,
    };
  }
  if (eligibility.status === 'Not Eligible') {
    return {
      ok: false,
      error: eligibility.reasons[0] ?? 'You do not meet the academic eligibility criteria for this role.',
    };
  }

  const existing = loadStudentApplications(profile.id);
  const duplicate = existing.find((a) => a.jobId === job.id && a.status !== 'Withdrawn');
  if (duplicate) {
    return { ok: false, error: 'You have already applied for this opportunity.' };
  }

  const appliedAt = new Date().toISOString();
  const newApplication: StudentApplication = {
    id: createId('app'),
    studentId: profile.id,
    companyId: job.companyId,
    jobId: job.id,
    appliedAt,
    status: 'Applied',
    isDemoData: false,
    notes: 'Submitted via PlaceIQ Student Portal (stored locally in browser for frontend preview).',
    timelineState: {
      completedStageIds: ['applied'],
      stageDetails: {
        applied: {
          timestamp: appliedAt,
          remarks: 'Application and saved student profile submitted.',
        },
      },
    },
  };

  saveAllApplications([newApplication, ...existing]);
  return { ok: true, application: newApplication };
}

export function withdrawApplication(applicationId: string): StudentApplication[] {
  const profile = loadStudentProfile();
  const existing = loadStudentApplications(profile.id);
  const updated = existing.map((app) =>
    app.id === applicationId ? { ...app, status: 'Withdrawn' as const } : app,
  );
  saveAllApplications(updated);
  return updated;
}

// --- Student Interviews (scoped strictly to the logged-in student's applications) ---

export function getStudentInterviews(studentId?: string): StudentInterview[] {
  const activeStudentId = studentId ?? loadStudentProfile().id;
  const studentApps = loadStudentApplications(activeStudentId);
  const appIds = new Set(studentApps.map((a) => a.id));
  return demoInterviews.filter((iv) => iv.studentId === activeStudentId && appIds.has(iv.applicationId));
}

// --- Student Offers (scoped strictly to applications in offer/selected stage) ---

export function loadStudentOffers(studentId?: string): StudentOffer[] {
  const activeStudentId = studentId ?? loadStudentProfile().id;
  const studentApps = loadStudentApplications(activeStudentId);
  const offerEligibleAppIds = new Set(
    studentApps
      .filter((a) => a.status === 'Offer Received' || a.status === 'Selected')
      .map((a) => a.id),
  );

  let stored: StudentOffer[];
  try {
    const raw = localStorage.getItem(OFFERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(OFFERS_STORAGE_KEY, JSON.stringify(initialDemoOffers));
      stored = initialDemoOffers;
    } else {
      const parsed = JSON.parse(raw) as unknown;
      stored = Array.isArray(parsed) ? (parsed as StudentOffer[]) : initialDemoOffers;
    }
  } catch {
    stored = initialDemoOffers;
  }

  return stored.filter((o) => o.studentId === activeStudentId && offerEligibleAppIds.has(o.applicationId));
}

export function updateOfferStatus(offerId: string, status: Extract<OfferStatus, 'Accepted' | 'Declined'>): StudentOffer[] {
  const activeStudentId = loadStudentProfile().id;
  let allStored: StudentOffer[] = initialDemoOffers;
  try {
    const raw = localStorage.getItem(OFFERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) allStored = parsed as StudentOffer[];
    }
  } catch {
    allStored = initialDemoOffers;
  }

  const next = allStored.map((offer) =>
    offer.id === offerId && offer.studentId === activeStudentId ? { ...offer, status } : offer,
  );
  localStorage.setItem(OFFERS_STORAGE_KEY, JSON.stringify(next));
  return loadStudentOffers(activeStudentId);
}
