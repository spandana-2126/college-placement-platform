import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, ExternalLink, Globe, History, MapPin, Users } from 'lucide-react';
import { CompanyLogo } from '@/components/placement/CompanyLogo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { getCompanyById } from '@/services/placementService';

export function CompanyDetailsPage() {
  const { companyId } = useParams<{ companyId: string }>();
  const company = companyId ? getCompanyById(companyId) : undefined;

  if (!company) {
    return (
      <Card className="flex flex-col items-center justify-center py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-700">
          <Building2 size={22} />
        </div>
        <h1 className="mt-4 text-lg font-semibold text-navy-900">Company not found</h1>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          The requested organization record does not exist in the directory.
        </p>
        <Link to="/student/companies" className="mt-5">
          <Button variant="secondary" size="sm">
            <ArrowLeft size={14} /> Back to Companies
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/student/companies"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-navy-800"
        >
          <ArrowLeft size={15} /> Back to Companies
        </Link>
      </div>

      {/* Organization Header Card */}
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <CompanyLogo initials={company.logoInitials} bgClass={company.logoBgClass} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-semibold tracking-tight text-navy-900">{company.name}</h1>
                <Badge tone="navy">{company.industry}</Badge>
                <Badge tone="slate">Demo Company Profile</Badge>
              </div>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600">{company.shortDescription}</p>
            </div>
          </div>

          <a href={company.website} target="_blank" rel="noreferrer">
            <Button variant="secondary" size="sm">
              <Globe size={14} /> Official Website <ExternalLink size={13} />
            </Button>
          </a>
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="flex items-start gap-2.5">
            <MapPin size={16} className="mt-0.5 shrink-0 text-navy-700" />
            <div>
              <p className="text-xs font-medium text-slate-500">Headquarters</p>
              <p className="mt-0.5 text-sm font-medium text-navy-900">{company.headquarters}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Users size={16} className="mt-0.5 shrink-0 text-navy-700" />
            <div>
              <p className="text-xs font-medium text-slate-500">Organization Size</p>
              <p className="mt-0.5 text-sm font-medium text-navy-900">{company.companySize}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Building2 size={16} className="mt-0.5 shrink-0 text-navy-700" />
            <div>
              <p className="text-xs font-medium text-slate-500">Primary Office Locations</p>
              <p className="mt-0.5 text-sm font-medium text-navy-900">{company.locations.join(', ')}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* About the Company */}
      <Card>
        <SectionHeader title="About the Company" subtitle="Organization overview and engineering focus" />
        <p className="text-sm leading-relaxed text-slate-700">{company.about}</p>

        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Hiring Locations</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {company.locations.map((loc) => (
              <Badge key={loc} tone="slate">
                {loc}
              </Badge>
            ))}
          </div>
        </div>
      </Card>

      {/* Previous Campus Recruitment History (only if demo data exists) */}
      {company.recruitmentHistory && company.recruitmentHistory.length > 0 && (
        <Card>
          <SectionHeader
            title="Previous Campus Recruitment History"
            subtitle="Illustrative historical campus participation (demonstration data, not live openings)"
            action={<Badge tone="slate">Demo History</Badge>}
          />
          <div className="space-y-3">
            {company.recruitmentHistory.map((item) => (
              <div key={item.year} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                    <History size={15} className="text-navy-700" />
                    <span>Campus Season {item.year}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.rolesHired.map((role) => (
                      <Badge key={role} tone="navy">
                        {role}
                      </Badge>
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-600">{item.summary}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
