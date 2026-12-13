import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  FileText,
  Globe,
  Info,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/SectionHeader';
import {
  deleteBinaryFile,
  FILE_LIMITS,
  formatFileSize,
  getBinaryFile,
  saveBinaryFile,
  triggerBlobDownload,
  validatePdfFile,
} from '@/services/fileStorage';
import { createId, validateSocialProfiles } from '@/services/profileService';
import type { SocialProfiles, UploadedFileMeta } from '@/types/profile';
import { ConfirmDialog } from './ConfirmDialog';
import { FormField, inputClassName } from './FormControls';

interface DocumentsSocialSectionProps {
  uploadedResume: UploadedFileMeta | null;
  social: SocialProfiles;
  onChangeUploadedResume: (meta: UploadedFileMeta | null) => void;
  onSaveSocial: (next: SocialProfiles) => void;
  onDirtyChange?: (hasUnsaved: boolean) => void;
}

export function DocumentsSocialSection({
  uploadedResume,
  social,
  onChangeUploadedResume,
  onSaveSocial,
  onDirtyChange,
}: DocumentsSocialSectionProps) {
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [confirmRemoveResume, setConfirmRemoveResume] = useState(false);

  const [socialDraft, setSocialDraft] = useState<SocialProfiles>(social);
  const [socialErrors, setSocialErrors] = useState<{
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    otherLinks: Record<string, string>;
  }>({ otherLinks: {} });
  const [socialSavedFlash, setSocialSavedFlash] = useState(false);

  useEffect(() => {
    setSocialDraft(social);
  }, [social]);

  const isSocialDirty = JSON.stringify(socialDraft) !== JSON.stringify(social);

  useEffect(() => {
    onDirtyChange?.(isSocialDirty);
  }, [isSocialDirty, onDirtyChange]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleResumeUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationError = validatePdfFile(file, FILE_LIMITS.RESUME_MAX_BYTES);
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const meta = await saveBinaryFile(file, uploadedResume?.fileId);
      onChangeUploadedResume(meta);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to save resume PDF.');
    } finally {
      setUploading(false);
    }
  };

  const handlePreviewResume = async () => {
    if (!uploadedResume) return;
    setUploadError(null);
    try {
      const blob = await getBinaryFile(uploadedResume.fileId);
      if (!blob) {
        setUploadError('Stored PDF was not found in browser storage. Please re-upload your resume.');
        return;
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(blob));
    } catch {
      setUploadError('Unable to open resume preview.');
    }
  };

  const handleDownloadResume = async () => {
    if (!uploadedResume) return;
    setUploadError(null);
    const blob = await getBinaryFile(uploadedResume.fileId);
    if (!blob) {
      setUploadError('Stored PDF was not found in browser storage. Please re-upload your resume.');
      return;
    }
    triggerBlobDownload(blob, uploadedResume.fileName);
  };

  const handleRemoveResume = async () => {
    if (uploadedResume) {
      await deleteBinaryFile(uploadedResume.fileId).catch(() => undefined);
    }
    onChangeUploadedResume(null);
    setConfirmRemoveResume(false);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleSocialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateSocialProfiles(socialDraft);
    const hasTopErrors = Boolean(errs.linkedinUrl || errs.githubUrl || errs.portfolioUrl);
    const hasOtherErrors = Object.keys(errs.otherLinks).length > 0;
    if (hasTopErrors || hasOtherErrors) {
      setSocialErrors(errs);
      return;
    }
    onSaveSocial({
      linkedinUrl: socialDraft.linkedinUrl.trim(),
      githubUrl: socialDraft.githubUrl.trim(),
      portfolioUrl: socialDraft.portfolioUrl.trim(),
      otherLinks: socialDraft.otherLinks.map((l) => ({ ...l, label: l.label.trim(), url: l.url.trim() })),
    });
    setSocialSavedFlash(true);
    window.setTimeout(() => setSocialSavedFlash(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Resume & Documents */}
      <Card>
        <SectionHeader
          title="Resume & Documents"
          subtitle="Upload an existing PDF resume for recruiters, or generate one anytime with Save Resume"
        />

        <input
          ref={resumeInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={handleResumeUpload}
          aria-label="Upload PDF resume"
        />

        {uploadedResume ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-600">
                  <FileText size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-navy-900">{uploadedResume.fileName}</p>
                  <p className="text-xs text-slate-500">
                    {formatFileSize(uploadedResume.fileSize)} · Uploaded{' '}
                    {new Date(uploadedResume.uploadedAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={handlePreviewResume}>
                  <Eye size={14} /> Preview
                </Button>
                <Button type="button" variant="secondary" size="sm" onClick={handleDownloadResume}>
                  <Download size={14} /> Download
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={uploading}
                  onClick={() => resumeInputRef.current?.click()}
                >
                  <RefreshCw size={14} /> {uploading ? 'Uploading...' : 'Replace'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 hover:bg-rose-50"
                  onClick={() => setConfirmRemoveResume(true)}
                >
                  <Trash2 size={14} /> Remove
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/40 px-4 py-10 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
              <Upload size={20} />
            </div>
            <p className="mt-3 text-sm font-medium text-navy-900">Upload your existing PDF resume</p>
            <p className="mt-1 text-xs text-slate-500">PDF only (.pdf), up to {formatFileSize(FILE_LIMITS.RESUME_MAX_BYTES)}</p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-4"
              disabled={uploading}
              onClick={() => resumeInputRef.current?.click()}
            >
              <Upload size={14} /> {uploading ? 'Uploading...' : 'Choose PDF file'}
            </Button>
          </div>
        )}

        {uploadError && (
          <p className="mt-3 text-xs font-medium text-rose-600" role="alert">
            {uploadError}
          </p>
        )}

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500">
          <Info size={14} className="mt-0.5 shrink-0 text-navy-600" />
          <span>
            Uploaded PDFs and certificate files are stored locally in browser IndexedDB (separate from localStorage profile metadata)
            and persist across refreshes in this browser until cleared or synced to the Spring Boot backend.
          </span>
        </div>
      </Card>

      {/* Social Profiles */}
      <Card>
        <form onSubmit={handleSocialSubmit} noValidate>
          <SectionHeader
            title="Social & Developer Profiles"
            subtitle="Clickable links included on your profile and generated ATS resume"
            action={
              <div className="flex items-center gap-2">
                {isSocialDirty && <Badge tone="amber">Unsaved changes</Badge>}
                {socialSavedFlash && (
                  <Badge tone="green">
                    <Check size={12} className="mr-1" /> Saved
                  </Badge>
                )}
              </div>
            }
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FormField id="social-linkedin" label="LinkedIn Profile URL" error={socialErrors.linkedinUrl}>
              <input
                id="social-linkedin"
                type="url"
                value={socialDraft.linkedinUrl}
                onChange={(e) => {
                  setSocialDraft((prev) => ({ ...prev, linkedinUrl: e.target.value }));
                  setSocialErrors((prev) => ({ ...prev, linkedinUrl: undefined }));
                  setSocialSavedFlash(false);
                }}
                placeholder="https://www.linkedin.com/in/username"
                className={inputClassName(Boolean(socialErrors.linkedinUrl))}
              />
            </FormField>

            <FormField id="social-github" label="GitHub Profile URL" error={socialErrors.githubUrl}>
              <input
                id="social-github"
                type="url"
                value={socialDraft.githubUrl}
                onChange={(e) => {
                  setSocialDraft((prev) => ({ ...prev, githubUrl: e.target.value }));
                  setSocialErrors((prev) => ({ ...prev, githubUrl: undefined }));
                  setSocialSavedFlash(false);
                }}
                placeholder="https://github.com/username"
                className={inputClassName(Boolean(socialErrors.githubUrl))}
              />
            </FormField>

            <FormField id="social-portfolio" label="Portfolio Website URL" error={socialErrors.portfolioUrl}>
              <input
                id="social-portfolio"
                type="url"
                value={socialDraft.portfolioUrl}
                onChange={(e) => {
                  setSocialDraft((prev) => ({ ...prev, portfolioUrl: e.target.value }));
                  setSocialErrors((prev) => ({ ...prev, portfolioUrl: undefined }));
                  setSocialSavedFlash(false);
                }}
                placeholder="https://yourportfolio.dev"
                className={inputClassName(Boolean(socialErrors.portfolioUrl))}
              />
            </FormField>
          </div>

          {/* Optional other links */}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-sm font-medium text-navy-900">
                <Globe size={15} className="text-navy-700" /> Other Professional Links (Optional)
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setSocialDraft((prev) => ({
                    ...prev,
                    otherLinks: [...prev.otherLinks, { id: createId('lnk'), label: '', url: '' }],
                  }))
                }
              >
                <Plus size={14} /> Add Link
              </Button>
            </div>

            {socialDraft.otherLinks.length > 0 && (
              <div className="space-y-2.5">
                {socialDraft.otherLinks.map((item) => (
                  <div key={item.id} className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSocialDraft((prev) => ({
                            ...prev,
                            otherLinks: prev.otherLinks.map((l) => (l.id === item.id ? { ...l, label: val } : l)),
                          }));
                          setSocialErrors((prev) => ({
                            ...prev,
                            otherLinks: { ...prev.otherLinks, [item.id]: '' },
                          }));
                        }}
                        placeholder="Label (e.g., LeetCode)"
                        aria-label="Link label"
                        className={`${inputClassName(Boolean(socialErrors.otherLinks[item.id]))} sm:w-48`}
                      />
                      <input
                        type="url"
                        value={item.url}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSocialDraft((prev) => ({
                            ...prev,
                            otherLinks: prev.otherLinks.map((l) => (l.id === item.id ? { ...l, url: val } : l)),
                          }));
                          setSocialErrors((prev) => ({
                            ...prev,
                            otherLinks: { ...prev.otherLinks, [item.id]: '' },
                          }));
                        }}
                        placeholder="https://leetcode.com/u/username"
                        aria-label="Link URL"
                        className={inputClassName(Boolean(socialErrors.otherLinks[item.id]))}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSocialDraft((prev) => ({
                            ...prev,
                            otherLinks: prev.otherLinks.filter((l) => l.id !== item.id),
                          }))
                        }
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Remove link"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    {socialErrors.otherLinks[item.id] && (
                      <p className="text-xs font-medium text-rose-600">{socialErrors.otherLinks[item.id]}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            {isSocialDirty && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSocialDraft(social);
                  setSocialErrors({ otherLinks: {} });
                }}
              >
                <RotateCcw size={14} /> Discard
              </Button>
            )}
            <Button type="submit" size="sm" disabled={!isSocialDirty}>
              Save Social Profiles
            </Button>
          </div>
        </form>
      </Card>

      {/* PDF Preview Modal */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Uploaded resume preview"
        >
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-accent-600" />
                <p className="text-sm font-semibold text-navy-900">{uploadedResume?.fileName ?? 'Resume Preview'}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={handleDownloadResume}>
                  <Download size={14} /> Download
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(previewUrl);
                    setPreviewUrl(null);
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Close resume preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <iframe src={previewUrl} title="Uploaded Resume Preview" className="h-full w-full flex-1 bg-slate-100" />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmRemoveResume}
        title="Remove Uploaded Resume"
        description="Remove your uploaded PDF resume from PlaceIQ? Your profile data and Save Resume generator remain intact."
        confirmLabel="Remove Resume"
        onCancel={() => setConfirmRemoveResume(false)}
        onConfirm={handleRemoveResume}
      />
    </div>
  );
}
