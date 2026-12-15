import { demoPlacementDrives, initialDemoDriveRegistrations } from '@/data/mockDrivesData';
import { createId, loadStudentProfile } from '@/services/profileService';
import type { DriveRegistration, DriveRegistrationStatus, PlacementDrive } from '@/types/drives';
import type { EligibilityResult } from '@/types/placement';
import { evaluateDriveEligibility, isDeadlinePassed } from '@/utils/eligibilityEngine';

/**
 * Single source of truth for Campus Placement Drives and Student Registrations.
 * Persists student-specific drive registrations in localStorage (`placeiq_drive_registrations_v1`).
 * Designed for direct swap with Spring Boot REST APIs (`/api/student/drives`).
 */

const DRIVE_REGISTRATIONS_STORAGE_KEY = 'placeiq_drive_registrations_v1';

export function getAllPlacementDrives(): PlacementDrive[] {
  return demoPlacementDrives;
}

export function getPlacementDriveById(driveId: string): PlacementDrive | undefined {
  return demoPlacementDrives.find((d) => d.id === driveId);
}

export function checkDriveEligibility(drive: PlacementDrive): EligibilityResult {
  const profile = loadStudentProfile();
  return evaluateDriveEligibility(profile, drive.eligibility);
}

export function isDriveRegistrationOpen(drive: PlacementDrive): boolean {
  if (drive.status === 'Completed') return false;
  return !isDeadlinePassed(drive.registrationDeadline);
}

export function getDriveRegistrationStatus(
  drive: PlacementDrive,
  registration?: DriveRegistration,
): DriveRegistrationStatus | null {
  if (registration) return 'Registered';
  if (drive.status === 'Completed') return 'Drive Completed';
  if (isDeadlinePassed(drive.registrationDeadline)) return 'Registration Closed';
  return null;
}

function readAllRegistrationsFromStorage(): DriveRegistration[] {
  try {
    const raw = localStorage.getItem(DRIVE_REGISTRATIONS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DRIVE_REGISTRATIONS_STORAGE_KEY, JSON.stringify(initialDemoDriveRegistrations));
      return [...initialDemoDriveRegistrations];
    }
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as DriveRegistration[]) : [...initialDemoDriveRegistrations];
  } catch {
    return [...initialDemoDriveRegistrations];
  }
}

export function loadStudentDriveRegistrations(studentId?: string): DriveRegistration[] {
  const activeStudentId = studentId ?? loadStudentProfile().id;
  return readAllRegistrationsFromStorage().filter((r) => r.studentId === activeStudentId);
}

export function getRegistrationForDrive(driveId: string, studentId?: string): DriveRegistration | undefined {
  const activeStudentId = studentId ?? loadStudentProfile().id;
  return loadStudentDriveRegistrations(activeStudentId).find(
    (r) => r.studentId === activeStudentId && r.driveId === driveId,
  );
}

export interface DriveRegistrationOutcome {
  ok: boolean;
  registration?: DriveRegistration;
  error?: string;
}

export function registerStudentForDrive(driveId: string): DriveRegistrationOutcome {
  const profile = loadStudentProfile();
  const drive = getPlacementDriveById(driveId);

  if (!drive) {
    return { ok: false, error: 'Selected placement drive could not be found.' };
  }
  if (drive.status === 'Completed') {
    return { ok: false, error: 'Registration is closed because this campus drive has already completed.' };
  }
  if (isDeadlinePassed(drive.registrationDeadline)) {
    return { ok: false, error: `Registration closed on ${drive.registrationDeadline}.` };
  }

  const eligibility = evaluateDriveEligibility(profile, drive.eligibility);
  if (eligibility.status === 'Incomplete Profile') {
    return {
      ok: false,
      error: `Complete your My Profile details before registering: ${eligibility.missingFields.join(', ')}.`,
    };
  }
  if (eligibility.status === 'Not Eligible') {
    return {
      ok: false,
      error: eligibility.reasons[0] ?? 'You do not meet the academic eligibility criteria for this drive.',
    };
  }

  const allRegistrations = readAllRegistrationsFromStorage();
  const duplicate = allRegistrations.find((r) => r.studentId === profile.id && r.driveId === drive.id);
  if (duplicate) {
    return { ok: false, error: 'You are already registered for this placement drive.' };
  }

  const newRegistration: DriveRegistration = {
    id: createId('dreg'),
    studentId: profile.id,
    driveId: drive.id,
    companyId: drive.companyId,
    registeredAt: new Date().toISOString(),
    isDemoData: false,
  };

  try {
    localStorage.setItem(DRIVE_REGISTRATIONS_STORAGE_KEY, JSON.stringify([newRegistration, ...allRegistrations]));
  } catch {
    return { ok: false, error: 'Could not save your drive registration in browser storage.' };
  }

  return { ok: true, registration: newRegistration };
}
