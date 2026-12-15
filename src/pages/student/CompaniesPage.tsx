import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpDown, Building2, ExternalLink, MapPin, Search, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { CompanyLogo } from '@/components/placement/CompanyLogo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getAllCompanies } from '@/services/placementService';

type SortOrder = 'az' | 'za';

export function CompaniesPage() {
  const companies = useMemo(() => getAllCompanies(), []);
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('All');
  const [sortOrder, setSortOrder] = useState<SortOrder>('az');

  const industries = useMemo(
    () => ['All', ...Array.from(new Set(companies.map((c) => c.industry))).sort()],
    [companies],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companies
      .filter((c) => {
        const matchesName = !q || c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q);
        const matchesIndustry = industry === 'All' || c.industry === industry;
        return matchesName && matchesIndustry;
      })
      .sort((a, b) => (sortOrder === 'az' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
  }, [companies, search, industry, sortOrder]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Companies"
        description="Explore organizations participating in campus placements and learn about their business and engineering domains."
        actions={<Badge tone="slate">Demo Directory Data</Badge>}
      />

      {/* Search, Industry Filter, Sort */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies by name..."
              aria-label="Search companies by name"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              aria-label="Filter by industry"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
            >
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind === 'All' ? 'All Industries' : ind}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <div className="relative flex items-center">
              <ArrowUpDown size={15} className="pointer-events-none absolute left-3 text-slate-400" />
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                aria-label="Sort companies"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-navy-900 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-100"
              >
                <option value="az">Name: A to Z</option>
                <option value="za">Name: Z to A</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing <strong className="text-navy-900">{filtered.length}</strong> of {companies.length} organizations
        </span>
        {(search || industry !== 'All') && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setIndustry('All');
            }}
            className="font-medium text-accent-600 hover:text-accent-700"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
            <Building2 size={22} />
          </div>
          <p className="mt-3 text-base font-semibold text-navy-900">No matching companies found</p>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Try clearing your search query or selecting a different industry filter.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => {
              setSearch('');
              setIndustry('All');
            }}
          >
            Clear filters
          </Button>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((company) => (
            <Card key={company.id} className="flex flex-col justify-between transition-shadow hover:shadow-lift">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <CompanyLogo initials={company.logoInitials} bgClass={company.logoBgClass} size="md" />
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-navy-900">{company.name}</h2>
                      <Badge tone="navy" className="mt-1">
                        {company.industry}
                      </Badge>
                    </div>
                  </div>
                </div>

                <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-slate-600">{company.shortDescription}</p>

                <dl className="mt-4 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <MapPin size={13} className="shrink-0 text-slate-400" />
                    <dd className="truncate">{company.headquarters}</dd>
                  </div>
                  {company.companySize && (
                    <div className="flex items-center gap-2">
                      <Users size={13} className="shrink-0 text-slate-400" />
                      <dd className="truncate">{company.companySize}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-navy-700"
                >
                  Website <ExternalLink size={12} />
                </a>
                <Link to={`/student/companies/${company.id}`}>
                  <Button variant="secondary" size="sm">
                    View Details <ArrowRight size={14} />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
