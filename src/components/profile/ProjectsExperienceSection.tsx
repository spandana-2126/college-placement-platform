import { useState } from 'react';
import { Briefcase, ExternalLink, FolderGit2, Github, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { createId, isValidUrl } from '@/services/profileService';
import type { EmploymentType, ExperienceEntry, ProjectEntry, ProjectStatus } from '@/types/profile';
import { ConfirmDialog } from './ConfirmDialog';
import { FormField, inputClassName, textareaClassName } from './FormControls';

const PROJECT_STATUSES: ProjectStatus[] = ['Completed', 'In Progress', 'Planned'];
const EMPLOYMENT_TYPES: EmploymentType[] = ['Internship', 'Full-time', 'Part-time', 'Freelance'];

const projectStatusTone: Record<ProjectStatus, BadgeTone> = {
  Completed: 'green',
  'In Progress': 'purple',
  Planned: 'slate',
};

function parseTags(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatMonthLabel(monthStr: string): string {
  if (!monthStr) return '';
  const match = /^(\d{4})-(\d{2})/.exec(monthStr);
  if (!match) return monthStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = Number(match[2]) - 1;
  return idx >= 0 && idx < 12 ? `${months[idx]} ${match[1]}` : monthStr;
}

interface ProjectsExperienceSectionProps {
  projects: ProjectEntry[];
  experiences: ExperienceEntry[];
  onChangeProjects: (next: ProjectEntry[]) => void;
  onChangeExperiences: (next: ExperienceEntry[]) => void;
}

export function ProjectsExperienceSection({
  projects,
  experiences,
  onChangeProjects,
  onChangeExperiences,
}: ProjectsExperienceSectionProps) {
  // Project form state
  const [projectFormOpen, setProjectFormOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pTech, setPTech] = useState('');
  const [pGithub, setPGithub] = useState('');
  const [pLive, setPLive] = useState('');
  const [pStart, setPStart] = useState('');
  const [pEnd, setPEnd] = useState('');
  const [pStatus, setPStatus] = useState<ProjectStatus>('Completed');
  const [pErrors, setPErrors] = useState<Record<string, string>>({});
  const [deleteProject, setDeleteProject] = useState<ProjectEntry | null>(null);

  // Experience form state
  const [expFormOpen, setExpFormOpen] = useState(false);
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [eCompany, setECompany] = useState('');
  const [eRole, setERole] = useState('');
  const [eType, setEType] = useState<EmploymentType>('Internship');
  const [eStart, setEStart] = useState('');
  const [eEnd, setEEnd] = useState('');
  const [eCurrent, setECurrent] = useState(false);
  const [eDesc, setEDesc] = useState('');
  const [eTech, setETech] = useState('');
  const [eErrors, setEErrors] = useState<Record<string, string>>({});
  const [deleteExp, setDeleteExp] = useState<ExperienceEntry | null>(null);

  const openAddProject = () => {
    setEditingProjectId(null);
    setPTitle('');
    setPDesc('');
    setPTech('');
    setPGithub('');
    setPLive('');
    setPStart('');
    setPEnd('');
    setPStatus('Completed');
    setPErrors({});
    setProjectFormOpen(true);
  };

  const openEditProject = (proj: ProjectEntry) => {
    setEditingProjectId(proj.id);
    setPTitle(proj.title);
    setPDesc(proj.description);
    setPTech(proj.technologies.join(', '));
    setPGithub(proj.githubUrl);
    setPLive(proj.liveUrl);
    setPStart(proj.startDate);
    setPEnd(proj.endDate);
    setPStatus(proj.status);
    setPErrors({});
    setProjectFormOpen(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!pTitle.trim()) errs.title = 'Project title is required.';
    if (!pDesc.trim()) errs.description = 'Project description is required.';
    if (pGithub.trim() && !isValidUrl(pGithub)) errs.githubUrl = 'Enter a valid http:// or https:// URL.';
    if (pLive.trim() && !isValidUrl(pLive)) errs.liveUrl = 'Enter a valid http:// or https:// URL.';
    if (pStart && pEnd && pEnd < pStart) errs.endDate = 'End date cannot be earlier than start date.';

    if (Object.keys(errs).length > 0) {
      setPErrors(errs);
      return;
    }

    const entry: ProjectEntry = {
      id: editingProjectId ?? createId('prj'),
      title: pTitle.trim(),
      description: pDesc.trim(),
      technologies: parseTags(pTech),
      githubUrl: pGithub.trim(),
      liveUrl: pLive.trim(),
      startDate: pStart,
      endDate: pEnd,
      status: pStatus,
    };

    if (editingProjectId) {
      onChangeProjects(projects.map((p) => (p.id === editingProjectId ? entry : p)));
    } else {
      onChangeProjects([entry, ...projects]);
    }
    setProjectFormOpen(false);
  };

  const openAddExp = () => {
    setEditingExpId(null);
    setECompany('');
    setERole('');
    setEType('Internship');
    setEStart('');
    setEEnd('');
    setECurrent(false);
    setEDesc('');
    setETech('');
    setEErrors({});
    setExpFormOpen(true);
  };

  const openEditExp = (exp: ExperienceEntry) => {
    setEditingExpId(exp.id);
    setECompany(exp.companyName);
    setERole(exp.role);
    setEType(exp.employmentType);
    setEStart(exp.startDate);
    setEEnd(exp.endDate);
    setECurrent(exp.currentlyWorking);
    setEDesc(exp.description);
    setETech(exp.technologies.join(', '));
    setEErrors({});
    setExpFormOpen(true);
  };

  const handleSaveExp = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!eCompany.trim()) errs.companyName = 'Company name is required.';
    if (!eRole.trim()) errs.role = 'Role / Job title is required.';
    if (!eStart) errs.startDate = 'Start date is required.';
    if (!eCurrent && !eEnd) errs.endDate = 'End date is required unless currently working.';
    if (!eCurrent && eStart && eEnd && eEnd < eStart) errs.endDate = 'End date cannot be earlier than start date.';
    if (!eDesc.trim()) errs.description = 'Description is required.';

    if (Object.keys(errs).length > 0) {
      setEErrors(errs);
      return;
    }

    const entry: ExperienceEntry = {
      id: editingExpId ?? createId('exp'),
      companyName: eCompany.trim(),
      role: eRole.trim(),
      employmentType: eType,
      startDate: eStart,
      endDate: eCurrent ? '' : eEnd,
      currentlyWorking: eCurrent,
      description: eDesc.trim(),
      technologies: parseTags(eTech),
    };

    if (editingExpId) {
      onChangeExperiences(experiences.map((item) => (item.id === editingExpId ? entry : item)));
    } else {
      onChangeExperiences([entry, ...experiences]);
    }
    setExpFormOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Projects */}
      <Card>
        <SectionHeader
          title="Projects"
          subtitle="Highlight engineering projects, tech stack, and repositories"
          action={
            <Button type="button" size="sm" onClick={openAddProject}>
              <Plus size={15} /> Add Project
            </Button>
          }
        />

        {projectFormOpen && (
          <form onSubmit={handleSaveProject} className="mb-6 rounded-xl border border-accent-200 bg-accent-50/40 p-4" noValidate>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-navy-900">{editingProjectId ? 'Edit Project' : 'Add Project'}</h3>
              <button
                type="button"
                onClick={() => setProjectFormOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-600"
                aria-label="Close project form"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="proj-title" label="Project Title" required error={pErrors.title}>
                <input
                  id="proj-title"
                  type="text"
                  value={pTitle}
                  onChange={(e) => {
                    setPTitle(e.target.value);
                    setPErrors((prev) => ({ ...prev, title: '' }));
                  }}
                  placeholder="e.g., Distributed Task Queue"
                  className={inputClassName(Boolean(pErrors.title))}
                />
              </FormField>

              <FormField id="proj-status" label="Project Status">
                <select
                  id="proj-status"
                  value={pStatus}
                  onChange={(e) => setPStatus(e.target.value as ProjectStatus)}
                  className={inputClassName()}
                >
                  {PROJECT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                id="proj-tech"
                label="Technologies Used"
                hint="Separate multiple technologies with commas"
                className="sm:col-span-2"
              >
                <input
                  id="proj-tech"
                  type="text"
                  value={pTech}
                  onChange={(e) => setPTech(e.target.value)}
                  placeholder="React, TypeScript, Spring Boot, MySQL"
                  className={inputClassName()}
                />
              </FormField>

              <FormField id="proj-github" label="GitHub Repository URL" error={pErrors.githubUrl}>
                <input
                  id="proj-github"
                  type="url"
                  value={pGithub}
                  onChange={(e) => {
                    setPGithub(e.target.value);
                    setPErrors((prev) => ({ ...prev, githubUrl: '' }));
                  }}
                  placeholder="https://github.com/username/repo"
                  className={inputClassName(Boolean(pErrors.githubUrl))}
                />
              </FormField>

              <FormField id="proj-live" label="Live Deployment URL" error={pErrors.liveUrl}>
                <input
                  id="proj-live"
                  type="url"
                  value={pLive}
                  onChange={(e) => {
                    setPLive(e.target.value);
                    setPErrors((prev) => ({ ...prev, liveUrl: '' }));
                  }}
                  placeholder="https://your-project.vercel.app"
                  className={inputClassName(Boolean(pErrors.liveUrl))}
                />
              </FormField>

              <FormField id="proj-start" label="Start Date">
                <input
                  id="proj-start"
                  type="month"
                  value={pStart}
                  onChange={(e) => setPStart(e.target.value)}
                  className={inputClassName()}
                />
              </FormField>

              <FormField id="proj-end" label="End Date" error={pErrors.endDate}>
                <input
                  id="proj-end"
                  type="month"
                  value={pEnd}
                  onChange={(e) => {
                    setPEnd(e.target.value);
                    setPErrors((prev) => ({ ...prev, endDate: '' }));
                  }}
                  className={inputClassName(Boolean(pErrors.endDate))}
                />
              </FormField>

              <FormField id="proj-desc" label="Project Description" required error={pErrors.description} className="sm:col-span-2">
                <textarea
                  id="proj-desc"
                  rows={3}
                  value={pDesc}
                  onChange={(e) => {
                    setPDesc(e.target.value);
                    setPErrors((prev) => ({ ...prev, description: '' }));
                  }}
                  placeholder="Describe architecture, problem solved, and measurable impact..."
                  className={textareaClassName(Boolean(pErrors.description))}
                />
              </FormField>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setProjectFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                {editingProjectId ? 'Update Project' : 'Save Project'}
              </Button>
            </div>
          </form>
        )}

        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
              <FolderGit2 size={20} />
            </div>
            <p className="mt-3 text-sm font-medium text-navy-900">No projects added yet</p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Showcase academic, hackathon, or personal software projects with repository and live links.
            </p>
            <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={openAddProject}>
              <Plus size={14} /> Add project
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((proj) => (
              <div key={proj.id} className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-navy-200">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-navy-900">{proj.title}</h3>
                      <Badge tone={projectStatusTone[proj.status]}>{proj.status}</Badge>
                    </div>
                    {(proj.startDate || proj.endDate) && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatMonthLabel(proj.startDate) || 'Start'} –{' '}
                        {proj.endDate ? formatMonthLabel(proj.endDate) : proj.status === 'In Progress' ? 'Present' : 'N/A'}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="sm" onClick={() => openEditProject(proj)}>
                      <Pencil size={14} /> Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-rose-600 hover:bg-rose-50"
                      onClick={() => setDeleteProject(proj)}
                    >
                      <Trash2 size={14} /> Delete
                    </Button>
                  </div>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{proj.description}</p>

                {proj.technologies.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {proj.technologies.map((tech) => (
                      <Badge key={tech} tone="navy">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                )}

                {(proj.githubUrl || proj.liveUrl) && (
                  <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs font-medium">
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-navy-700 hover:text-accent-600"
                      >
                        <Github size={14} /> GitHub Repository
                      </a>
                    )}
                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-accent-600 hover:text-accent-700"
                      >
                        <ExternalLink size={14} /> Live Deployment
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Internships & Professional Experience */}
      <Card>
        <SectionHeader
          title="Internships & Professional Experience"
          subtitle="Add industry internships, part-time roles, and freelance engineering work"
          action={
            <Button type="button" size="sm" onClick={openAddExp}>
              <Plus size={15} /> Add Experience
            </Button>
          }
        />

        {expFormOpen && (
          <form onSubmit={handleSaveExp} className="mb-6 rounded-xl border border-accent-200 bg-accent-50/40 p-4" noValidate>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-navy-900">{editingExpId ? 'Edit Experience' : 'Add Experience'}</h3>
              <button
                type="button"
                onClick={() => setExpFormOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-600"
                aria-label="Close experience form"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="exp-company" label="Company Name" required error={eErrors.companyName}>
                <input
                  id="exp-company"
                  type="text"
                  value={eCompany}
                  onChange={(e) => {
                    setECompany(e.target.value);
                    setEErrors((prev) => ({ ...prev, companyName: '' }));
                  }}
                  placeholder="e.g., Zoho Corporation"
                  className={inputClassName(Boolean(eErrors.companyName))}
                />
              </FormField>

              <FormField id="exp-role" label="Job Title / Internship Role" required error={eErrors.role}>
                <input
                  id="exp-role"
                  type="text"
                  value={eRole}
                  onChange={(e) => {
                    setERole(e.target.value);
                    setEErrors((prev) => ({ ...prev, role: '' }));
                  }}
                  placeholder="e.g., Software Engineer Intern"
                  className={inputClassName(Boolean(eErrors.role))}
                />
              </FormField>

              <FormField id="exp-type" label="Employment Type">
                <select
                  id="exp-type"
                  value={eType}
                  onChange={(e) => setEType(e.target.value as EmploymentType)}
                  className={inputClassName()}
                >
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField id="exp-tech" label="Technologies & Skills Used" hint="Comma-separated">
                <input
                  id="exp-tech"
                  type="text"
                  value={eTech}
                  onChange={(e) => setETech(e.target.value)}
                  placeholder="Java, Spring Boot, PostgreSQL"
                  className={inputClassName()}
                />
              </FormField>

              <FormField id="exp-start" label="Start Date" required error={eErrors.startDate}>
                <input
                  id="exp-start"
                  type="month"
                  value={eStart}
                  onChange={(e) => {
                    setEStart(e.target.value);
                    setEErrors((prev) => ({ ...prev, startDate: '' }));
                  }}
                  className={inputClassName(Boolean(eErrors.startDate))}
                />
              </FormField>

              <FormField id="exp-end" label="End Date" required={!eCurrent} error={eErrors.endDate}>
                <input
                  id="exp-end"
                  type="month"
                  value={eCurrent ? '' : eEnd}
                  disabled={eCurrent}
                  onChange={(e) => {
                    setEEnd(e.target.value);
                    setEErrors((prev) => ({ ...prev, endDate: '' }));
                  }}
                  className={`${inputClassName(Boolean(eErrors.endDate))} disabled:bg-slate-100 disabled:text-slate-400`}
                />
              </FormField>

              <div className="sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-navy-900">
                  <input
                    type="checkbox"
                    checked={eCurrent}
                    onChange={(e) => {
                      setECurrent(e.target.checked);
                      if (e.target.checked) {
                        setEEnd('');
                        setEErrors((prev) => ({ ...prev, endDate: '' }));
                      }
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-accent-600 focus:ring-accent-500"
                  />
                  Currently working here
                </label>
              </div>

              <FormField
                id="exp-desc"
                label="Responsibilities & Contributions"
                required
                error={eErrors.description}
                className="sm:col-span-2"
              >
                <textarea
                  id="exp-desc"
                  rows={3}
                  value={eDesc}
                  onChange={(e) => {
                    setEDesc(e.target.value);
                    setEErrors((prev) => ({ ...prev, description: '' }));
                  }}
                  placeholder="Summarize features built, metrics improved, and engineering collaboration..."
                  className={textareaClassName(Boolean(eErrors.description))}
                />
              </FormField>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setExpFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                {editingExpId ? 'Update Experience' : 'Save Experience'}
              </Button>
            </div>
          </form>
        )}

        {experiences.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
              <Briefcase size={20} />
            </div>
            <p className="mt-3 text-sm font-medium text-navy-900">No internships or work experience added</p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Include summer internships, industrial training, or engineering roles to boost recruiter visibility.
            </p>
            <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={openAddExp}>
              <Plus size={14} /> Add experience
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {experiences.map((exp) => (
              <div key={exp.id} className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-navy-200">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-navy-900">{exp.role}</h3>
                      <Badge tone="purple">{exp.employmentType}</Badge>
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-navy-700">
                      {exp.companyName} ·{' '}
                      <span className="font-normal text-slate-500">
                        {formatMonthLabel(exp.startDate)} – {exp.currentlyWorking ? 'Present' : formatMonthLabel(exp.endDate)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="sm" onClick={() => openEditExp(exp)}>
                      <Pencil size={14} /> Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-rose-600 hover:bg-rose-50"
                      onClick={() => setDeleteExp(exp)}
                    >
                      <Trash2 size={14} /> Delete
                    </Button>
                  </div>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{exp.description}</p>

                {exp.technologies.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {exp.technologies.map((tech) => (
                      <Badge key={tech} tone="slate">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(deleteProject)}
        title="Delete Project"
        description={`Are you sure you want to delete "${deleteProject?.title ?? ''}"? This will also remove it from future generated resumes.`}
        onCancel={() => setDeleteProject(null)}
        onConfirm={() => {
          if (deleteProject) {
            onChangeProjects(projects.filter((p) => p.id !== deleteProject.id));
            setDeleteProject(null);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteExp)}
        title="Delete Experience"
        description={`Remove "${deleteExp?.role ?? ''}" at "${deleteExp?.companyName ?? ''}"?`}
        onCancel={() => setDeleteExp(null)}
        onConfirm={() => {
          if (deleteExp) {
            onChangeExperiences(experiences.filter((x) => x.id !== deleteExp.id));
            setDeleteExp(null);
          }
        }}
      />
    </div>
  );
}
