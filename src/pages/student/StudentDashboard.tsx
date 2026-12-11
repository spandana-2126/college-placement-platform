import { Link } from 'react-router-dom';
import { Briefcase, CalendarDays, ClipboardList, CheckCircle2, ArrowRight, MapPin, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatCard } from '@/components/ui/StatCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { ApplicationTrendChart } from '@/components/charts/ApplicationTrendChart';
import { BranchRateChart } from '@/components/charts/BranchRateChart';
import { applicationStatusTone, driveStatusTone } from '@/lib/status';
import { formatDate, formatLpa } from '@/lib/format';
import {
  applications,
  branchPlacementRates,
  companies,
  currentStudent,
  jobOpportunities,
  monthlyTrend,
  placementDrives,
} from '@/data/mockData';
import type { ApplicationStatus } from '@/types';

const applicationStages: ApplicationStatus[] = ['Applied', 'Shortlisted', 'Interview', 'Selected'];

/** Eligibility rule lives here for now; the backend will own this logic later. */
function isEligible(branch: string, cgpa: number, minCgpa: number, eligibleBranches: string[]) {
  return cgpa >= minCgpa && eligibleBranches.includes(branch);
}

export function StudentDashboard() {
  const eligibleJobs = jobOpportunities.filter((job) =>
    isEligible(currentStudent.branch, currentStudent.cgpa, job.minCgpa, job.eligibleBranches),
  );
  const upcomingDrives = placementDrives.filter((d) => d.status === 'Upcoming');
  const selectedCount = applications.filter((a) => a.status === 'Selected').length;
  const companyName = (id: string) => companies.find((c) => c.id === id)?.name ?? '';

  const stageCounts = applicationStages.map((stage) => ({
    stage,
    count: applications.filter((a) => a.status === stage).length,
  }));

  return (
    <>
      <PageHeader
        title={`Welcome back, ${currentStudent.name.split(' ')[0]}`}
        description={`${currentStudent.branch} · Batch of ${currentStudent.graduationYear} · CGPA ${currentStudent.cgpa}`}
        actions={<Link to="/student/jobs"><Button>Browse jobs <ArrowRight size={16} /></Button></Link>}
      />

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center gap-4">
          <ProgressRing value={currentStudent.profileCompletion} size={64} stroke={6} />
          <div>
            <p className="text-sm font-medium text-slate-500">Profile completion</p>
            <p className="mt-1 text-sm text-navy-900">Add 2 more certifications to reach 90%</p>
          </div>
        </Card>
        <StatCard label="Eligible opportunities" value={eligibleJobs.length} hint="Matched on CGPA and branch" icon={Briefcase} />
        <StatCard label="Upcoming drives" value={upcomingDrives.length} hint="Next: Zoho, 14 Dec" icon={CalendarDays} />
        <StatCard label="Applications" value={applications.length} hint={`${selectedCount} selected so far`} icon={ClipboardList} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 xl:col-span-2">
          <Card>
            <SectionHeader
              title="Eligible job opportunities"
              subtitle="Roles you meet the CGPA and branch criteria for"
              action={<Link to="/student/jobs" className="text-sm font-medium text-accent-600 hover:text-accent-700">View all</Link>}
            />
            <div className="divide-y divide-slate-100">
              {eligibleJobs.map((job) => (
                <div key={job.id} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-700 text-sm font-semibold text-white">
                      {companyName(job.companyId).slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-navy-900">{job.title}</p>
                      <p className="text-sm text-slate-500">{companyName(job.companyId)} · Min CGPA {job.minCgpa}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone={job.type === 'Internship' ? 'purple' : 'navy'}>{job.type}</Badge>
                    <span className="text-sm font-semibold text-navy-900">{formatLpa(job.ctcLpa)}</span>
                    <span className="hidden text-xs text-slate-500 sm:inline">Due {formatDate(job.deadline)}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionHeader title="Application status" subtitle="Where each of your applications stands today" />
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stageCounts.map(({ stage, count }) => (
                <div key={stage} className="rounded-xl border border-slate-200 p-4">
                  <Badge tone={applicationStatusTone[stage]}>{stage}</Badge>
                  <p className="mt-3 text-2xl font-semibold text-navy-900">{count}</p>
                </div>
              ))}
            </div>
            <div className="divide-y divide-slate-100 overflow-x-auto">
              {applications.map((app) => (
                <div key={app.id} className="flex min-w-[480px] items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-medium text-navy-900">{app.jobTitle}</p>
                    <p className="text-sm text-slate-500">{app.companyName} · Applied {formatDate(app.appliedOn)}</p>
                  </div>
                  <Badge tone={applicationStatusTone[app.status]}>{app.status}</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionHeader title="Placement statistics" subtitle="Your application funnel over the season" />
            <ApplicationTrendChart data={monthlyTrend} />
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <Card>
            <SectionHeader title="Upcoming drives" subtitle="Registered companies visiting campus" />
            <div className="space-y-4">
              {placementDrives.map((drive) => (
                <div key={drive.id} className="flex gap-4 rounded-xl border border-slate-200 p-4">
                  <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-navy-50 py-2 text-navy-700">
                    <span className="text-xs font-medium uppercase">{new Date(`${drive.date}T00:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</span>
                    <span className="text-xl font-semibold">{new Date(`${drive.date}T00:00:00`).getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-navy-900">{drive.companyName}</p>
                      <Badge tone={driveStatusTone[drive.status]}>{drive.status}</Badge>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><Clock size={12} /> {drive.time}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={12} /> {drive.venue}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionHeader title="Branch placement rates" subtitle="Your branch is highlighted" />
            <BranchRateChart data={branchPlacementRates} highlight="AI & ML" />
          </Card>

          <Card className="bg-navy-800 text-white">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 shrink-0 text-accent-100" size={20} />
              <div>
                <p className="font-semibold">Next best action</p>
                <p className="mt-1 text-sm text-navy-200">
                  Complete your project links and resume to unlock the Amazon SDE Intern shortlist review.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
