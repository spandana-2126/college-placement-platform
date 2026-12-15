import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  Laptop,
  MapPin,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { CompanyLogo } from '@/components/placement/CompanyLogo';
import { ConfirmDialog } from '@/components/profile/ConfirmDialog';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { formatDate } from '@/lib/format';
import {
  getApplicationForJob,
  getCompanyById,
  getJobOpportunityById,
  submitJobApplication,
} from '@/services/placementService';
import { loadStudentProfile } from '@/services/profileService';
import type { EligibilityStatus, StudentApplication } from '@/types/placement';
import { evaluateEligibility, evaluateSkillMatch, isDeadlinePassed } from '@/utils/eligibilityEngine';

const eligibilityTone: Record<EligibilityStatus, BadgeTone> = {
  Eligible: 'green',
  'Not Eligible': 'red',
  'Incomplete Profile': 'amber',
};

export function JobDetailsPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const profile = useMemo(() => loadStudentProfile(), []);
  const job = jobId ? getJobOpportunityById(jobId) : undefined;
  const company = job ? getCompanyById(job.companyId) : undefined;

  const [existingApp, setExistingApp] = useState<StudentApplication | undefined>(() =>
    job ? getApplicationForJob(job.id, profile.id) : undefined,
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [applyFeedback, setApplyFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    setExistingApp(job ? getApplicationForJob(job.id, profile.id) : undefined);
    setApplyFeedback(null);
    setConfirmOpen(false);
  }, [job?.id, profile.id]);

  const eligibility = useMemo(() => (job ? evaluateEligibility(profile, job) : null), [profile, job]);
  const skillMatch = useMemo(() => (job ? evaluateSkillMatch(profile, job) : null), [profile, job]);

  if (!job || !eligibility || !skillMatch) {
    return (
      <Card className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
          <Briefcase size={22} />
        </div>
        <h1 className="mt-4 text-lg font-semibold text-navy-900">Job opportunity not found</h1>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          This listing could not be found or is no longer available.
        </p>
        <Link to="/student/jobs" className="mt-5">
          <Button variant="secondary" size="sm">
            <ArrowLeft size={14} /> Back to Job Opportunities
          </Button>
        </Link>
      </Card>
    );
  }

  const deadlinePassed = isDeadlinePassed(job.deadline);
  const isApplied = Boolean(existingApp);

  const handleApplyClick = () => {
    setApplyFeedback(null);

    const storedApplication = getApplicationForJob(job.id, profile.id);
    if (storedApplication) {
      setExistingApp(storedApplication);
      return;
    }

    const latestProfile = loadStudentProfile();
    const latestEligibility = evaluateEligibility(latestProfile, job);

    if (isDeadlinePassed(job.deadline)) {
      setApplyFeedback({
        type: 'error',
        message: `Applications closed on ${formatDate(job.deadline)}. You cannot apply after the deadline.`,
      });
      return;
    }
    if (latestEligibility.status === 'Incomplete Profile') {
      setApplyFeedback({
        type: 'error',
        message: `Please complete your My Profile academic details (${latestEligibility.missingFields.join(', ')}) before applying.`,
      });
      return;
    }
    if (latestEligibility.status === 'Not Eligible') {
      setApplyFeedback({
        type: 'error',
        message: latestEligibility.reasons[0] ?? 'You do not meet the academic eligibility criteria for this role.',
      });
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmApply = () => {
    setConfirmOpen(false);
    const outcome = submitJobApplication(job.id);
    if (!outcome.ok || !outcome.application) {
      setApplyFeedback({
        type: 'error',
        message: outcome.error ?? 'Unable to submit application.',
      });
      return;
    }
    setExistingApp(outcome.application);
    setApplyFeedback({
      type: 'success',
      message: `Application saved for ${job.title} at ${company?.name ?? 'this company'} (local frontend preview). View it anytime in Placement Details.`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/student/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-navy-800"
        >
          <ArrowLeft size={15} /> Back to Job Opportunities
        </Link>
      </div>

      {/* Role Summary Card */}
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
                <h1 className="text-2xl font-semibold tracking-tight text-navy-900">{job.title}</h1>
                <Badge tone={job.type === 'Internship' ? 'purple' : 'navy'}>{job.type}</Badge>
                <Badge tone={eligibilityTone[eligibility.status]}>{eligibility.status}</Badge>
                {existingApp && <Badge tone="green">Applied ({existingApp.status})</Badge>}
                {deadlinePassed && <Badge tone="slate">Deadline Passed</Badge>}
              </div>
              <p className="mt-1 text-sm font-medium text-navy-700">{company?.name ?? 'Partner Organization'}</p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-slate-400" /> {job.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Laptop size={14} className="text-slate-400" /> {job.workMode}
                </span>
                <span className="font-semibold text-navy-900">{job.compensationLabel}</span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} className="text-slate-400" /> Opened {formatDate(job.openingDate)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} className="text-slate-400" /> Deadline {formatDate(job.deadline)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-stretch gap-2 sm:flex-row lg:flex-col lg:items-end">
            {isApplied ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  disabled
                  aria-disabled="true"
                  className="cursor-not-allowed border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-200 hover:bg-emerald-50 disabled:opacity-90"
                >
                  <CheckCircle2 size={16} className="text-emerald-600" /> Applied
                </Button>
                <Link
                  to="/student/placement-details"
                  className="text-xs font-medium text-accent-600 hover:text-accent-700 hover:underline"
                >
                  View in Placement Details
                </Link>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  size="md"
                  onClick={handleApplyClick}
                  className="bg-accent-600 text-white hover:bg-accent-700"
                >
                  Apply Now
                </Button>
                <span className="text-xs text-slate-500">Demo workflow · Local browser persistence</span>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Apply Feedback Banner */}
      {applyFeedback && (
        <div
          role={applyFeedback.type === 'error' ? 'alert' : 'status'}
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
            applyFeedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {applyFeedback.type === 'success' ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-600" />
            )}
            <span>{applyFeedback.message}</span>
          </div>
          {applyFeedback.type === 'success' ? (
            <Link to="/student/placement-details" className="text-xs font-semibold text-emerald-800 underline">
              Go to Placement Details
            </Link>
          ) : eligibility.status === 'Incomplete Profile' ? (
            <Link to="/student/profile" className="text-xs font-semibold text-rose-800 underline">
              Update My Profile
            </Link>
          ) : null}
        </div>
      )}

      {/* Eligibility Checker & Skill Match (Strictly Separate) */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Rule-Based Eligibility Checker */}
        <Card>
          <SectionHeader
            title="Academic Eligibility Checker"
            subtitle="Evaluated from your saved My Profile academic record"
            action={<Badge tone={eligibilityTone[eligibility.status]}>{eligibility.status}</Badge>}
          />

          {eligibility.status === 'Incomplete Profile' && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <p className="font-semibold">Incomplete Profile — Cannot Determine Full Eligibility</p>
              <p className="mt-1">Missing information: {eligibility.missingFields.join(', ')}.</p>
              <Link to="/student/profile" className="mt-2 inline-block font-semibold text-amber-800 underline">
                Complete My Profile
              </Link>
            </div>
          )}

          {eligibility.status === 'Not Eligible' && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900">
              <p className="flex items-center gap-1.5 font-semibold">
                <ShieldAlert size={14} /> Why you are currently ineligible
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {eligibility.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </div>
          )}

          {eligibility.status === 'Eligible' && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">
              <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
              <span>You meet all academic eligibility criteria for this opening.</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2 font-medium">Criterion</th>
                  <th className="pb-2 font-medium">Required</th>
                  <th className="pb-2 font-medium">Your Profile</th>
                  <th className="pb-2 text-right font-medium">Check</th>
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
        </Card>

        {/* Technical Skill Match & Gap Analysis */}
        <Card>
          <SectionHeader
            title="Skill Match & Gap Analysis"
            subtitle="Compared against technical skills saved in My Profile (separate from eligibility)"
            action={
              <Badge tone={skillMatch.matchPercentage >= 75 ? 'green' : skillMatch.matchPercentage >= 45 ? 'purple' : 'amber'}>
                <Sparkles size={12} className="mr-1" /> {skillMatch.matchPercentage}% Match
              </Badge>
            }
          />

          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Required Skills</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {skillMatch.matchedRequired.map((skill) => (
                  <Badge key={`req-ok-${skill}`} tone="green">
                    ✓ {skill}
                  </Badge>
                ))}
                {skillMatch.missingRequired.map((skill) => (
                  <Badge key={`req-miss-${skill}`} tone="red">
                    Missing: {skill}
                  </Badge>
                ))}
                {job.requiredSkills.length === 0 && <span className="text-xs text-slate-400">No specific skills listed</span>}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Preferred Skills</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {skillMatch.matchedPreferred.map((skill) => (
                  <Badge key={`pref-ok-${skill}`} tone="navy">
                    ✓ {skill}
                  </Badge>
                ))}
                {skillMatch.missingPreferred.map((skill) => (
                  <Badge key={`pref-miss-${skill}`} tone="slate">
                    Gap: {skill}
                  </Badge>
                ))}
                {job.preferredSkills.length === 0 && <span className="text-xs text-slate-400">No preferred skills listed</span>}
              </div>
            </div>

            <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500">
              Note: Academic eligibility determines whether you can apply; skill matching highlights areas to review before assessments.
            </p>
          </div>
        </Card>
      </div>

      {/* Role Description, Responsibilities, Academic Qualifications */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <SectionHeader title="Role Description & Responsibilities" />
          <p className="text-sm leading-relaxed text-slate-700">{job.description}</p>

          <h3 className="mt-5 text-sm font-semibold text-navy-900">Key Responsibilities</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
            {job.responsibilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>

        <Card>
          <SectionHeader title="Academic Requirements" />
          <p className="text-sm text-slate-600">{job.academicQualifications}</p>

          <dl className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Minimum CGPA</dt>
              <dd className="font-semibold text-navy-900">{job.minCgpa.toFixed(1)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Active Backlogs Allowed</dt>
              <dd className="font-semibold text-navy-900">{job.maxActiveBacklogs}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Backlog History Allowed</dt>
              <dd className="font-semibold text-navy-900">{job.allowBacklogHistory ? 'Yes' : 'No'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Graduation Years</dt>
              <dd className="font-semibold text-navy-900">{job.eligibleGraduationYears.join(', ')}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Eligible Branches</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {job.eligibleBranches.map((branch) => (
                  <Badge key={branch} tone="slate">
                    {branch}
                  </Badge>
                ))}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Job Application"
        description={`Submit a demonstration application for "${job.title}" at ${company?.name ?? 'this company'} using your saved profile? This updates your Placement Details locally in your browser and is not sent to a real company.`}
        confirmLabel="Submit Application"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmApply}
      />
    </div>
  );
}
