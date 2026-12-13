import { triggerBlobDownload } from '@/services/fileStorage';
import { isValidEmail, isValidPhone } from '@/services/profileService';
import type { SkillCategory, SkillEntry, StudentFullProfile } from '@/types/profile';
import { PdfDocumentWriter, type PdfFont, type RgbColor } from './pdfWriter';

const COLOR_PRIMARY: RgbColor = { r: 0.06, g: 0.09, b: 0.16 }; // #0F172A
const COLOR_BODY: RgbColor = { r: 0.15, g: 0.2, b: 0.28 }; // #263347
const COLOR_MUTED: RgbColor = { r: 0.35, g: 0.42, b: 0.51 }; // #596B82
const COLOR_LINK: RgbColor = { r: 0.11, g: 0.25, b: 0.48 }; // #1C407A
const COLOR_RULE: RgbColor = { r: 0.78, g: 0.82, b: 0.88 }; // #C7D1E0

const MARGIN_X = 40;
const MARGIN_TOP = 38;
const MARGIN_BOTTOM = 38;

const SKILL_CATEGORY_ORDER: SkillCategory[] = [
  'Programming Languages',
  'Frameworks and Libraries',
  'Databases',
  'Development Tools',
  'Core Computer Science Subjects',
  'Soft Skills',
];

export interface ResumeValidationResult {
  valid: boolean;
  missingRequirements: string[];
}

export interface ResumeGenerationResult {
  fileName: string;
  pageCount: number;
}

export function validateProfileForResume(profile: StudentFullProfile): ResumeValidationResult {
  const missing: string[] = [];

  if (!profile.personal.fullName.trim()) {
    missing.push('Full Name (Personal Information)');
  }
  if (!profile.personal.email.trim() || !isValidEmail(profile.personal.email)) {
    missing.push('Valid Email Address (Personal Information)');
  }
  if (!profile.personal.phone.trim() || !isValidPhone(profile.personal.phone)) {
    missing.push('Valid Phone Number (Personal Information)');
  }
  if (!profile.academic.collegeName.trim() || !profile.academic.degree.trim()) {
    missing.push('College Name and Degree (Academic Information)');
  }

  const hasContent =
    profile.skills.length > 0 ||
    profile.projects.length > 0 ||
    profile.experiences.length > 0 ||
    profile.certifications.length > 0;

  if (!hasContent) {
    missing.push('At least one Technical Skill, Project, Experience, or Certification');
  }

  return {
    valid: missing.length === 0,
    missingRequirements: missing,
  };
}

function formatMonthYear(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const match = /^(\d{4})-(\d{2})/.exec(trimmed);
  if (!match) return trimmed;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (monthIdx < 0 || monthIdx > 11) return trimmed;
  return `${months[monthIdx]} ${year}`;
}

function formatDuration(start: string, end: string, isOngoing = false): string {
  const s = formatMonthYear(start);
  const e = isOngoing ? 'Present' : formatMonthYear(end);
  if (s && e) return `${s} - ${e}`;
  return s || e || '';
}

function buildProfessionalSummary(profile: StudentFullProfile): string {
  const { academic, skills, projects, experiences } = profile;
  const degreeBranch = [academic.degree.trim(), academic.branch.trim()].filter(Boolean).join(' ');
  const parts: string[] = [];

  let opening = degreeBranch ? `${degreeBranch} student` : 'Engineering student';
  if (academic.collegeName.trim()) {
    opening += ` at ${academic.collegeName.trim()}`;
  }
  if (academic.graduationYear > 0) {
    opening += ` (Class of ${academic.graduationYear})`;
  }
  if (academic.cgpa > 0) {
    opening += ` with a ${academic.cgpa.toFixed(2)} CGPA`;
  }
  parts.push(`${opening}.`);

  const topSkills = skills
    .filter((s) => s.name.trim())
    .slice(0, 6)
    .map((s) => s.name.trim());
  if (topSkills.length > 0) {
    parts.push(`Proficient in ${topSkills.join(', ')}.`);
  }

  if (experiences.length > 0) {
    const latest = experiences[0];
    if (latest.role.trim() && latest.companyName.trim()) {
      parts.push(`Completed ${latest.role.trim()} work at ${latest.companyName.trim()}.`);
    }
  } else if (projects.length > 0) {
    parts.push(
      `Built ${projects.length} software ${projects.length === 1 ? 'project' : 'projects'} applying end-to-end engineering practices.`,
    );
  }

  parts.push('Seeking Software Development Engineer internship and entry-level roles.');
  return parts.join(' ');
}

function splitBullets(description: string): string[] {
  const cleaned = description.trim();
  if (!cleaned) return [];
  const rawLines = cleaned
    .split(/\n+/)
    .map((line) => line.replace(/^[\u2022\-*]\s*/, '').trim())
    .filter(Boolean);

  if (rawLines.length > 1) return rawLines;

  // Split multi-sentence single paragraph into crisp ATS bullets if long
  const sentences = cleaned
    .split(/(?<=\.)\s+(?=[A-Z0-9])/)
    .map((s) => s.trim())
    .filter(Boolean);
  return sentences.length > 1 ? sentences : rawLines;
}

function sanitizeFilename(fullName: string): string {
  const base = fullName
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return `${base || 'Student'}_Resume.pdf`;
}

function compactUrlLabel(url: string): string {
  return url.trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
}

export function generateAndDownloadResume(profile: StudentFullProfile): ResumeGenerationResult {
  const validation = validateProfileForResume(profile);
  if (!validation.valid) {
    throw new Error(`Incomplete profile: ${validation.missingRequirements.join('; ')}`);
  }

  const pdf = new PdfDocumentWriter();
  const contentWidth = pdf.pageWidth - MARGIN_X * 2;
  let y = pdf.pageHeight - MARGIN_TOP;

  const ensureSpace = (neededHeight: number) => {
    if (y - neededHeight < MARGIN_BOTTOM) {
      pdf.addPage();
      y = pdf.pageHeight - MARGIN_TOP;
    }
  };

  const drawWrapped = (
    text: string,
    x: number,
    font: PdfFont,
    size: number,
    color: RgbColor,
    maxWidth: number,
    lineHeight: number,
  ) => {
    const lines = pdf.wrapText(text, font, size, maxWidth);
    for (const line of lines) {
      ensureSpace(lineHeight);
      pdf.drawText(line, x, y, font, size, color);
      y -= lineHeight;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(34);
    y -= 6;
    pdf.drawText(title.toUpperCase(), MARGIN_X, y, 'F2', 10.5, COLOR_PRIMARY);
    y -= 4;
    pdf.drawLine(MARGIN_X, y, pdf.pageWidth - MARGIN_X, y, 0.75, COLOR_RULE);
    y -= 13;
  };

  // 1. HEADER
  const name = profile.personal.fullName.trim();
  const nameSize = 18.5;
  const nameWidth = pdf.measureText(name, 'F2', nameSize);
  const nameX = Math.max(MARGIN_X, (pdf.pageWidth - nameWidth) / 2);
  pdf.drawText(name, nameX, y, 'F2', nameSize, COLOR_PRIMARY);
  y -= 17;

  // Contact row (centered with clickable mailto)
  const locationParts = [profile.personal.city, profile.personal.state, profile.personal.country]
    .map((v) => v.trim())
    .filter(Boolean);
  const contactItems: Array<{ label: string; url?: string }> = [];
  if (profile.personal.phone.trim()) contactItems.push({ label: profile.personal.phone.trim() });
  if (profile.personal.email.trim()) {
    contactItems.push({ label: profile.personal.email.trim(), url: `mailto:${profile.personal.email.trim()}` });
  }
  if (locationParts.length > 0) contactItems.push({ label: locationParts.join(', ') });

  const drawCenteredInlineItems = (items: Array<{ label: string; url?: string }>, size: number) => {
    if (items.length === 0) return;
    const sep = '  |  ';
    const sepWidth = pdf.measureText(sep, 'F1', size);
    const totalWidth =
      items.reduce((acc, item) => acc + pdf.measureText(item.label, 'F1', size), 0) +
      sepWidth * Math.max(0, items.length - 1);

    if (totalWidth <= contentWidth) {
      let cursorX = (pdf.pageWidth - totalWidth) / 2;
      items.forEach((item, idx) => {
        if (item.url) {
          cursorX += pdf.drawLinkText(item.label, cursorX, y, 'F1', size, COLOR_LINK, item.url);
        } else {
          pdf.drawText(item.label, cursorX, y, 'F1', size, COLOR_MUTED);
          cursorX += pdf.measureText(item.label, 'F1', size);
        }
        if (idx < items.length - 1) {
          pdf.drawText(sep, cursorX, y, 'F1', size, COLOR_MUTED);
          cursorX += sepWidth;
        }
      });
      y -= 13;
    } else {
      const joined = items.map((i) => i.label).join('  |  ');
      drawWrapped(joined, MARGIN_X, 'F1', size, COLOR_MUTED, contentWidth, 12);
    }
  };

  drawCenteredInlineItems(contactItems, 9);

  // Social links row (clickable)
  const linkItems: Array<{ label: string; url: string }> = [];
  if (profile.social.linkedinUrl.trim()) {
    linkItems.push({ label: compactUrlLabel(profile.social.linkedinUrl), url: profile.social.linkedinUrl.trim() });
  }
  if (profile.social.githubUrl.trim()) {
    linkItems.push({ label: compactUrlLabel(profile.social.githubUrl), url: profile.social.githubUrl.trim() });
  }
  if (profile.social.portfolioUrl.trim()) {
    linkItems.push({ label: compactUrlLabel(profile.social.portfolioUrl), url: profile.social.portfolioUrl.trim() });
  }
  for (const extra of profile.social.otherLinks) {
    if (extra.label.trim() && extra.url.trim()) {
      linkItems.push({ label: `${extra.label.trim()}: ${compactUrlLabel(extra.url)}`, url: extra.url.trim() });
    }
  }
  drawCenteredInlineItems(linkItems, 8.8);
  y -= 2;

  // 2. PROFESSIONAL SUMMARY
  const summary = buildProfessionalSummary(profile);
  if (summary) {
    drawSectionHeading('Professional Summary');
    drawWrapped(summary, MARGIN_X, 'F1', 9.5, COLOR_BODY, contentWidth, 13);
  }

  // 3. EDUCATION
  const { academic } = profile;
  if (academic.collegeName.trim() || academic.degree.trim()) {
    drawSectionHeading('Education');
    ensureSpace(38);

    const collegeLine = academic.collegeName.trim() || academic.universityName.trim();
    const gradText = academic.graduationYear > 0 ? `Expected ${academic.graduationYear}` : '';
    const gradWidth = gradText ? pdf.measureText(gradText, 'F1', 9.2) : 0;

    pdf.drawText(collegeLine, MARGIN_X, y, 'F2', 10, COLOR_PRIMARY);
    if (gradText) {
      pdf.drawText(gradText, pdf.pageWidth - MARGIN_X - gradWidth, y, 'F1', 9.2, COLOR_MUTED);
    }
    y -= 13;

    const degreeLineParts = [
      [academic.degree.trim(), academic.branch.trim()].filter(Boolean).join(' in '),
      academic.universityName.trim() && academic.universityName.trim() !== collegeLine
        ? academic.universityName.trim()
        : '',
    ].filter(Boolean);

    const scoreParts: string[] = [];
    if (academic.cgpa > 0) scoreParts.push(`CGPA: ${academic.cgpa.toFixed(2)} / 10.0`);
    if (academic.intermediatePercentage > 0) scoreParts.push(`XII / Diploma: ${academic.intermediatePercentage}%`);
    if (academic.tenthPercentage > 0) scoreParts.push(`X: ${academic.tenthPercentage}%`);

    if (degreeLineParts.length > 0) {
      drawWrapped(degreeLineParts.join(' · '), MARGIN_X, 'F1', 9.5, COLOR_BODY, contentWidth, 12.5);
    }
    if (scoreParts.length > 0) {
      drawWrapped(scoreParts.join('  |  '), MARGIN_X, 'F1', 9, COLOR_MUTED, contentWidth, 12);
    }
  }

  // 4. TECHNICAL SKILLS
  const groupedSkills = SKILL_CATEGORY_ORDER.map((category) => ({
    category,
    items: profile.skills.filter((s: SkillEntry) => s.category === category && s.name.trim()),
  })).filter((g) => g.items.length > 0);

  if (groupedSkills.length > 0) {
    drawSectionHeading('Technical Skills');
    for (const group of groupedSkills) {
      ensureSpace(14);
      const label = `${group.category}: `;
      const labelWidth = pdf.measureText(label, 'F2', 9.3);
      const values = group.items.map((s) => s.name.trim()).join(', ');
      const wrappedValues = pdf.wrapText(values, 'F1', 9.3, contentWidth - labelWidth);

      pdf.drawText(label, MARGIN_X, y, 'F2', 9.3, COLOR_PRIMARY);
      if (wrappedValues.length > 0) {
        pdf.drawText(wrappedValues[0], MARGIN_X + labelWidth, y, 'F1', 9.3, COLOR_BODY);
      }
      y -= 13;
      for (let i = 1; i < wrappedValues.length; i += 1) {
        ensureSpace(13);
        pdf.drawText(wrappedValues[i], MARGIN_X + labelWidth, y, 'F1', 9.3, COLOR_BODY);
        y -= 13;
      }
    }
  }

  // 5. INTERNSHIPS & PROFESSIONAL EXPERIENCE
  if (profile.experiences.length > 0) {
    drawSectionHeading('Experience');
    for (const exp of profile.experiences) {
      ensureSpace(36);
      const title = `${exp.role.trim()}${exp.companyName.trim() ? ` - ${exp.companyName.trim()}` : ''}`;
      const duration = formatDuration(exp.startDate, exp.endDate, exp.currentlyWorking);
      const rightMeta = [exp.employmentType, duration].filter(Boolean).join(' | ');
      const rightWidth = rightMeta ? pdf.measureText(rightMeta, 'F1', 9) : 0;

      pdf.drawText(title, MARGIN_X, y, 'F2', 10, COLOR_PRIMARY);
      if (rightMeta) {
        pdf.drawText(rightMeta, pdf.pageWidth - MARGIN_X - rightWidth, y, 'F1', 9, COLOR_MUTED);
      }
      y -= 13;

      for (const bullet of splitBullets(exp.description)) {
        const bulletLines = pdf.wrapText(bullet, 'F1', 9.3, contentWidth - 12);
        bulletLines.forEach((line, idx) => {
          ensureSpace(12.5);
          if (idx === 0) {
            pdf.drawText('•', MARGIN_X + 2, y, 'F1', 9.3, COLOR_BODY);
          }
          pdf.drawText(line, MARGIN_X + 12, y, 'F1', 9.3, COLOR_BODY);
          y -= 12.5;
        });
      }

      if (exp.technologies.length > 0) {
        drawWrapped(`Technologies: ${exp.technologies.join(', ')}`, MARGIN_X + 12, 'F3', 8.8, COLOR_MUTED, contentWidth - 12, 12);
      }
      y -= 4;
    }
  }

  // 6. PROJECTS
  if (profile.projects.length > 0) {
    drawSectionHeading('Projects');
    for (const proj of profile.projects) {
      ensureSpace(36);
      const duration = formatDuration(proj.startDate, proj.endDate, proj.status === 'In Progress');
      const rightLabel = duration || proj.status;
      const rightWidth = rightLabel ? pdf.measureText(rightLabel, 'F1', 9) : 0;

      pdf.drawText(proj.title.trim(), MARGIN_X, y, 'F2', 10, COLOR_PRIMARY);
      if (rightLabel) {
        pdf.drawText(rightLabel, pdf.pageWidth - MARGIN_X - rightWidth, y, 'F1', 9, COLOR_MUTED);
      }
      y -= 12.5;

      // Project links & stack subline
      const hasLinks = Boolean(proj.githubUrl.trim() || proj.liveUrl.trim());
      if (hasLinks || proj.technologies.length > 0) {
        ensureSpace(12);
        let cursorX = MARGIN_X;
        if (proj.githubUrl.trim()) {
          cursorX += pdf.drawLinkText('GitHub', cursorX, y, 'F1', 8.8, COLOR_LINK, proj.githubUrl.trim());
        }
        if (proj.githubUrl.trim() && proj.liveUrl.trim()) {
          pdf.drawText('  |  ', cursorX, y, 'F1', 8.8, COLOR_MUTED);
          cursorX += pdf.measureText('  |  ', 'F1', 8.8);
        }
        if (proj.liveUrl.trim()) {
          cursorX += pdf.drawLinkText('Live Demo', cursorX, y, 'F1', 8.8, COLOR_LINK, proj.liveUrl.trim());
        }
        if (proj.technologies.length > 0) {
          const prefix = hasLinks ? '  |  ' : '';
          const stackText = `${prefix}Stack: ${proj.technologies.join(', ')}`;
          const remaining = pdf.pageWidth - MARGIN_X - cursorX;
          if (pdf.measureText(stackText, 'F3', 8.8) <= remaining) {
            pdf.drawText(stackText, cursorX, y, 'F3', 8.8, COLOR_MUTED);
            y -= 12.5;
          } else {
            y -= 12;
            drawWrapped(`Stack: ${proj.technologies.join(', ')}`, MARGIN_X, 'F3', 8.8, COLOR_MUTED, contentWidth, 12);
          }
        } else {
          y -= 12.5;
        }
      }

      for (const bullet of splitBullets(proj.description)) {
        const bulletLines = pdf.wrapText(bullet, 'F1', 9.3, contentWidth - 12);
        bulletLines.forEach((line, idx) => {
          ensureSpace(12.5);
          if (idx === 0) {
            pdf.drawText('•', MARGIN_X + 2, y, 'F1', 9.3, COLOR_BODY);
          }
          pdf.drawText(line, MARGIN_X + 12, y, 'F1', 9.3, COLOR_BODY);
          y -= 12.5;
        });
      }
      y -= 4;
    }
  }

  // 7. CERTIFICATIONS & ACHIEVEMENTS
  if (profile.certifications.length > 0 || profile.achievements.length > 0) {
    drawSectionHeading('Certifications & Achievements');

    for (const cert of profile.certifications) {
      ensureSpace(16);
      const dateLabel = formatMonthYear(cert.issueDate);
      const parts = [
        cert.name.trim(),
        cert.issuingOrganization.trim() ? `- ${cert.issuingOrganization.trim()}` : '',
        dateLabel ? `(${dateLabel})` : '',
        cert.credentialId.trim() ? `[ID: ${cert.credentialId.trim()}]` : '',
      ].filter(Boolean);

      const lineText = parts.join(' ');
      const wrapped = pdf.wrapText(lineText, 'F1', 9.3, contentWidth - 12);
      wrapped.forEach((line, idx) => {
        ensureSpace(12.5);
        if (idx === 0) pdf.drawText('•', MARGIN_X + 2, y, 'F1', 9.3, COLOR_BODY);
        pdf.drawText(line, MARGIN_X + 12, y, 'F1', 9.3, COLOR_BODY);
        y -= 12.5;
      });
      if (cert.credentialUrl.trim()) {
        ensureSpace(12);
        pdf.drawLinkText('View Credential', MARGIN_X + 12, y, 'F1', 8.6, COLOR_LINK, cert.credentialUrl.trim());
        y -= 12;
      }
    }

    for (const ach of profile.achievements) {
      ensureSpace(18);
      const dateLabel = formatMonthYear(ach.date);
      const header = [
        ach.title.trim(),
        ach.issuerOrEvent.trim() ? `- ${ach.issuerOrEvent.trim()}` : '',
        ach.category ? `[${ach.category}]` : '',
        dateLabel ? `(${dateLabel})` : '',
      ]
        .filter(Boolean)
        .join(' ');
      const text = ach.description.trim() ? `${header}: ${ach.description.trim()}` : header;

      const wrapped = pdf.wrapText(text, 'F1', 9.3, contentWidth - 12);
      wrapped.forEach((line, idx) => {
        ensureSpace(12.5);
        if (idx === 0) pdf.drawText('•', MARGIN_X + 2, y, 'F1', 9.3, COLOR_BODY);
        pdf.drawText(line, MARGIN_X + 12, y, 'F1', 9.3, COLOR_BODY);
        y -= 12.5;
      });
    }
  }

  const blob = pdf.toBlob();
  const fileName = sanitizeFilename(profile.personal.fullName);
  triggerBlobDownload(blob, fileName);

  return {
    fileName,
    pageCount: pdf.pageCount,
  };
}
