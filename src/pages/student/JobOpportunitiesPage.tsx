import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, CalendarClock, Laptop, MapPin, Search } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { CompanyLogo } from '@/components/placement/CompanyLogo';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatDate } from '@/lib/format';
import { getAllCompanies, getAllJobOpportunities, loadStudentApplications } from '@/services/placementService';
import { loadStudentProfile } from '@/services/profileService';
import type { EligibilityStatus, JobType } from '@/types/placement';
import { evaluateEligibility, isDeadlinePassed } from '@/utils/eligibilityEngine';

type SortBy = 'deadline' | 'recent';

const eligibilityTone: Record<EligibilityStatus, BadgeTone> = {
  Eligible: 'green',
  'Not Eligible': 'red',
  'Incomplete Profile': 'amber',
};

const eligibilityLabel: Record<EligibilityStatus, string> = {
  Eligible: 'Eligible',
  'Not Eligible': 'Not Eligible',
  'Incomplete Profile': 'Incomplete Profile',
};

export function JobOpportunitiesPage() {
  const profile = useMemo(() => loadStudentProfile(), []);
  const companies = useMemo(() => getAllCompanies(), []);
  const jobs = useMemo(() => getAllJobOpportunities(), []);
  const applications = useMemo(() => loadStudentApplications(profile.id), [profile.id]);

  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'All' | JobType>('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [eligibilityFilter, setEligibilityFilter] = useState<'All' | EligibilityStatus>('All');
  const [sortBy, setSortBy] = useState<SortBy>('deadline');

  const companyById = useMemo(() => new Map(companies.map((c) => [c.id, c])), [companies]);
  const appliedJobIds = useMemo(
    () => new Set(applications.filter((a) => a.status !== 'Withdrawn').map((a) => a.jobId)),
    [applications],
  );

  const locations = useMemo(
    () => ['All', ...Array.from(new Set(jobs.map((j) => j.location))).sort()],
    [jobs],
  );

  const enrichedJobs = useMemo(() => {
    return jobs.map((job) => {
      const company = companyById.get(job.companyId);
      const eligibility = evaluateEligibility(profile, job);
      const expired = isDeadlinePassed(job.deadline);
      const applied = appliedJobIds.has(job.id);
      return { job, company, eligibility, expired, applied };
    });
  }, [jobs, companyById, profile, appliedJobIds]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedJobs
      .filter(({ job, company, eligibility }) => {
        const matchesQuery =
          !q ||
          job.title.toLowerCase().includes(q) ||
          (company?.name.toLowerCase().includes(q) ?? false);
        const matchesCompany = companyFilter === 'All' || job.companyId === companyFilter;
        const matchesType = typeFilter === 'All' || job.type === typeFilter;
        const matchesLocation = locationFilter === 'All' || job.location === locationFilter;
        const matchesEligibility = eligibilityFilter === 'All' || eligibility.status === eligibilityFilter;
        return matchesQuery && matchesCompany && matchesType && matchesLocation && matchesEligibility;
      })
      .sort((a, b) => {
        if (sortBy === 'recent') {
          return b.job.postedAt.localeCompare(a.job.postedAt);
        }
        return a.job.deadline.localeCompare(b.job.deadline);
      });
  }, [enrichedJobs, search, companyFilter, typeFilter, locationFilter, eligibilityFilter, sortBy]);

  const hasActiveFilters =
    Boolean(search) ||
    companyFilter !== 'All' ||
    typeFilter !== 'All' ||
    locationFilter !== 'All' ||
    eligibilityFilter !== 'All';

  const clearFilters = () => {
    setSearch('');
    setCompanyFilter('All');
    setTypeFilter('All');
    setLocationFilter('All');
    setEligibilityFilter('All');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Opportunities"
        description="Discover open campus roles, check your rule-based eligibility from My Profile, and review skill alignment."
        actions={<Badge tone="slate">Demo Openings Data</Badge>}
      />

      {/* Compact Filter Bar */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role or company..."
              aria-label="Search jobs by title or company"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
            />
          </div>

          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            aria-label="Filter by company"
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
          >
            <option value="All">All Companies</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | JobType)}
            aria-label="Filter by job type"
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
          >
            <option value="All">All Job Types</option>
            <option value="Internship">Internship</option>
            <option value="Full-time">Full-time</option>
          </select>

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            aria-label="Filter by location"
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc === 'All' ? 'All Locations' : loc}
              </option>
            ))}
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
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>
            Showing <strong className="text-navy-900">{filtered.length}</strong> of {jobs.length} opportunities · Based on{' '}
            <strong className="text-navy-900">{profile.academic.branch}</strong>, CGPA{' '}
            <strong className="text-navy-900">{profile.academic.cgpa.toFixed(2)}</strong>
          </span>
          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <button type="button" onClick={clearFilters} className="font-medium text-accent-600 hover:text-accent-700">
                Reset filters
              </button>
            )}
            <label className="inline-flex items-center gap-2">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
                aria-label="Sort opportunities"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-navy-900 focus:border-accent-500 focus:outline-none"
              >
                <option value="deadline">Deadline (Soonest)</option>
                <option value="recent">Recently Added</option>
              </select>
            </label>
          </div>
        </div>
      </Card>

      {/* Listings */}
      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
            <Briefcase size={22} />
          </div>
          <p className="mt-3 text-base font-semibold text-navy-900">No job opportunities match your filters</p>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Try adjusting your search query, job type, location, or eligibility filter.
          </p>
          <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={clearFilters}>
            Clear filters
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map(({ job, company, eligibility, expired, applied }) => (
            <Card key={job.id} className="transition-shadow hover:shadow-lift">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-4">
                  <CompanyLogo
                    initials={company?.logoInitials ?? 'CO'}
                    bgClass={company?.logoBgClass ?? 'bg-navy-700 text-white'}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-navy-900">{job.title}</h2>
                      <Badge tone={job.type === 'Internship' ? 'purple' : 'navy'}>{job.type}</Badge>
                      <Badge tone={eligibilityTone[eligibility.status]}>{eligibilityLabel[eligibility.status]}</Badge>
                      {applied && <Badge tone="green">Applied</Badge>}
                      {expired && <Badge tone="slate">Closed</Badge>}
                    </div>

                    <p className="mt-0.5 text-sm font-medium text-navy-700">{company?.name ?? 'Partner Organization'}</p>
                    <p className="mt-1.5 text-sm text-slate-600">{job.shortDescription}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={13} className="text-slate-400" /> {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Laptop size={13} className="text-slate-400" /> {job.workMode}
                      </span>
                      <span className="font-semibold text-navy-900">{job.compensationLabel}</span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarClock size={13} className="text-slate-400" />
                        {expired ? `Closed ${formatDate(job.deadline)}` : `Apply by ${formatDate(job.deadline)}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-end lg:pl-4">
                  <Link to={`/student/jobs/${job.id}`}>
                    <Button variant="secondary" size="sm">
                      View Details <ArrowRight size={14} />
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
