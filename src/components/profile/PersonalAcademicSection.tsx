import { useEffect, useRef, useState } from 'react';
import { Camera, Check, GraduationCap, RotateCcw, Trash2, User } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { processProfileImage } from '@/services/fileStorage';
import { validateAcademicInfo, validatePersonalInfo } from '@/services/profileService';
import type { Branch } from '@/types';
import type { AcademicInfo, GenderOption, PersonalInfo } from '@/types/profile';
import { FormField, inputClassName } from './FormControls';

const BRANCH_OPTIONS: Branch[] = ['CSE', 'CSE (AI & ML)', 'ECE', 'EEE', 'IT', 'Mechanical', 'Civil'];
const GENDER_OPTIONS: GenderOption[] = ['Female', 'Male', 'Non-binary', 'Prefer not to say'];

interface PersonalAcademicSectionProps {
  personal: PersonalInfo;
  academic: AcademicInfo;
  onSavePersonal: (next: PersonalInfo) => void;
  onSaveAcademic: (next: AcademicInfo) => void;
  onDirtyChange?: (hasUnsaved: boolean) => void;
}

export function PersonalAcademicSection({
  personal,
  academic,
  onSavePersonal,
  onSaveAcademic,
  onDirtyChange,
}: PersonalAcademicSectionProps) {
  const [personalDraft, setPersonalDraft] = useState<PersonalInfo>(personal);
  const [academicDraft, setAcademicDraft] = useState<AcademicInfo>(academic);
  const [personalErrors, setPersonalErrors] = useState<Partial<Record<keyof PersonalInfo, string>>>({});
  const [academicErrors, setAcademicErrors] = useState<Partial<Record<keyof AcademicInfo, string>>>({});
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [personalSavedFlash, setPersonalSavedFlash] = useState(false);
  const [academicSavedFlash, setAcademicSavedFlash] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPersonalDraft(personal);
  }, [personal]);

  useEffect(() => {
    setAcademicDraft(academic);
  }, [academic]);

  const isPersonalDirty = JSON.stringify(personalDraft) !== JSON.stringify(personal);
  const isAcademicDirty = JSON.stringify(academicDraft) !== JSON.stringify(academic);

  useEffect(() => {
    onDirtyChange?.(isPersonalDirty || isAcademicDirty);
  }, [isPersonalDirty, isAcademicDirty, onDirtyChange]);

  const updatePersonal = <K extends keyof PersonalInfo>(field: K, value: PersonalInfo[K]) => {
    setPersonalDraft((prev) => ({ ...prev, [field]: value }));
    setPersonalErrors((prev) => ({ ...prev, [field]: undefined }));
    setPersonalSavedFlash(false);
  };

  const updateAcademic = <K extends keyof AcademicInfo>(field: K, value: AcademicInfo[K]) => {
    setAcademicDraft((prev) => ({ ...prev, [field]: value }));
    setAcademicErrors((prev) => ({ ...prev, [field]: undefined }));
    setAcademicSavedFlash(false);
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setAvatarError(null);
    try {
      const dataUrl = await processProfileImage(file);
      updatePersonal('profilePictureDataUrl', dataUrl);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handlePersonalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validatePersonalInfo(personalDraft);
    if (Object.keys(errors).length > 0) {
      setPersonalErrors(errors);
      return;
    }
    onSavePersonal(personalDraft);
    setPersonalSavedFlash(true);
    window.setTimeout(() => setPersonalSavedFlash(false), 3000);
  };

  const handleAcademicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateAcademicInfo(academicDraft);
    if (Object.keys(errors).length > 0) {
      setAcademicErrors(errors);
      return;
    }
    onSaveAcademic(academicDraft);
    setAcademicSavedFlash(true);
    window.setTimeout(() => setAcademicSavedFlash(false), 3000);
  };

  const initials = personalDraft.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="space-y-6">
      {/* Personal Information */}
      <Card>
        <form onSubmit={handlePersonalSubmit} noValidate>
          <SectionHeader
            title="Personal Information"
            subtitle="Contact and identity details displayed on your placement profile and resume"
            action={
              <div className="flex items-center gap-2">
                {isPersonalDirty && <Badge tone="amber">Unsaved changes</Badge>}
                {personalSavedFlash && (
                  <Badge tone="green">
                    <Check size={12} className="mr-1" /> Saved
                  </Badge>
                )}
              </div>
            }
          />

          {/* Profile Picture */}
          <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-navy-700 text-lg font-semibold text-white ring-2 ring-white shadow-sm">
              {personalDraft.profilePictureDataUrl ? (
                <img
                  src={personalDraft.profilePictureDataUrl}
                  alt={personalDraft.fullName || 'Student profile'}
                  className="h-full w-full object-cover"
                />
              ) : initials ? (
                initials
              ) : (
                <User size={24} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-navy-900">Profile Picture</p>
              <p className="text-xs text-slate-500">PNG, JPG, or WebP up to 2 MB. Compressed locally for fast loading.</p>
              {avatarError && <p className="mt-1 text-xs font-medium text-rose-600">{avatarError}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleAvatarUpload}
                aria-label="Upload profile picture"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => avatarInputRef.current?.click()}
              >
                <Camera size={14} /> {personalDraft.profilePictureDataUrl ? 'Change photo' : 'Upload photo'}
              </Button>
              {personalDraft.profilePictureDataUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => updatePersonal('profilePictureDataUrl', null)}
                  className="text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 size={14} /> Remove
                </Button>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FormField id="fullName" label="Full Name" required error={personalErrors.fullName}>
              <input
                id="fullName"
                type="text"
                value={personalDraft.fullName}
                onChange={(e) => updatePersonal('fullName', e.target.value)}
                placeholder="e.g., Ananya Reddy"
                className={inputClassName(Boolean(personalErrors.fullName))}
              />
            </FormField>

            <FormField id="email" label="Email Address" required error={personalErrors.email}>
              <input
                id="email"
                type="email"
                value={personalDraft.email}
                onChange={(e) => updatePersonal('email', e.target.value)}
                placeholder="student@college.edu"
                className={inputClassName(Boolean(personalErrors.email))}
              />
            </FormField>

            <FormField id="phone" label="Phone Number" required error={personalErrors.phone}>
              <input
                id="phone"
                type="tel"
                value={personalDraft.phone}
                onChange={(e) => updatePersonal('phone', e.target.value)}
                placeholder="+91 98480 12345"
                className={inputClassName(Boolean(personalErrors.phone))}
              />
            </FormField>

            <FormField id="dateOfBirth" label="Date of Birth">
              <input
                id="dateOfBirth"
                type="date"
                value={personalDraft.dateOfBirth}
                onChange={(e) => updatePersonal('dateOfBirth', e.target.value)}
                className={inputClassName()}
              />
            </FormField>

            <FormField id="gender" label="Gender">
              <select
                id="gender"
                value={personalDraft.gender}
                onChange={(e) => updatePersonal('gender', e.target.value as GenderOption)}
                className={inputClassName()}
              >
                <option value="">Select gender</option>
                {GENDER_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField id="city" label="City" required error={personalErrors.city}>
              <input
                id="city"
                type="text"
                value={personalDraft.city}
                onChange={(e) => updatePersonal('city', e.target.value)}
                placeholder="e.g., Hyderabad"
                className={inputClassName(Boolean(personalErrors.city))}
              />
            </FormField>

            <FormField id="state" label="State">
              <input
                id="state"
                type="text"
                value={personalDraft.state}
                onChange={(e) => updatePersonal('state', e.target.value)}
                placeholder="e.g., Telangana"
                className={inputClassName()}
              />
            </FormField>

            <FormField id="country" label="Country" required error={personalErrors.country}>
              <input
                id="country"
                type="text"
                value={personalDraft.country}
                onChange={(e) => updatePersonal('country', e.target.value)}
                placeholder="e.g., India"
                className={inputClassName(Boolean(personalErrors.country))}
              />
            </FormField>

            <FormField id="currentAddress" label="Current Address" className="sm:col-span-2 lg:col-span-3">
              <input
                id="currentAddress"
                type="text"
                value={personalDraft.currentAddress}
                onChange={(e) => updatePersonal('currentAddress', e.target.value)}
                placeholder="Street, area, landmark"
                className={inputClassName()}
              />
            </FormField>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            {isPersonalDirty && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setPersonalDraft(personal);
                  setPersonalErrors({});
                }}
              >
                <RotateCcw size={14} /> Discard
              </Button>
            )}
            <Button type="submit" size="sm" disabled={!isPersonalDirty}>
              Save Personal Info
            </Button>
          </div>
        </form>
      </Card>

      {/* Academic Information */}
      <Card>
        <form onSubmit={handleAcademicSubmit} noValidate>
          <SectionHeader
            title="Academic Information"
            subtitle="Used for placement eligibility matching and your resume Education section"
            action={
              <div className="flex items-center gap-2">
                {isAcademicDirty && <Badge tone="amber">Unsaved changes</Badge>}
                {academicSavedFlash && (
                  <Badge tone="green">
                    <Check size={12} className="mr-1" /> Saved
                  </Badge>
                )}
              </div>
            }
          />

          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-navy-100 bg-navy-50/50 px-4 py-3 text-xs text-navy-800">
            <GraduationCap size={16} className="shrink-0 text-navy-700" />
            <span>
              Eligibility Snapshot: <strong>{academicDraft.branch}</strong> · CGPA{' '}
              <strong>{Number.isFinite(academicDraft.cgpa) ? academicDraft.cgpa.toFixed(2) : '0.00'}</strong> · Active Backlogs:{' '}
              <strong>{academicDraft.activeBacklogs}</strong>
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FormField id="collegeName" label="College Name" required error={academicErrors.collegeName} className="sm:col-span-2">
              <input
                id="collegeName"
                type="text"
                value={academicDraft.collegeName}
                onChange={(e) => updateAcademic('collegeName', e.target.value)}
                className={inputClassName(Boolean(academicErrors.collegeName))}
              />
            </FormField>

            <FormField id="rollNumber" label="Roll / Registration Number" required error={academicErrors.rollNumber}>
              <input
                id="rollNumber"
                type="text"
                value={academicDraft.rollNumber}
                onChange={(e) => updateAcademic('rollNumber', e.target.value)}
                className={inputClassName(Boolean(academicErrors.rollNumber))}
              />
            </FormField>

            <FormField id="universityName" label="University Name" required error={academicErrors.universityName} className="sm:col-span-2">
              <input
                id="universityName"
                type="text"
                value={academicDraft.universityName}
                onChange={(e) => updateAcademic('universityName', e.target.value)}
                className={inputClassName(Boolean(academicErrors.universityName))}
              />
            </FormField>

            <FormField id="degree" label="Degree" required error={academicErrors.degree}>
              <input
                id="degree"
                type="text"
                value={academicDraft.degree}
                onChange={(e) => updateAcademic('degree', e.target.value)}
                placeholder="e.g., B.Tech, B.E., MCA"
                className={inputClassName(Boolean(academicErrors.degree))}
              />
            </FormField>

            <FormField id="branch" label="Department / Branch" required>
              <select
                id="branch"
                value={academicDraft.branch}
                onChange={(e) => updateAcademic('branch', e.target.value as Branch)}
                className={inputClassName()}
              >
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField id="currentYear" label="Current Academic Year" required error={academicErrors.currentYear}>
              <input
                id="currentYear"
                type="number"
                min={1}
                max={6}
                value={academicDraft.currentYear}
                onChange={(e) => updateAcademic('currentYear', Number(e.target.value))}
                className={inputClassName(Boolean(academicErrors.currentYear))}
              />
            </FormField>

            <FormField id="currentSemester" label="Current Semester" required error={academicErrors.currentSemester}>
              <input
                id="currentSemester"
                type="number"
                min={1}
                max={12}
                value={academicDraft.currentSemester}
                onChange={(e) => updateAcademic('currentSemester', Number(e.target.value))}
                className={inputClassName(Boolean(academicErrors.currentSemester))}
              />
            </FormField>

            <FormField id="graduationYear" label="Graduation Year" required error={academicErrors.graduationYear}>
              <input
                id="graduationYear"
                type="number"
                min={2020}
                max={2035}
                value={academicDraft.graduationYear}
                onChange={(e) => updateAcademic('graduationYear', Number(e.target.value))}
                className={inputClassName(Boolean(academicErrors.graduationYear))}
              />
            </FormField>

            <FormField id="cgpa" label="Current CGPA (0–10)" required error={academicErrors.cgpa}>
              <input
                id="cgpa"
                type="number"
                step="0.01"
                min={0}
                max={10}
                value={academicDraft.cgpa}
                onChange={(e) => updateAcademic('cgpa', Number(e.target.value))}
                className={inputClassName(Boolean(academicErrors.cgpa))}
              />
            </FormField>

            <FormField id="tenthPercentage" label="10th Percentage (%)" required error={academicErrors.tenthPercentage}>
              <input
                id="tenthPercentage"
                type="number"
                step="0.1"
                min={0}
                max={100}
                value={academicDraft.tenthPercentage}
                onChange={(e) => updateAcademic('tenthPercentage', Number(e.target.value))}
                className={inputClassName(Boolean(academicErrors.tenthPercentage))}
              />
            </FormField>

            <FormField
              id="intermediatePercentage"
              label="Intermediate / Diploma (%)"
              required
              error={academicErrors.intermediatePercentage}
            >
              <input
                id="intermediatePercentage"
                type="number"
                step="0.1"
                min={0}
                max={100}
                value={academicDraft.intermediatePercentage}
                onChange={(e) => updateAcademic('intermediatePercentage', Number(e.target.value))}
                className={inputClassName(Boolean(academicErrors.intermediatePercentage))}
              />
            </FormField>

            <FormField id="activeBacklogs" label="Active Backlogs" required error={academicErrors.activeBacklogs}>
              <input
                id="activeBacklogs"
                type="number"
                min={0}
                max={30}
                step={1}
                value={academicDraft.activeBacklogs}
                onChange={(e) => updateAcademic('activeBacklogs', Number(e.target.value))}
                className={inputClassName(Boolean(academicErrors.activeBacklogs))}
              />
            </FormField>

            <FormField id="historyOfBacklogs" label="History of Backlogs">
              <select
                id="historyOfBacklogs"
                value={academicDraft.historyOfBacklogs}
                onChange={(e) => updateAcademic('historyOfBacklogs', e.target.value as 'No' | 'Yes')}
                className={inputClassName()}
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </FormField>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            {isAcademicDirty && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setAcademicDraft(academic);
                  setAcademicErrors({});
                }}
              >
                <RotateCcw size={14} /> Discard
              </Button>
            )}
            <Button type="submit" size="sm" disabled={!isAcademicDirty}>
              Save Academic Info
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
