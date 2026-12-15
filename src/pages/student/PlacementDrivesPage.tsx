import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  Radio,
  Search,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { CompanyLogo } from '@/components/placement/CompanyLogo';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatCard } from '@/components/ui/StatCard';
import { formatDate } from '@/lib/format';
import { driveStatusTone } from '@/lib/status';
import { cn } from '@/lib/utils';
import {
  getAllPlacementDrives,
  getDriveRegistrationStatus,
  isDriveRegistrationOpen,
  loadStudentDriveRegistrations,
} from '@/services/driveService';
import { getAllCompanies } from '@/services/placementService';
import { loadStudentProfile } from '@/services/profileService';
import type { Branch, DriveStatus } from '@/types';
import type { DriveMode, DriveRegistrationStatus } from '@/types/drives';
import type { EligibilityStatus } from '@/types/placement';
import { evaluateDriveEligibility } from '@/utils/eligibilityEngine';

type DriveViewTab = 'all' | 'registered';
type RegistrationFilter = 'All' | 'Registered' | 'Not Registered' | 'Registration Closed';
type DriveSortBy = 'upcoming' | 'deadline' | 'recent';

const BRANCH_OPTIONS: Branch[] = ['CSE', 'CSE (AI & ML)', 'ECE', 'EEE', 'IT', 'Mechanical', 'Civil'];

const eligibilityTone: Record<EligibilityStatus, BadgeTone> = {
  Eligible: 'green',
  'Not Eligible': 'red',
  'Incomplete Profile': 'amber',
};

const regStatusTone: Record<DriveRegistrationStatus, BadgeTone> = {
  Registered: 'green',
  'Registration Closed': 'slate',
  'Drive Completed': 'slate',
};

const statusSortRank: Record<DriveStatus, number> = {
  Upcoming: 0,
  Ongoing: 1,
  Completed: 2,
};

export function PlacementDrivesPage() {
  const profile = useMemo(() => loadStudentProfile(), []);
  const companies = useMemo(() => getAllCompanies(), []);
  const drives = useMemo(() => getAllPlacementDrives(), []);
  const registrations = useMemo(() => loadStudentDriveRegistrations(profile.id), [profile.id]);

  const [viewTab, setViewTab] = useState<DriveViewTab>('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | DriveStatus>('All');
  const [eligibilityFilter, setEligibilityFilter] = useState<'All' | EligibilityStatus>('All');
  const [registrationFilter, setRegistrationFilter] = useState<RegistrationFilter>('All');
  const [branchFilter, setBranchFilter] = useState<'All' | Branch>('All');
  const [modeFilter, setModeFilter] = useState<'All' | DriveMode>('All');
  const [sortBy, setSortBy] = useState<DriveSortBy>('upcoming');

  const companyById = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);
  const registrationByDriveId = useMemo(() => new Map(registrations.map((r) => [r.driveId, r])), [registrations]);

  const enrichedDrives = useMemo(() => {
    return drives.map((drive) => {
      const company = companyById.get(drive.companyId);
      const eligibility = evaluateDriveEligibility(profile, drive.eligibility);
      const registration = registrationByDriveId.get(drive.id);
      const registrationOpen = isDriveRegistrationOpen(drive);
      const registrationStatus = getDriveRegistrationStatus(drive, registration);
      return {
        drive,
        company,
        eligibility,
        registration,
        registrationOpen,
        registrationStatus,
      };
    });
  }, [drives, companyById, profile, registrationByDriveId]);

  const summary = useMemo(() => {
    const total = drives.length;
    const upcoming = drives.filter((d) => d.status === 'Upcoming').length;
    const ongoing = drives.filter((d) => d.status === 'Ongoing').length;
    const completed = drives.filter((d) => d.status === 'Completed').length;
    const registeredCount = registrations.filter((r) => drives.some((d) => d.id === r.driveId)).length;
    return { total, upcoming, ongoing, completed, registeredCount };
  }, [drives, registrations]);

  const filteredDrives = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedDrives
      .filter(({ drive, company, eligibility, registration, registrationOpen }) => {
        const matchesTab = viewTab === 'all' || Boolean(registration);
        const matchesSearch =
          !q ||
          drive.jobRole.toLowerCase().includes(q) ||
          (company?.name.toLowerCase().includes(q) ?? false);
        const matchesStatus = statusFilter === 'All' || drive.status === statusFilter;
        const matchesEligibility = eligibilityFilter === 'All' || eligibility.status === eligibilityFilter;
        const matchesReg =
          registrationFilter === 'All' ||
          (registrationFilter === 'Registered' && Boolean(registration)) ||
          (registrationFilter === 'Not Registered' && !registration && registrationOpen) ||
          (registrationFilter === 'Registration Closed' && !registration && !registrationOpen);
        const matchesBranch = branchFilter === 'All' || drive.eligibility.eligibleBranches.includes(branchFilter);
        const matchesMode = modeFilter === 'All' || drive.mode === modeFilter;

        return (
          matchesTab &&
          matchesSearch &&
          matchesStatus &&
          matchesEligibility &&
          matchesReg &&
          matchesBranch &&
          matchesMode
        );
      })
      .sort((a, b) => {
        if (sortBy === 'deadline') {
          return a.drive.registrationDeadline.localeCompare(b.drive.registrationDeadline);
        }
        if (sortBy === 'recent') {
          return b.drive.postedAt.localeCompare(a.drive.postedAt);
        }
        const rankDiff = statusSortRank[a.drive.status] - statusSortRank[b.drive.status];
        if (rankDiff !== 0) return rankDiff;
        return a.drive.driveDate.localeCompare(b.drive.driveDate);
      });
  }, [
    enrichedDrives,
    viewTab,
    search,
    statusFilter,
    eligibilityFilter,
    registrationFilter,
    branchFilter,
    modeFilter,
    sortBy,
  ]);

  const myRegisteredDrives = useMemo(() => {
    return enrichedDrives
      .filter((item) => Boolean(item.registration))
      .sort((a, b) => b.registration!.registeredAt.localeCompare(a.registration!.registeredAt));
  }, [enrichedDrives]);

  const hasActiveFilters =
    Boolean(search) ||
    statusFilter !== 'All' ||
    eligibilityFilter !== 'All' ||
    registrationFilter !== 'All' ||
    branchFilter !== 'All' ||
    modeFilter !== 'All';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setEligibilityFilter('All');
    setRegistrationFilter('All');
    setBranchFilter('All');
    setModeFilter('All');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement Drives"
        description="Official campus recruitment drives, eligibility verification from My Profile, and drive registration."
        actions={<Badge tone="slate">Demo Campus Drives</Badge>}
      />

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total Drives" value={summary.total} hint="Campus season drives" icon={CalendarDays} />
        <StatCard label="Upcoming Drives" value={summary.upcoming} hint="Scheduled ahead" icon={CalendarClock} />
        <StatCard label="Ongoing Drives" value={summary.ongoing} hint="Active right now" icon={Radio} />
        <StatCard label="Completed Drives" value={summary.completed} hint="Concluded drives" icon={CheckCircle2} />
        <StatCard label="My Registered" value={summary.registeredCount} hint="Your campus registrations" icon={CalendarCheck2} />
      </div>

      {/* View Switch Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setViewTab('all')}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors',
              viewTab === 'all'
                ? 'border-navy-700 bg-navy-700 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:border-navy-200 hover:bg-navy-50 hover:text-navy-900',
            )}
          >
            <Layers size={15} /> All Campus Drives ({summary.total})
          </button>
          <button
            type="button"
            onClick={() => setViewTab('registered')}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors',
              viewTab === 'registered'
                ? 'border-navy-700 bg-navy-700 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:border-navy-200 hover:bg-navy-50 hover:text-navy-900',
            )}
          >
            <CalendarCheck2 size={15} /> My Registered Drives ({summary.registeredCount})
          </button>
        </div>
      </div>

      {viewTab === 'registered' ? (
        <Card>
          <SectionHeader
            title="My Registered Drives"
            subtitle={`Campus recruitment drives registered by ${profile.personal.fullName}`}
            action={<Badge tone="slate">Student-Scoped Registrations</Badge>}
          />

          {myRegisteredDrives.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                <CalendarCheck2 size={20} />
              </div>
              <p className="mt-3 text-sm font-medium text-navy-900">You have not registered for any campus drives yet</p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Browse upcoming campus drives, review eligibility criteria, and register before the deadline.
              </p>
              <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={() => setViewTab('all')}>
                Browse Campus Drives
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {myRegisteredDrives.map(({ drive, company, registration }) => {
                const regBadgeLabel: DriveRegistrationStatus =
                  drive.status === 'Completed' ? 'Drive Completed' : 'Registered';
                return (
                  <div key={drive.id} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start gap-3.5">
                      <CompanyLogo
                        initials={company?.logoInitials ?? 'CO'}
                        bgClass={company?.logoBgClass ?? 'bg-navy-700 text-white'}
                        size="md"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-navy-900">{drive.jobRole}</h3>
                          <Badge tone={regStatusTone[regBadgeLabel]}>{regBadgeLabel}</Badge>
                          <Badge tone={driveStatusTone[drive.status]}>{drive.status}</Badge>
                          {registration?.isDemoData && <Badge tone="slate">Demo</Badge>}
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-navy-700">{company?.name ?? 'Partner Organization'}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Drive Date: <strong className="text-navy-900">{formatDate(drive.driveDate)}</strong> · Registered on{' '}
                          {formatDate(registration!.registeredAt.slice(0, 10))}
                        </p>
                      </div>
                    </div>

                    <Link to={`/student/drives/${drive.id}`}>
                      <Button variant="secondary" size="sm">
                        View Details <ArrowRight size={14} />
                      </Button>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      ) : (
        <>
          {/* Search, Filters & Sorting */}
          <Card className="p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <div className="relative sm:col-span-2">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by company or job role..."
                  aria-label="Search placement drives"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | DriveStatus)}
                aria-label="Filter by drive status"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
              >
                <option value="All">All Statuses</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
              </select>

              <select
                value={eligibilityFilter}
                onChange={(e) => setEligibilityFilter(e.target.value as 'All' | EligibilityStatus)}
                aria-label="Filter by eligibility"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
              >
                <option value="All">All Eligibility</option>
                <option value="Eligible">Eligible</option>
                <option value="Not Eligible">Not Eligible</option>
                <option value="Incomplete Profile">Incomplete Profile</option>
              </select>

              <select
                value={registrationFilter}
                onChange={(e) => setRegistrationFilter(e.target.value as RegistrationFilter)}
                aria-label="Filter by registration status"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
              >
                <option value="All">All Registrations</option>
                <option value="Registered">Registered</option>
                <option value="Not Registered">Open / Not Registered</option>
                <option value="Registration Closed">Registration Closed</option>
              </select>

              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value as 'All' | DriveMode)}
                aria-label="Filter by drive mode"
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
              >
                <option value="All">All Modes</option>
                <option value="On-campus">On-campus</option>
                <option value="Online">Online</option>
              </select>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-3">
                <span>
                  Showing <strong className="text-navy-900">{filteredDrives.length}</strong> of {drives.length} campus drives
                </span>
                <label className="inline-flex items-center gap-1.5">
                  <span>Branch:</span>
                  <select
                    value={branchFilter}
                    onChange={(e) => setBranchFilter(e.target.value as 'All' | Branch)}
                    aria-label="Filter by branch"
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-navy-900 focus:border-accent-500 focus:outline-none"
                  >
                    <option value="All">All Branches</option>
                    {BRANCH_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>
                {hasActiveFilters && (
                  <button type="button" onClick={clearFilters} className="font-medium text-accent-600 hover:text-accent-700">
                    Reset filters
                  </button>
                )}
              </div>

              <label className="inline-flex items-center gap-2">
                <span>Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as DriveSortBy)}
                  aria-label="Sort placement drives"
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-navy-900 focus:border-accent-500 focus:outline-none"
                >
                  <option value="upcoming">Upcoming drives first</option>
                  <option value="deadline">Registration deadline</option>
                  <option value="recent">Recently added</option>
                </select>
              </label>
            </div>
          </Card>

          {/* Drive Listings */}
          {filteredDrives.length === 0 ? (
            <Card className="flex flex-col items-center justify-center py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
                <Building2 size={22} />
              </div>
              <p className="mt-3 text-base font-semibold text-navy-900">No campus drives match your filters</p>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Adjust your search or reset filters to view all campus placement drives.
              </p>
              <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={clearFilters}>
                Clear filters
              </Button>
            </Card>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredDrives.map(({ drive, company, eligibility, registrationStatus }) => (
                <Card key={drive.id} className="flex flex-col justify-between transition-shadow hover:shadow-lift">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <CompanyLogo
                          initials={company?.logoInitials ?? 'CO'}
                          bgClass={company?.logoBgClass ?? 'bg-navy-700 text-white'}
                          size="md"
                        />
                        <div className="min-w-0">
                          <h2 className="text-base font-semibold text-navy-900">{drive.jobRole}</h2>
                          <p className="text-sm font-medium text-navy-700">{company?.name ?? 'Partner Organization'}</p>
                        </div>
                      </div>
                      <Badge tone={driveStatusTone[drive.status]}>{drive.status}</Badge>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <Badge tone={eligibilityTone[eligibility.status]}>{eligibility.status}</Badge>
                      <Badge tone={drive.mode === 'On-campus' ? 'navy' : 'purple'}>{drive.mode}</Badge>
                      {registrationStatus && <Badge tone={regStatusTone[registrationStatus]}>{registrationStatus}</Badge>}
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-100 pt-3.5 text-xs">
                      <div>
                        <dt className="text-slate-500">Drive Date</dt>
                        <dd className="mt-0.5 flex items-center gap-1 font-medium text-navy-900">
                          <CalendarDays size={12} className="text-slate-400" /> {formatDate(drive.driveDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Reg. Deadline</dt>
                        <dd className="mt-0.5 flex items-center gap-1 font-medium text-navy-900">
                          <Clock size={12} className="text-slate-400" /> {formatDate(drive.registrationDeadline)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">CTC / Package</dt>
                        <dd className="mt-0.5 font-semibold text-navy-900">{drive.ctcPackage}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Min CGPA</dt>
                        <dd className="mt-0.5 font-medium text-navy-900">{drive.eligibility.minCgpa.toFixed(1)}</dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-slate-500">Venue / Location</dt>
                        <dd className="mt-0.5 flex items-center gap-1 truncate font-medium text-navy-900">
                          <MapPin size={12} className="shrink-0 text-slate-400" /> {drive.venueOrPlatform}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-slate-500">Eligible Branches</dt>
                        <dd className="mt-0.5 truncate text-slate-700">{drive.eligibility.eligibleBranches.join(', ')}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <span className="text-xs text-slate-400">Demo TPO Drive</span>
                    <Link to={`/student/drives/${drive.id}`}>
                      <Button variant="secondary" size="sm">
                        View Details <ArrowRight size={14} />
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
