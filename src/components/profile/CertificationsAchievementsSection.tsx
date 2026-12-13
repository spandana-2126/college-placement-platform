import { useRef, useState } from 'react';
import { Award, Download, ExternalLink, FileCheck2, Paperclip, Pencil, Plus, Trash2, Trophy, X } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import {
  deleteBinaryFile,
  formatFileSize,
  getBinaryFile,
  saveBinaryFile,
  triggerBlobDownload,
  validateCertificateFile,
} from '@/services/fileStorage';
import { createId, isValidUrl } from '@/services/profileService';
import type { AchievementCategory, AchievementEntry, CertificationEntry, UploadedFileMeta } from '@/types/profile';
import { ConfirmDialog } from './ConfirmDialog';
import { FormField, inputClassName, textareaClassName } from './FormControls';

const ACHIEVEMENT_CATEGORIES: AchievementCategory[] = [
  'Hackathons',
  'Technical competitions',
  'Awards',
  'Academic achievements',
  'Other relevant accomplishments',
];

interface CertificationsAchievementsSectionProps {
  certifications: CertificationEntry[];
  achievements: AchievementEntry[];
  onChangeCertifications: (next: CertificationEntry[]) => void;
  onChangeAchievements: (next: AchievementEntry[]) => void;
}

export function CertificationsAchievementsSection({
  certifications,
  achievements,
  onChangeCertifications,
  onChangeAchievements,
}: CertificationsAchievementsSectionProps) {
  // Certification form state
  const [certFormOpen, setCertFormOpen] = useState(false);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [cName, setCName] = useState('');
  const [cOrg, setCOrg] = useState('');
  const [cDate, setCDate] = useState('');
  const [cCredId, setCCredId] = useState('');
  const [cCredUrl, setCCredUrl] = useState('');
  const [cFileMeta, setCFileMeta] = useState<UploadedFileMeta | null>(null);
  const [cErrors, setCErrors] = useState<Record<string, string>>({});
  const [certUploading, setCertUploading] = useState(false);
  const [deleteCert, setDeleteCert] = useState<CertificationEntry | null>(null);
  const certFileInputRef = useRef<HTMLInputElement>(null);

  // Achievement form state
  const [achFormOpen, setAchFormOpen] = useState(false);
  const [editingAchId, setEditingAchId] = useState<string | null>(null);
  const [aTitle, setATitle] = useState('');
  const [aCategory, setACategory] = useState<AchievementCategory>('Hackathons');
  const [aDate, setADate] = useState('');
  const [aIssuer, setAIssuer] = useState('');
  const [aDesc, setADesc] = useState('');
  const [aErrors, setAErrors] = useState<Record<string, string>>({});
  const [deleteAch, setDeleteAch] = useState<AchievementEntry | null>(null);

  const openAddCert = () => {
    setEditingCertId(null);
    setCName('');
    setCOrg('');
    setCDate('');
    setCCredId('');
    setCCredUrl('');
    setCFileMeta(null);
    setCErrors({});
    setCertFormOpen(true);
  };

  const openEditCert = (cert: CertificationEntry) => {
    setEditingCertId(cert.id);
    setCName(cert.name);
    setCOrg(cert.issuingOrganization);
    setCDate(cert.issueDate);
    setCCredId(cert.credentialId);
    setCCredUrl(cert.credentialUrl);
    setCFileMeta(cert.certificateFile);
    setCErrors({});
    setCertFormOpen(true);
  };

  const handleCertFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationError = validateCertificateFile(file);
    if (validationError) {
      setCErrors((prev) => ({ ...prev, file: validationError }));
      return;
    }

    setCertUploading(true);
    setCErrors((prev) => ({ ...prev, file: '' }));
    try {
      const meta = await saveBinaryFile(file, cFileMeta?.fileId);
      setCFileMeta(meta);
    } catch (err) {
      setCErrors((prev) => ({
        ...prev,
        file: err instanceof Error ? err.message : 'Failed to store certificate file.',
      }));
    } finally {
      setCertUploading(false);
    }
  };

  const handleDownloadCertFile = async (meta: UploadedFileMeta) => {
    const blob = await getBinaryFile(meta.fileId);
    if (!blob) return;
    triggerBlobDownload(blob, meta.fileName);
  };

  const handleSaveCert = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!cName.trim()) errs.name = 'Certification name is required.';
    if (!cOrg.trim()) errs.issuingOrganization = 'Issuing organization is required.';
    if (cCredUrl.trim() && !isValidUrl(cCredUrl)) errs.credentialUrl = 'Enter a valid http:// or https:// URL.';

    if (Object.keys(errs).length > 0) {
      setCErrors(errs);
      return;
    }

    const entry: CertificationEntry = {
      id: editingCertId ?? createId('cert'),
      name: cName.trim(),
      issuingOrganization: cOrg.trim(),
      issueDate: cDate,
      credentialId: cCredId.trim(),
      credentialUrl: cCredUrl.trim(),
      certificateFile: cFileMeta,
    };

    if (editingCertId) {
      onChangeCertifications(certifications.map((c) => (c.id === editingCertId ? entry : c)));
    } else {
      onChangeCertifications([entry, ...certifications]);
    }
    setCertFormOpen(false);
  };

  const openAddAch = () => {
    setEditingAchId(null);
    setATitle('');
    setACategory('Hackathons');
    setADate('');
    setAIssuer('');
    setADesc('');
    setAErrors({});
    setAchFormOpen(true);
  };

  const openEditAch = (ach: AchievementEntry) => {
    setEditingAchId(ach.id);
    setATitle(ach.title);
    setACategory(ach.category);
    setADate(ach.date);
    setAIssuer(ach.issuerOrEvent);
    setADesc(ach.description);
    setAErrors({});
    setAchFormOpen(true);
  };

  const handleSaveAch = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!aTitle.trim()) errs.title = 'Achievement title is required.';
    if (!aDesc.trim()) errs.description = 'Description is required.';

    if (Object.keys(errs).length > 0) {
      setAErrors(errs);
      return;
    }

    const entry: AchievementEntry = {
      id: editingAchId ?? createId('ach'),
      title: aTitle.trim(),
      category: aCategory,
      date: aDate,
      issuerOrEvent: aIssuer.trim(),
      description: aDesc.trim(),
    };

    if (editingAchId) {
      onChangeAchievements(achievements.map((a) => (a.id === editingAchId ? entry : a)));
    } else {
      onChangeAchievements([entry, ...achievements]);
    }
    setAchFormOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Certifications */}
      <Card>
        <SectionHeader
          title="Certifications"
          subtitle="Verified technical certifications, credential IDs, and supporting documents"
          action={
            <Button type="button" size="sm" onClick={openAddCert}>
              <Plus size={15} /> Add Certification
            </Button>
          }
        />

        {certFormOpen && (
          <form onSubmit={handleSaveCert} className="mb-6 rounded-xl border border-accent-200 bg-accent-50/40 p-4" noValidate>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-navy-900">
                {editingCertId ? 'Edit Certification' : 'Add Certification'}
              </h3>
              <button
                type="button"
                onClick={() => setCertFormOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-600"
                aria-label="Close certification form"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="cert-name" label="Certification Name" required error={cErrors.name}>
                <input
                  id="cert-name"
                  type="text"
                  value={cName}
                  onChange={(e) => {
                    setCName(e.target.value);
                    setCErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder="e.g., Oracle Certified Java Programmer"
                  className={inputClassName(Boolean(cErrors.name))}
                />
              </FormField>

              <FormField id="cert-org" label="Issuing Organization" required error={cErrors.issuingOrganization}>
                <input
                  id="cert-org"
                  type="text"
                  value={cOrg}
                  onChange={(e) => {
                    setCOrg(e.target.value);
                    setCErrors((prev) => ({ ...prev, issuingOrganization: '' }));
                  }}
                  placeholder="e.g., AWS, Oracle, Coursera"
                  className={inputClassName(Boolean(cErrors.issuingOrganization))}
                />
              </FormField>

              <FormField id="cert-date" label="Issue Date">
                <input
                  id="cert-date"
                  type="month"
                  value={cDate}
                  onChange={(e) => setCDate(e.target.value)}
                  className={inputClassName()}
                />
              </FormField>

              <FormField id="cert-id" label="Credential ID (Optional)">
                <input
                  id="cert-id"
                  type="text"
                  value={cCredId}
                  onChange={(e) => setCCredId(e.target.value)}
                  placeholder="e.g., CERT-123456"
                  className={inputClassName()}
                />
              </FormField>

              <FormField id="cert-url" label="Credential Verification URL" error={cErrors.credentialUrl} className="sm:col-span-2">
                <input
                  id="cert-url"
                  type="url"
                  value={cCredUrl}
                  onChange={(e) => {
                    setCCredUrl(e.target.value);
                    setCErrors((prev) => ({ ...prev, credentialUrl: '' }));
                  }}
                  placeholder="https://www.credly.com/badges/..."
                  className={inputClassName(Boolean(cErrors.credentialUrl))}
                />
              </FormField>

              <div className="sm:col-span-2">
                <p className="mb-1.5 text-sm font-medium text-navy-900">Certificate File (Optional)</p>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex items-center gap-2.5 text-xs text-slate-600">
                    <Paperclip size={15} className="text-navy-700" />
                    {cFileMeta ? (
                      <span>
                        <strong className="text-navy-900">{cFileMeta.fileName}</strong> ({formatFileSize(cFileMeta.fileSize)})
                      </span>
                    ) : (
                      <span>Upload PDF, PNG, JPG, or WebP (max 5 MB)</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      ref={certFileInputRef}
                      type="file"
                      accept=".pdf,image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handleCertFileUpload}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={certUploading}
                      onClick={() => certFileInputRef.current?.click()}
                    >
                      {certUploading ? 'Uploading...' : cFileMeta ? 'Replace file' : 'Upload file'}
                    </Button>
                    {cFileMeta && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() => setCFileMeta(null)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
                {cErrors.file && <p className="mt-1 text-xs font-medium text-rose-600">{cErrors.file}</p>}
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setCertFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                {editingCertId ? 'Update Certification' : 'Save Certification'}
              </Button>
            </div>
          </form>
        )}

        {certifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
              <Award size={20} />
            </div>
            <p className="mt-3 text-sm font-medium text-navy-900">No certifications added</p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Add cloud, programming, or specialized course certifications with verification links.
            </p>
            <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={openAddCert}>
              <Plus size={14} /> Add certification
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {certifications.map((cert) => (
              <div key={cert.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-navy-900">{cert.name}</h3>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {cert.issuingOrganization}
                      {cert.issueDate ? ` · Issued ${cert.issueDate}` : ''}
                    </p>
                    {cert.credentialId && <p className="mt-1 text-xs text-slate-500">Credential ID: {cert.credentialId}</p>}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditCert(cert)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-50 hover:text-navy-700"
                      aria-label={`Edit ${cert.name}`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteCert(cert)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${cert.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {(cert.credentialUrl || cert.certificateFile) && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-2.5 text-xs font-medium">
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-accent-600 hover:text-accent-700"
                      >
                        <ExternalLink size={13} /> Verify Credential
                      </a>
                    )}
                    {cert.certificateFile && (
                      <button
                        type="button"
                        onClick={() => handleDownloadCertFile(cert.certificateFile!)}
                        className="inline-flex items-center gap-1 text-navy-700 hover:text-navy-900"
                      >
                        <FileCheck2 size={13} />
                        <span>{cert.certificateFile.fileName}</span>
                        <Download size={12} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Achievements */}
      <Card>
        <SectionHeader
          title="Achievements"
          subtitle="Hackathons, technical competitions, awards, and academic honors"
          action={
            <Button type="button" size="sm" onClick={openAddAch}>
              <Plus size={15} /> Add Achievement
            </Button>
          }
        />

        {achFormOpen && (
          <form onSubmit={handleSaveAch} className="mb-6 rounded-xl border border-accent-200 bg-accent-50/40 p-4" noValidate>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-navy-900">
                {editingAchId ? 'Edit Achievement' : 'Add Achievement'}
              </h3>
              <button
                type="button"
                onClick={() => setAchFormOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-600"
                aria-label="Close achievement form"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="ach-title" label="Achievement Title" required error={aErrors.title}>
                <input
                  id="ach-title"
                  type="text"
                  value={aTitle}
                  onChange={(e) => {
                    setATitle(e.target.value);
                    setAErrors((prev) => ({ ...prev, title: '' }));
                  }}
                  placeholder="e.g., 1st Runner-Up, National Coding Challenge"
                  className={inputClassName(Boolean(aErrors.title))}
                />
              </FormField>

              <FormField id="ach-category" label="Category">
                <select
                  id="ach-category"
                  value={aCategory}
                  onChange={(e) => setACategory(e.target.value as AchievementCategory)}
                  className={inputClassName()}
                >
                  {ACHIEVEMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField id="ach-issuer" label="Event / Organization">
                <input
                  id="ach-issuer"
                  type="text"
                  value={aIssuer}
                  onChange={(e) => setAIssuer(e.target.value)}
                  placeholder="e.g., IEEE, Smart India Hackathon"
                  className={inputClassName()}
                />
              </FormField>

              <FormField id="ach-date" label="Date">
                <input
                  id="ach-date"
                  type="month"
                  value={aDate}
                  onChange={(e) => setADate(e.target.value)}
                  className={inputClassName()}
                />
              </FormField>

              <FormField id="ach-desc" label="Description" required error={aErrors.description} className="sm:col-span-2">
                <textarea
                  id="ach-desc"
                  rows={2}
                  value={aDesc}
                  onChange={(e) => {
                    setADesc(e.target.value);
                    setAErrors((prev) => ({ ...prev, description: '' }));
                  }}
                  placeholder="Describe rank, team contribution, or recognition..."
                  className={textareaClassName(Boolean(aErrors.description))}
                />
              </FormField>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setAchFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                {editingAchId ? 'Update Achievement' : 'Save Achievement'}
              </Button>
            </div>
          </form>
        )}

        {achievements.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
              <Trophy size={20} />
            </div>
            <p className="mt-3 text-sm font-medium text-navy-900">No achievements added yet</p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Record hackathon wins, competitive programming rankings, scholarships, and awards.
            </p>
            <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={openAddAch}>
              <Plus size={14} /> Add achievement
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {achievements.map((ach) => (
              <div key={ach.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-navy-900">{ach.title}</h3>
                      <Badge tone="navy">{ach.category}</Badge>
                    </div>
                    {(ach.issuerOrEvent || ach.date) && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        {[ach.issuerOrEvent, ach.date].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditAch(ach)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-50 hover:text-navy-700"
                      aria-label={`Edit ${ach.title}`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteAch(ach)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${ach.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-600">{ach.description}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(deleteCert)}
        title="Delete Certification"
        description={`Remove "${deleteCert?.name ?? ''}" from your certifications?`}
        onCancel={() => setDeleteCert(null)}
        onConfirm={async () => {
          if (deleteCert) {
            if (deleteCert.certificateFile) {
              await deleteBinaryFile(deleteCert.certificateFile.fileId).catch(() => undefined);
            }
            onChangeCertifications(certifications.filter((c) => c.id !== deleteCert.id));
            setDeleteCert(null);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteAch)}
        title="Delete Achievement"
        description={`Remove "${deleteAch?.title ?? ''}" from your achievements?`}
        onCancel={() => setDeleteAch(null)}
        onConfirm={() => {
          if (deleteAch) {
            onChangeAchievements(achievements.filter((a) => a.id !== deleteAch.id));
            setDeleteAch(null);
          }
        }}
      />
    </div>
  );
}
