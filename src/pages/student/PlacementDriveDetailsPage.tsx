import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  ListChecks,
  MapPin,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { CompanyLogo } from '@/components/placement/CompanyLogo';
import { ConfirmDialog } from '@/components/profile/ConfirmDialog';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { formatDate } from '@/lib/format';
import { driveStatusTone } from '@/lib/status';
import {
  getPlacementDriveById,
  getRegistrationForDrive,
  isDriveRegistrationOpen,
  registerStudentForDrive,
} from '@/services/driveService';
import { getCompanyById } from '@/services/placementService';
import { loadStudentProfile } from '@/services/profileService';
import type { DriveRegistration } from '@/types/drives';
import type { EligibilityStatus } from '@/types/placement';
import { evaluateDriveEligibility, isDeadlinePassed } from '@/utils/eligibilityEngine';

const eligibilityTone: Record<EligibilityStatus, BadgeTone> = {
  Eligible: 'green',
  'Not Eligible': 'red',
  'Incomplete Profile': 'amber',
};

export function PlacementDriveDetailsPage() {
  const { driveId } = useParams<{ driveId: string }>();
  const profile = useMemo(() => loadStudentProfile(), []);
  const drive = driveId ? getPlacementDriveById(driveId) : undefined;
  const company = drive ? getCompanyById(drive.companyId) : undefined;

  const [registration, setRegistration] = useState<DriveRegistration | undefined>(() =>
    drive ? getRegistrationForDrive(drive.id, profile.id) : undefined,
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    setRegistration(drive ? getRegistrationForDrive(drive.id, profile.id) : undefined);
    setConfirmOpen(false);
    setFeedback(null);
  }, [drive?.id, profile.id]);

  const eligibility = useMemo(
    () => (drive ? evaluateDriveEligibility(profile, drive.eligibility) : null),
    [profile, drive],
  );

  if (!drive || !eligibility) {
    return (
      <Card className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
          <CalendarDays size={22} />
        </div>
        <h1 className="mt-4 text-lg font-semibold text-navy-900">Placement drive not found</h1>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          This campus drive record could not be found.
        </p>
        <Link to="/student/drives" className="mt-5">
          <Button variant="secondary" size="sm">
            <ArrowLeft size={14} /> Back to Placement Drives
          </Button>
        </Link>
      </Card>
    );
  }

  const isRegistered = Boolean(registration);
  const registrationOpen = isDriveRegistrationOpen(drive);
  const deadlinePassed = isDeadlinePassed(drive.registrationDeadline);
  const canRegister = !isRegistered && registrationOpen && eligibility.status === 'Eligible';

  const getUnavailabilityReason = (): string | null => {
    if (isRegistered) return null;
    if (drive.status === 'Completed') return 'Registration is closed because this drive has already concluded.';
    if (deadlinePassed) return `Registration closed on ${formatDate(drive.registrationDeadline)}.`;
    if (eligibility.status === 'Incomplete Profile') {
      return `Complete missing My Profile details (${eligibility.missingFields.join(', ')}) before registering.`;
    }
    if (eligibility.status === 'Not Eligible') {
      return eligibility.reasons[0] ?? 'You do not meet the academic eligibility criteria for this drive.';
    }
    return null;
  };

  const unavailabilityReason = getUnavailabilityReason();

  const handleOpenConfirm = () => {
    setFeedback(null);
    const existing = getRegistrationForDrive(drive.id, profile.id);
    if (existing) {
      setRegistration(existing);
      return;
    }
    const latestProfile = loadStudentProfile();
    const latestEligibility = evaluateDriveEligibility(latestProfile, drive.eligibility);
    if (drive.status === 'Completed' || isDeadlinePassed(drive.registrationDeadline) || latestEligibility.status !== 'Eligible') {
      setFeedback({
        type: 'error',
        message: getUnavailabilityReason() ?? 'Registration is currently unavailable for this drive.',
      });
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmRegister = () => {
    setConfirmOpen(false);
    const outcome = registerStudentForDrive(drive.id);
    if (!outcome.ok || !outcome.registration) {
      setFeedback({
        type: 'error',
        message: outcome.error ?? 'Could not complete drive registration.',
      });
      return;
    }
    setRegistration(outcome.registration);
    setFeedback({
      type: 'success',
      message: `Successfully registered for ${company?.name ?? 'this company'} – ${drive.jobRole} (demo local persistence).`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/student/drives"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-navy-800"
        >
          <ArrowLeft size={15} /> Back to Placement Drives
        </Link>
      </div>

      {/* Drive Hero & Registration Action */}
      <Card>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <CompanyLogo
              initials={company?.logoInitials ?? 'CO'}
              bgClass={company?.logoBgClass ?? 'bg-navy-700 text-white'}
              size="lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-navy-900">{drive.jobRole}</h1>
                <Badge tone={driveStatusTone[drive.status]}>{drive.status}</Badge>
                <Badge tone={drive.mode === 'On-campus' ? 'navy' : 'purple'}>{drive.mode}</Badge>
                <Badge tone={eligibilityTone[eligibility.status]}>{eligibility.status}</Badge>
                <Badge tone="slate">Demo Campus Drive</Badge>
              </div>
              <p className="mt-1 text-sm font-medium text-navy-700">{company?.name ?? 'Partner Organization'}</p>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600">{drive.shortOverview}</p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                <span className="font-semibold text-navy-900">{drive.ctcPackage}</span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-slate-400" /> {drive.jobLocation}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} className="text-slate-400" /> Drive: {formatDate(drive.driveDate)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} className="text-slate-400" /> Reg. Deadline: {formatDate(drive.registrationDeadline)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-stretch gap-2 sm:flex-row lg:flex-col lg:items-end">
            {isRegistered ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  disabled
                  aria-disabled="true"
                  className="cursor-not-allowed border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-200 hover:bg-emerald-50 disabled:opacity-90"
                >
                  <CheckCircle2 size={16} className="text-emerald-600" /> Registered
                </Button>
                <span className="text-xs text-slate-500">
                  Registered on {formatDate(registration!.registeredAt.slice(0, 10))}
                </span>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  size="md"
                  disabled={!canRegister}
                  onClick={handleOpenConfirm}
                  className={canRegister ? 'bg-accent-600 text-white hover:bg-accent-700' : 'cursor-not-allowed'}
                >
                  Register for Drive
                </Button>
                <span className="text-xs text-slate-500">
                  {canRegister ? 'Demo campus registration (saved locally)' : 'Registration unavailable'}
                </span>
              </>
            )}
          </div>
        </div>

        {unavailabilityReason && !isRegistered && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            <span className="flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0 text-amber-700" />
              {unavailabilityReason}
            </span>
            {eligibility.status === 'Incomplete Profile' && (
              <Link to="/student/profile" className="font-semibold text-amber-900 underline">
                Update My Profile
              </Link>
            )}
          </div>
        )}
      </Card>

      {/* Registration Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle size={18} className="shrink-0 text-rose-600" />
            )}
            <span>{feedback.message}</span>
          </div>
          {feedback.type === 'success' && (
            <Link to="/student/drives" className="text-xs font-semibold text-emerald-800 underline">
              View My Registered Drives
            </Link>
          )}
        </div>
      )}

      {/* Company Info + Important Dates */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <SectionHeader
            title="Company Information"
            subtitle="Recruiting organization overview"
            action={
              company && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent-600 hover:text-accent-700"
                >
                  Official Website <ExternalLink size={12} />
                </a>
              )
            }
          />
          <div className="flex items-start gap-3.5">
            <CompanyLogo
              initials={company?.logoInitials ?? 'CO'}
              bgClass={company?.logoBgClass ?? 'bg-navy-700 text-white'}
              size="md"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-navy-900">{company?.name ?? 'Organization'}</h3>
                {company && <Badge tone="navy">{company.industry}</Badge>}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{company?.about ?? company?.shortDescription}</p>
            </div>
          </div>
        </Card>

        <Card>
          <SectionHeader title="Important Dates & Venue" />
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Registration Opens</dt>
              <dd className="font-semibold text-navy-900">{formatDate(drive.registrationOpeningDate)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Registration Deadline</dt>
              <dd className="font-semibold text-navy-900">{formatDate(drive.registrationDeadline)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Drive Date</dt>
              <dd className="font-semibold text-navy-900">{formatDate(drive.driveDate)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Reporting Time</dt>
              <dd className="font-semibold text-navy-900">{drive.reportingTime}</dd>
            </div>
            <div className="border-t border-slate-100 pt-2.5">
              <dt className="text-slate-500">Venue / Online Platform</dt>
              <dd className="mt-1 font-medium text-navy-900">{drive.venueOrPlatform}</dd>
            </div>
          </dl>
        </Card>
      </div>

      {/* Job Information + Eligibility Checker */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionHeader title="Job Information" subtitle={`${drive.employmentType} · ${drive.jobLocation}`} />
          <p className="text-sm leading-relaxed text-slate-700">{drive.jobDescription}</p>

          <h3 className="mt-4 text-sm font-semibold text-navy-900">Responsibilities</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
            {drive.responsibilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Required Skills</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {drive.requiredSkills.map((sk) => (
                  <Badge key={sk} tone="navy">
                    {sk}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Preferred Skills</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {drive.preferredSkills.map((sk) => (
                  <Badge key={sk} tone="slate">
                    {sk}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Eligibility Criteria & Student Eligibility Checker */}
        <Card>
          <SectionHeader
            title="Eligibility Criteria & Profile Check"
            subtitle="Checked against your saved My Profile academic record"
            action={<Badge tone={eligibilityTone[eligibility.status]}>{eligibility.status}</Badge>}
          />

          {eligibility.status === 'Incomplete Profile' && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <p className="font-semibold">Incomplete Profile — Missing Required Fields</p>
              <p className="mt-1">Please update: {eligibility.missingFields.join(', ')}.</p>
              <Link to="/student/profile" className="mt-2 inline-block font-semibold underline">
                Go to My Profile
              </Link>
            </div>
          )}

          {eligibility.status === 'Not Eligible' && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900">
              <p className="flex items-center gap-1.5 font-semibold">
                <ShieldAlert size={14} /> Ineligibility Reasons
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {eligibility.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {eligibility.status === 'Eligible' && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">
              <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
              <span>Your saved academic profile satisfies all eligibility criteria for this drive.</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2 font-medium">Criterion</th>
                  <th className="pb-2 font-medium">Required</th>
                  <th className="pb-2 font-medium">Your Profile</th>
                  <th className="pb-2 text-right font-medium">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {eligibility.checks.map((row) => (
                  <tr key={row.label}>
                    <td className="py-2.5 font-medium text-navy-900">{row.label}</td>
                    <td className="py-2.5 text-slate-600">{row.required}</td>
                    <td className="py-2.5 text-navy-900">{row.actual}</td>
                    <td className="py-2.5 text-right">
                      {row.passed === true ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 size={13} /> Pass
                        </span>
                      ) : row.passed === false ? (
                        <span className="inline-flex items-center gap-1 font-medium text-rose-600">
                          <XCircle size={13} /> Fail
                        </span>
                      ) : (
                        <span className="font-medium text-amber-700">Missing</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {drive.eligibility.otherRequirements && drive.eligibility.otherRequirements.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold text-navy-900">Other Academic / Drive Requirements</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600">
                {drive.eligibility.otherRequirements.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>

      {/* Selection Process + Instructions */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionHeader
            title="Selection Process"
            subtitle="Campus recruitment rounds defined for this drive"
            action={<ListChecks size={18} className="text-slate-400" />}
          />
          <ol className="space-y-3">
            {drive.selectionProcess.map((stage) => (
              <li key={stage.order} className="flex gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-700 text-xs font-semibold text-white">
                  {stage.order}
                </div>
                <div>
                  <p className="text-sm font-semibold text-navy-900">{stage.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{stage.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <Card>
          <SectionHeader
            title="Student Instructions & Documents"
            subtitle="Preparation guidelines for registered candidates"
            action={<ClipboardCheck size={18} className="text-slate-400" />}
          />
          <ul className="space-y-2.5 text-sm text-slate-700">
            {drive.instructions.map((note) => (
              <li key={note} className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 p-3">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent-600" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Placement Drive Registration"
        description={`Confirm your demonstration registration for ${company?.name ?? 'this company'} – ${drive.jobRole} scheduled on ${formatDate(drive.driveDate)}? This saves your registration locally in your browser.`}
        confirmLabel="Confirm Registration"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmRegister}
      />
    </div>
  );
}
