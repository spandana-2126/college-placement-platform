import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  FileDown,
  FileText,
  Layers,
  Loader2,
  User,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { CertificationsAchievementsSection } from '@/components/profile/CertificationsAchievementsSection';
import { DocumentsSocialSection } from '@/components/profile/DocumentsSocialSection';
import { PersonalAcademicSection } from '@/components/profile/PersonalAcademicSection';
import { ProjectsExperienceSection } from '@/components/profile/ProjectsExperienceSection';
import { SkillsSection } from '@/components/profile/SkillsSection';
import { calculateProfileCompletion, loadStudentProfile, saveStudentProfile } from '@/services/profileService';
import { cn } from '@/lib/utils';
import type {
  AcademicInfo,
  AchievementEntry,
  CertificationEntry,
  ExperienceEntry,
  PersonalInfo,
  ProjectEntry,
  SkillEntry,
  SocialProfiles,
  StudentFullProfile,
  UploadedFileMeta,
} from '@/types/profile';
import { generateAndDownloadResume, validateProfileForResume } from '@/utils/resumeGenerator';

type ProfileTab = 'all' | 'personal' | 'skills' | 'experience' | 'credentials' | 'documents';

interface FeedbackBanner {
  type: 'success' | 'error';
  title: string;
  details?: string;
}

const TABS: Array<{ id: ProfileTab; label: string; icon: typeof Layers }> = [
  { id: 'all', label: 'All Sections', icon: Layers },
  { id: 'personal', label: 'Personal & Academic', icon: User },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'experience', label: 'Projects & Experience', icon: Briefcase },
  { id: 'credentials', label: 'Certifications & Achievements', icon: Award },
  { id: 'documents', label: 'Resume & Social', icon: FileText },
];

export function MyProfilePage() {
  const [profile, setProfile] = useState<StudentFullProfile>(() => loadStudentProfile());
  const [activeTab, setActiveTab] = useState<ProfileTab>('all');
  const [generatingResume, setGeneratingResume] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [dirtyPersonalAcademic, setDirtyPersonalAcademic] = useState(false);
  const [dirtySocial, setDirtySocial] = useState(false);

  const completion = useMemo(() => calculateProfileCompletion(profile), [profile]);
  const hasUnsavedForms = dirtyPersonalAcademic || dirtySocial;

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 7000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const persistProfile = useCallback(
    (updater: (prev: StudentFullProfile) => StudentFullProfile, successMessage?: string) => {
      setProfile((prev) => {
        const next = saveStudentProfile(updater(prev));
        return next;
      });
      if (successMessage) {
        setFeedback({ type: 'success', title: successMessage });
      }
    },
    [],
  );

  const handleSavePersonal = (personal: PersonalInfo) => {
    persistProfile((prev) => ({ ...prev, personal }), 'Personal information saved.');
  };

  const handleSaveAcademic = (academic: AcademicInfo) => {
    persistProfile((prev) => ({ ...prev, academic }), 'Academic information saved.');
  };

  const handleChangeSkills = (skills: SkillEntry[]) => {
    persistProfile((prev) => ({ ...prev, skills }), 'Technical skills updated.');
  };

  const handleChangeProjects = (projects: ProjectEntry[]) => {
    persistProfile((prev) => ({ ...prev, projects }), 'Projects updated.');
  };

  const handleChangeExperiences = (experiences: ExperienceEntry[]) => {
    persistProfile((prev) => ({ ...prev, experiences }), 'Experience updated.');
  };

  const handleChangeCertifications = (certifications: CertificationEntry[]) => {
    persistProfile((prev) => ({ ...prev, certifications }), 'Certifications updated.');
  };

  const handleChangeAchievements = (achievements: AchievementEntry[]) => {
    persistProfile((prev) => ({ ...prev, achievements }), 'Achievements updated.');
  };

  const handleChangeUploadedResume = (uploadedResume: UploadedFileMeta | null) => {
    persistProfile(
      (prev) => ({ ...prev, uploadedResume }),
      uploadedResume ? 'PDF resume uploaded and saved.' : 'Uploaded resume removed.',
    );
  };

  const handleSaveSocial = (social: SocialProfiles) => {
    persistProfile((prev) => ({ ...prev, social }), 'Social profiles saved.');
  };

  const handleGenerateResume = () => {
    setFeedback(null);
    setGeneratingResume(true);

    // Yield one frame so the disabled loading state paints before synchronous PDF assembly.
    window.setTimeout(() => {
      try {
        const latestSaved = loadStudentProfile();
        const validation = validateProfileForResume(latestSaved);

        if (!validation.valid) {
          setFeedback({
            type: 'error',
            title: 'Complete required profile details before generating your resume',
            details: `Missing: ${validation.missingRequirements.join(' · ')}`,
          });
          return;
        }

        const result = generateAndDownloadResume(latestSaved);
        setFeedback({
          type: 'success',
          title: `Resume downloaded: ${result.fileName}`,
          details: `Generated an ATS-friendly ${result.pageCount}-page PDF from your latest saved profile${
            hasUnsavedForms ? ' (unsaved form edits were not included).' : '.'
          }`,
        });
      } catch (err) {
        setFeedback({
          type: 'error',
          title: 'Failed to generate resume PDF',
          details: err instanceof Error ? err.message : 'An unexpected error occurred during PDF generation.',
        });
      } finally {
        setGeneratingResume(false);
      }
    }, 60);
  };

  const showSection = (section: Exclude<ProfileTab, 'all'>) => activeTab === 'all' || activeTab === section;

  return (
    <div className="space-y-6">
      {/* Page Header: My Profile on left, Completion + Save Resume aligned horizontally on right */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-navy-900">My Profile</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your personal, academic and professional information.</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2 shadow-card">
            <ProgressRing value={completion.percentage} size={42} stroke={4.5} />
            <div className="leading-tight">
              <p className="text-xs font-semibold text-navy-900">Profile Completion</p>
              <p className="text-xs text-slate-500">
                {completion.completedChecks} of {completion.totalChecks} sections ready
              </p>
            </div>
          </div>

          <Button
            type="button"
            size="md"
            disabled={generatingResume}
            onClick={handleGenerateResume}
            className="shrink-0 bg-accent-600 text-white hover:bg-accent-700"
          >
            {generatingResume ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Generating Resume...
              </>
            ) : (
              <>
                <FileDown size={16} /> Save Resume
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={cn(
            'flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-card',
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900',
          )}
        >
          <div className="flex items-start gap-2.5">
            {feedback.type === 'success' ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-600" />
            )}
            <div>
              <p className="font-semibold">{feedback.title}</p>
              {feedback.details && <p className="mt-0.5 text-xs opacity-90">{feedback.details}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="rounded-lg p-1 opacity-70 hover:bg-black/5 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Unsaved reminder */}
      {hasUnsavedForms && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
          <AlertCircle size={15} className="shrink-0 text-amber-600" />
          <span>
            You have unsaved form edits. Click Save inside the edited section so your latest updates are included when you click Save Resume.
          </span>
        </div>
      )}

      {/* Completion Summary Card */}
      {completion.missingHighlights.length > 0 && (
        <Card className="flex flex-wrap items-center justify-between gap-4 bg-navy-800 text-white">
          <div>
            <p className="text-sm font-semibold">Reach 100% Placement Readiness</p>
            <p className="mt-1 text-xs text-navy-200">
              Remaining items: {completion.missingHighlights.slice(0, 4).join(' · ')}
              {completion.missingHighlights.length > 4 ? ` (+${completion.missingHighlights.length - 4} more)` : ''}
            </p>
          </div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-accent-100">
            Last saved{' '}
            {new Date(profile.updatedAt).toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </Card>
      )}

      {/* Responsive Section Navigation */}
      <nav aria-label="Profile sections" className="flex gap-2 overflow-x-auto pb-1">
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

      {/* Sections */}
      {showSection('personal') && (
        <PersonalAcademicSection
          personal={profile.personal}
          academic={profile.academic}
          onSavePersonal={handleSavePersonal}
          onSaveAcademic={handleSaveAcademic}
          onDirtyChange={setDirtyPersonalAcademic}
        />
      )}

      {showSection('skills') && <SkillsSection skills={profile.skills} onChange={handleChangeSkills} />}

      {showSection('experience') && (
        <ProjectsExperienceSection
          projects={profile.projects}
          experiences={profile.experiences}
          onChangeProjects={handleChangeProjects}
          onChangeExperiences={handleChangeExperiences}
        />
      )}

      {showSection('credentials') && (
        <CertificationsAchievementsSection
          certifications={profile.certifications}
          achievements={profile.achievements}
          onChangeCertifications={handleChangeCertifications}
          onChangeAchievements={handleChangeAchievements}
        />
      )}

      {showSection('documents') && (
        <DocumentsSocialSection
          uploadedResume={profile.uploadedResume}
          social={profile.social}
          onChangeUploadedResume={handleChangeUploadedResume}
          onSaveSocial={handleSaveSocial}
          onDirtyChange={setDirtySocial}
        />
      )}
    </div>
  );
}
