import { ArrowRight, BarChart3, Building2, CalendarDays, CheckCircle2, GraduationCap, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const features = [
  { icon: Users, title: 'Student Profiles', text: 'Academic records, skills and completion tracking in one verified profile.' },
  { icon: Building2, title: 'Company Listings', text: 'Recruiter details, packages and hiring rounds for every visiting company.' },
  { icon: CalendarDays, title: 'Placement Drives', text: 'Schedule drives, manage venues and keep every student informed.' },
  { icon: CheckCircle2, title: 'Eligibility Engine', text: 'Automatic matching on CGPA, branch and graduation year.' },
  { icon: BarChart3, title: 'Live Analytics', text: 'Branch-wise placement rates and trends for the TPO and management.' },
  { icon: ShieldCheck, title: 'Role-based Access', text: 'Separate, secure workspaces for students, TPOs and administrators.' },
];

const benefits = [
  'Reduce manual coordination between cells, branches and recruiters',
  'Give students a single view of eligible jobs, drives and application status',
  'Produce placement reports for NAAC, NIRF and management reviews in minutes',
];

const roles = [
  { label: 'Student', to: '/student', text: 'Track eligibility, drives and applications.' },
  { label: 'TPO', to: '/tpo', text: 'Manage companies, drives and branch analytics.' },
  { label: 'Admin', to: '/admin', text: 'Control users, departments and platform health.' },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-700 text-white">
              <GraduationCap size={20} />
            </div>
            <span className="text-lg font-semibold tracking-tight text-navy-900">PlaceIQ</span>
          </div>
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-navy-700">Features</a>
            <a href="#benefits" className="hover:text-navy-700">Benefits</a>
            <a href="#access" className="hover:text-navy-700">Sign in</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/student"><Button variant="ghost" size="sm">Sign in</Button></Link>
            <Link to="/student"><Button size="sm">Register</Button></Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-accent-50 px-3 py-1 text-xs font-medium text-accent-700 ring-1 ring-inset ring-accent-200">
              <Sparkles size={14} /> Built for Training & Placement Cells
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-navy-900 sm:text-5xl">
              Placements, planned with <span className="text-accent-600">intelligence.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              PlaceIQ connects students, placement officers and recruiters on one platform. Track eligibility, run drives, and turn every placement season into measurable outcomes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/student"><Button size="lg">Get started <ArrowRight size={18} /></Button></Link>
              <a href="#features"><Button size="lg" variant="secondary">Explore features</Button></a>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-6">
              {[
                ['120+', 'Colleges onboarded'],
                ['48k', 'Student profiles'],
                ['92%', 'Average placement rate'],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="text-2xl font-semibold text-navy-900">{value}</p>
                  <p className="mt-1 text-sm text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <Card className="relative p-0">
            <div className="border-b border-slate-100 px-5 py-4">
              <p className="text-sm font-medium text-slate-500">Placement season overview</p>
              <p className="text-lg font-semibold text-navy-900">2026–27 batch</p>
            </div>
            <div className="grid grid-cols-2 gap-4 p-5">
              {[
                ['Eligible students', '1,284'],
                ['Active drives', '9'],
                ['Companies visiting', '42'],
                ['Offers released', '611'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-1 text-xl font-semibold text-navy-900">{value}</p>
                </div>
              ))}
            </div>
            <div className="mx-5 mb-5 rounded-xl border border-accent-100 bg-accent-50/60 p-4">
              <p className="text-sm font-medium text-accent-700">Eligibility matched automatically</p>
              <p className="mt-1 text-sm text-slate-600">Every drive is filtered by CGPA, branch and batch, so students only see what they can apply for.</p>
            </div>
          </Card>
        </div>
      </section>

      <section id="features" className="border-t border-slate-100 bg-slate-50/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-accent-600">Platform features</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-navy-900">Everything a placement cell needs, in one place</h2>
            <p className="mt-4 text-slate-600">From the first registration to the final offer letter, every step is tracked, auditable and visible to the people who need it.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <Card key={title} className="transition-shadow hover:shadow-lift">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                  <Icon size={20} />
                </div>
                <h3 className="mt-4 font-semibold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="benefits" className="py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-sm font-semibold text-accent-600">Why institutions choose PlaceIQ</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-navy-900">Less coordination effort, better placement outcomes</h2>
            <ul className="mt-8 space-y-4">
              {benefits.map((item) => (
                <li key={item} className="flex gap-3 text-slate-700">
                  <CheckCircle2 className="mt-0.5 shrink-0 text-accent-600" size={20} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-navy-800 p-8 text-white shadow-lift">
            <p className="text-sm text-navy-200">Average time to publish a drive</p>
            <p className="mt-2 text-5xl font-semibold">4 min</p>
            <p className="mt-2 text-sm text-navy-200">Down from 3 days of email chains and spreadsheets</p>
            <div className="mt-8 border-t border-navy-700 pt-6">
              <p className="text-sm text-navy-200">Student response time to shortlists</p>
              <p className="mt-2 text-3xl font-semibold">&lt; 2 hrs</p>
            </div>
          </div>
        </div>
      </section>

      <section id="access" className="border-t border-slate-100 bg-slate-50/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-navy-900">Choose your workspace</h2>
            <p className="mt-3 text-slate-600">Sign in with your institutional account. Each role sees only the tools it needs.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {roles.map((role) => (
              <Card key={role.label} className="flex flex-col">
                <h3 className="text-lg font-semibold text-navy-900">{role.label}</h3>
                <p className="mt-2 flex-1 text-sm text-slate-600">{role.text}</p>
                <div className="mt-6 flex gap-2">
                  <Link to={role.to} className="flex-1">
                    <Button className="w-full">Sign in</Button>
                  </Link>
                  <Link to={role.to}>
                    <Button variant="secondary">Register</Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-slate-500">
            Demo build: authentication is simulated. Login will be connected to Spring Security and JWT in the backend phase.
          </p>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>© 2026 PlaceIQ. College Placement Intelligence Platform.</span>
          <span>Privacy · Terms · Support</span>
        </div>
      </footer>
    </div>
  );
}
