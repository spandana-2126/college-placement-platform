import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FileCheck2,
  History,
  Layers,
  MapPin,
  Video,
  X,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { CompanyLogo } from '@/components/placement/CompanyLogo';
import { ConfirmDialog } from '@/components/profile/ConfirmDialog';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatCard } from '@/components/ui/StatCard';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  getAllCompanies,
  getAllJobOpportunities,
  getStudentInterviews,
  loadStudentApplications,
  loadStudentOffers,
  updateOfferStatus,
  withdrawApplication,
} from '@/services/placementService';
import { loadStudentProfile } from '@/services/profileService';
import type {
  InterviewResult,
  InterviewStatus,
  OfferStatus,
  StudentApplication,
  StudentApplicationStatus,
  StudentOffer,
} from '@/types/placement';

type DetailsTab = 'all' | 'applications' | 'interviews' | 'offers' | 'history';

const ALL_STATUSES: StudentApplicationStatus[] = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview in Progress',
  'Selected',
  'Offer Received',
  'Rejected',
  'Withdrawn',
];

const applicationTone: Record<StudentApplicationStatus, BadgeTone> = {
  Applied: 'slate',
  'Under Review': 'navy',
  Shortlisted: 'purple',
  'Interview in Progress': 'navy',
  Selected: 'green',
  'Offer Received': 'green',
  Rejected: 'red',
  Withdrawn: 'slate',
};

const interviewStatusTone: Record<InterviewStatus, BadgeTone> = {
  Scheduled: 'purple',
  Completed: 'green',
  Cancelled: 'red',
};

const interviewResultTone: Record<InterviewResult, BadgeTone> = {
  Pending: 'amber',
  Cleared: 'green',
  'Not Cleared': 'red',
};

const offerStatusTone: Record<OfferStatus, BadgeTone> = {
  Received: 'purple',
  Accepted: 'green',
  Declined: 'red',
  Expired: 'slate',
};

const TABS: Array<{ id: DetailsTab; label: string; icon: typeof Layers }> = [
  { id: 'all', label: 'All Details', icon: Layers },
  { id: 'applications', label: 'My Applications', icon: ClipboardList },
  { id: 'interviews', label: 'My Interviews', icon: CalendarClock },
  { id: 'offers', label: 'My Offers', icon: Award },
  { id: 'history', label: 'History & Analytics', icon: BarChart3 },
];

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getRecruitmentStageLabel(status: StudentApplicationStatus, hasInterview: boolean): string {
  if (status === 'Offer Received' || status === 'Selected') return 'Final Offer Stage';
  if (status === 'Interview in Progress' || hasInterview) return 'Interview Rounds';
  if (status === 'Shortlisted') return 'Shortlisted for Assessment / Interview';
  if (status === 'Under Review') return 'Screening in Progress';
  if (status === 'Rejected') return 'Process Concluded';
  if (status === 'Withdrawn') return 'Withdrawn by Student';
  return 'Application Submitted';
}

export function PlacementDetailsPage() {
  const profile = useMemo(() => loadStudentProfile(), []);
  const companies = useMemo(() => getAllCompanies(), []);
  const jobs = useMemo(() => getAllJobOpportunities(), []);

  const [applications, setApplications] = useState<StudentApplication[]>(() => loadStudentApplications(profile.id));
  const [offers, setOffers] = useState<StudentOffer[]>(() => loadStudentOffers(profile.id));
  const interviews = useMemo(() => getStudentInterviews(profile.id), [profile.id]);

  const [activeTab, setActiveTab] = useState<DetailsTab>('all');
  const [statusFilter, setStatusFilter] = useState<'All' | StudentApplicationStatus>('All');
  const [selectedApp, setSelectedApp] = useState<StudentApplication | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<StudentApplication | null>(null);
  const [offerActionTarget, setOfferActionTarget] = useState<{
    offer: StudentOffer;
    decision: 'Accepted' | 'Declined';
  } | null>(null);

  const companyById = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);
  const jobById = useMemo(() => new Map(jobs.map((j) => [j.id, j])), [jobs]);

  const metrics = useMemo(() => {
    const totalApplications = applications.length;
    const inProgress = applications.filter((a) =>
      ['Applied', 'Under Review', 'Shortlisted', 'Interview in Progress'].includes(a.status),
    ).length;
    const shortlisted = applications.filter((a) =>
      ['Shortlisted', 'Interview in Progress', 'Selected', 'Offer Received'].includes(a.status),
    ).length;
    const interviewsCompleted = interviews.filter((i) => i.status === 'Completed').length;
    const offersReceived = offers.length;
    const activeSubmissions = applications.filter((a) => a.status !== 'Withdrawn').length;
    const shortlistingRate = activeSubmissions > 0 ? Math.round((shortlisted / activeSubmissions) * 100) : 0;

    return {
      totalApplications,
      inProgress,
      shortlisted,
      interviewsCompleted,
      offersReceived,
      shortlistingRate,
    };
  }, [applications, interviews, offers]);

  const filteredApplications = useMemo(() => {
    const list = statusFilter === 'All' ? applications : applications.filter((a) => a.status === statusFilter);
    return [...list].sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
  }, [applications, statusFilter]);

  const chronologicalHistory = useMemo(
    () => [...applications].sort((a, b) => b.appliedAt.localeCompare(a.appliedAt)),
    [applications],
  );

  const showSection = (tab: Exclude<DetailsTab, 'all'>) => activeTab === 'all' || activeTab === tab;

  const handleConfirmWithdraw = () => {
    if (!withdrawTarget) return;
    const next = withdrawApplication(withdrawTarget.id);
    setApplications(next);
    if (selectedApp?.id === withdrawTarget.id) {
      setSelectedApp(next.find((a) => a.id === withdrawTarget.id) ?? null);
    }
    setWithdrawTarget(null);
  };

  const handleConfirmOfferDecision = () => {
    if (!offerActionTarget) return;
    const nextOffers = updateOfferStatus(offerActionTarget.offer.id, offerActionTarget.decision);
    setOffers(nextOffers);
    setOfferActionTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement Details"
        description={`Personal placement activity, applications, interviews, and offers for ${profile.personal.fullName}.`}
        actions={<Badge tone="slate">Personal Student Scope</Badge>}
      />

      {/* A. My Placement Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total Applications" value={metrics.totalApplications} hint="Submitted & demo records" icon={ClipboardList} />
        <StatCard label="In Progress" value={metrics.inProgress} hint="Active recruitment stages" icon={Clock} />
        <StatCard label="Shortlisted" value={metrics.shortlisted} hint={`${metrics.shortlistingRate}% shortlist rate`} icon={CheckCircle2} />
        <StatCard label="Interviews Done" value={metrics.interviewsCompleted} hint={`${interviews.length} total rounds`} icon={CalendarClock} />
        <StatCard label="Offers Received" value={metrics.offersReceived} hint="Personal offer records" icon={Award} />
      </div>

      {/* Section Tabs */}
      <nav aria-label="Placement details sections" className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors',
                active
                  ? 'border-navy-700 bg-navy-700 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-navy-200 hover:bg-navy-50 hover:text-navy-900',
              )}
            >
              <Icon size={15} />
              {label}
            </button>
          );
        })}
      </nav>

      {/* B. My Application History */}
      {showSection('applications') && (
        <Card>
          <SectionHeader
            title="My Application History"
            subtitle="Synchronized with applications submitted through Job Opportunities"
            action={
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | StudentApplicationStatus)}
                  aria-label="Filter applications by status"
                  className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-navy-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
                >
                  <option value="All">All Statuses</option>
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <Link to="/student/jobs">
                  <Button variant="secondary" size="sm">
                    Browse Jobs
                  </Button>
                </Link>
              </div>
            }
          />

          {filteredApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                <ClipboardList size={20} />
              </div>
              <p className="mt-3 text-sm font-medium text-navy-900">
                {statusFilter === 'All' ? 'No applications submitted yet' : `No applications with status "${statusFilter}"`}
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                {statusFilter === 'All'
                  ? 'Explore eligible roles in Job Opportunities and submit your first application.'
                  : 'Try selecting All Statuses to view your other application records.'}
              </p>
              {statusFilter !== 'All' ? (
                <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={() => setStatusFilter('All')}>
                  Show all applications
                </Button>
              ) : (
                <Link to="/student/jobs" className="mt-4">
                  <Button variant="secondary" size="sm">
                    Explore Job Opportunities
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredApplications.map((app) => {
                const company = companyById.get(app.companyId);
                const job = jobById.get(app.jobId);
                return (
                  <div key={app.id} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3.5">
                      <CompanyLogo
                        initials={company?.logoInitials ?? 'CO'}
                        bgClass={company?.logoBgClass ?? 'bg-navy-700 text-white'}
                        size="md"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-navy-900">{job?.title ?? 'Role'}</p>
                          <Badge tone={applicationTone[app.status]}>{app.status}</Badge>
                          <Badge tone="slate">{app.isDemoData ? 'Demo Record' : 'Submitted'}</Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {company?.name ?? 'Organization'} · Applied {formatDate(app.appliedAt.slice(0, 10))}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedApp(app)}>
                        <Eye size={14} /> View Details
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* C. My Interview Details */}
      {showSection('interviews') && (
        <Card>
          <SectionHeader
            title="My Interview Details"
            subtitle="Interview rounds linked directly to your applications"
            action={<Badge tone="slate">Demo Interview Schedule</Badge>}
          />

          {interviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                <CalendarClock size={20} />
              </div>
              <p className="mt-3 text-sm font-medium text-navy-900">No interviews scheduled yet</p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Interview rounds appear here once your applications advance past shortlisting.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {interviews.map((iv) => {
                const company = companyById.get(iv.companyId);
                const job = jobById.get(iv.jobId);
                return (
                  <div key={iv.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-navy-900">
                            {iv.round} · {company?.name ?? 'Company'}
                          </h3>
                          <Badge tone={interviewStatusTone[iv.status]}>{iv.status}</Badge>
                          {iv.result && <Badge tone={interviewResultTone[iv.result]}>Result: {iv.result}</Badge>}
                          <Badge tone="slate">Demo</Badge>
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-slate-600">{job?.title ?? 'Role'}</p>
                      </div>
                      <p className="text-xs font-medium text-navy-700">{formatDateTime(iv.scheduledAt)}</p>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        {iv.mode === 'Online' ? <Video size={13} /> : <MapPin size={13} />}
                        {iv.mode} · {iv.venueOrLink}
                      </span>
                    </div>

                    {iv.feedback && (
                      <p className="mt-2.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                        <strong className="text-navy-900">Feedback:</strong> {iv.feedback}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* D. My Offers */}
      {showSection('offers') && (
        <Card>
          <SectionHeader
            title="My Offers"
            subtitle="Offers for applications that have reached the selection/offer stage"
            action={<Badge tone="slate">Demo Offer Data</Badge>}
          />

          {offers.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                <Award size={20} />
              </div>
              <p className="mt-3 text-sm font-medium text-navy-900">No offers received yet</p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Only applications that reach the offer stage appear in this section.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {offers.map((offer) => {
                const company = companyById.get(offer.companyId);
                return (
                  <div key={offer.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <CompanyLogo
                          initials={company?.logoInitials ?? 'CO'}
                          bgClass={company?.logoBgClass ?? 'bg-navy-700 text-white'}
                          size="md"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold text-navy-900">{offer.roleTitle}</h3>
                            <Badge tone={offerStatusTone[offer.status]}>{offer.status}</Badge>
                            <Badge tone="slate">Demo Offer</Badge>
                          </div>
                          <p className="mt-0.5 text-sm font-medium text-navy-700">{company?.name ?? 'Company'}</p>
                          <p className="mt-1 text-xs text-slate-600">
                            Offered CTC: <strong className="text-navy-900">{offer.offeredCtc}</strong> · Offer Date:{' '}
                            {formatDate(offer.offerDate)}
                          </p>
                          {offer.acceptanceNote && <p className="mt-1 text-xs text-slate-500">{offer.acceptanceNote}</p>}
                        </div>
                      </div>

                      {offer.status === 'Received' && (
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => setOfferActionTarget({ offer, decision: 'Accepted' })}
                          >
                            Accept Offer
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setOfferActionTarget({ offer, decision: 'Declined' })}
                          >
                            Decline
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* E & F. My Placement History + Personal Placement Analytics */}
      {showSection('history') && (
        <div className="grid gap-6 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <SectionHeader
              title="My Placement History"
              subtitle="Chronological overview of your personal recruitment journey"
              action={<History size={18} className="text-slate-400" />}
            />

            {chronologicalHistory.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No placement history records yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="pb-2.5 font-medium">Company</th>
                      <th className="pb-2.5 font-medium">Role</th>
                      <th className="pb-2.5 font-medium">Applied</th>
                      <th className="pb-2.5 font-medium">Recruitment Stage</th>
                      <th className="pb-2.5 text-right font-medium">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {chronologicalHistory.map((app) => {
                      const company = companyById.get(app.companyId);
                      const job = jobById.get(app.jobId);
                      const hasInterview = interviews.some((iv) => iv.applicationId === app.id);
                      return (
                        <tr key={app.id}>
                          <td className="py-3 font-medium text-navy-900">{company?.name ?? 'Company'}</td>
                          <td className="py-3 text-slate-700">{job?.title ?? 'Role'}</td>
                          <td className="py-3 text-xs text-slate-500">{formatDate(app.appliedAt.slice(0, 10))}</td>
                          <td className="py-3 text-xs text-slate-600">{getRecruitmentStageLabel(app.status, hasInterview)}</td>
                          <td className="py-3 text-right">
                            <Badge tone={applicationTone[app.status]}>{app.status}</Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Personal Placement Analytics */}
          <Card>
            <SectionHeader
              title="Personal Placement Analytics"
              subtitle="Calculated strictly from your own records"
            />
            <div className="space-y-3">
              {[
                ['Applications Submitted', String(metrics.totalApplications)],
                ['Shortlisting Rate', `${metrics.shortlistingRate}%`],
                ['Interviews Attended', String(metrics.interviewsCompleted)],
                ['Offers Received', String(metrics.offersReceived)],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3">
                  <span className="text-xs font-medium text-slate-600">{label}</span>
                  <span className="text-base font-semibold text-navy-900">{value}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-navy-100 bg-navy-50/50 p-3.5 text-xs text-navy-800">
              <p className="flex items-center gap-1.5 font-semibold">
                <FileCheck2 size={14} /> Private Student Analytics
              </p>
              <p className="mt-1 text-navy-700">
                Metrics reflect only your personal applications, interview rounds, and offers—no campus-wide or peer records are included.
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Application Details Modal */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-detail-title"
        >
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-lift">
            {(() => {
              const company = companyById.get(selectedApp.companyId);
              const job = jobById.get(selectedApp.jobId);
              const linkedInterviews = interviews.filter((i) => i.applicationId === selectedApp.id);
              const linkedOffer = offers.find((o) => o.applicationId === selectedApp.id);
              return (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CompanyLogo
                        initials={company?.logoInitials ?? 'CO'}
                        bgClass={company?.logoBgClass ?? 'bg-navy-700 text-white'}
                        size="md"
                      />
                      <div>
                        <h3 id="app-detail-title" className="text-base font-semibold text-navy-900">
                          {job?.title ?? 'Role'}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {company?.name ?? 'Company'} · Applied {formatDate(selectedApp.appliedAt.slice(0, 10))}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedApp(null)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      aria-label="Close application details"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge tone={applicationTone[selectedApp.status]}>{selectedApp.status}</Badge>
                    <Badge tone="slate">{selectedApp.isDemoData ? 'Demo Record' : 'Submitted Locally'}</Badge>
                    {job && <span className="text-xs font-medium text-slate-600">{job.compensationLabel}</span>}
                  </div>

                  {selectedApp.notes && (
                    <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                      {selectedApp.notes}
                    </p>
                  )}

                  {linkedInterviews.length > 0 && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Associated Interviews</p>
                      <div className="mt-2 space-y-2">
                        {linkedInterviews.map((iv) => (
                          <div key={iv.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs">
                            <div>
                              <p className="font-semibold text-navy-900">{iv.round}</p>
                              <p className="text-slate-500">{formatDateTime(iv.scheduledAt)}</p>
                            </div>
                            <Badge tone={interviewStatusTone[iv.status]}>{iv.status}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {linkedOffer && (
                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                      <p className="font-semibold">
                        Offer: {linkedOffer.roleTitle} ({linkedOffer.offeredCtc})
                      </p>
                      <p className="mt-0.5">Status: {linkedOffer.status}</p>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2">
                      {job && (
                        <Link to={`/student/jobs/${job.id}`}>
                          <Button variant="secondary" size="sm">
                            View Job Posting
                          </Button>
                        </Link>
                      )}
                      {selectedApp.status === 'Applied' && !selectedApp.isDemoData && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => setWithdrawTarget(selectedApp)}
                        >
                          Withdraw Application
                        </Button>
                      )}
                    </div>
                    <Button type="button" size="sm" onClick={() => setSelectedApp(null)}>
                      Close
                    </Button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        title="Withdraw Application"
        description="Mark this local demonstration application as Withdrawn? You can re-apply later if the deadline has not passed."
        confirmLabel="Withdraw"
        onCancel={() => setWithdrawTarget(null)}
        onConfirm={handleConfirmWithdraw}
      />

      <ConfirmDialog
        open={Boolean(offerActionTarget)}
        title={offerActionTarget?.decision === 'Accepted' ? 'Accept Demonstration Offer' : 'Decline Demonstration Offer'}
        description={`Confirm marking the ${offerActionTarget?.offer.roleTitle ?? ''} demonstration offer as ${offerActionTarget?.decision ?? ''}?`}
        confirmLabel={offerActionTarget?.decision === 'Accepted' ? 'Accept Offer' : 'Decline Offer'}
        onCancel={() => setOfferActionTarget(null)}
        onConfirm={handleConfirmOfferDecision}
      />
    </div>
  );
}
