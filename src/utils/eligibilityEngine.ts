import type { DriveEligibilityCriteria } from '@/types/drives';
import type {
  EligibilityCriterionCheck,
  EligibilityResult,
  JobOpportunityDetail,
  SkillMatchResult,
} from '@/types/placement';
import type { StudentFullProfile } from '@/types/profile';

/**
 * Normalizes skill names and maps common equivalent terms so that
 * My Profile entries (e.g., "Data Structures & Algorithms" vs "DSA") match accurately.
 */
const SKILL_ALIASES: Record<string, string[]> = {
  'data structures & algorithms': ['dsa', 'data structures', 'algorithms', 'data structures and algorithms'],
  'git & github': ['git', 'github', 'version control'],
  'dbms & operating systems': ['dbms', 'operating systems', 'os', 'database management'],
  mysql: ['sql', 'mysql', 'rdbms'],
  postgresql: ['postgres', 'postgresql', 'sql'],
  'rest apis': ['rest', 'rest api', 'restful apis', 'rest apis'],
  'tailwind css': ['tailwind', 'tailwindcss', 'tailwind css'],
};

function expandSkillTokens(rawSkill: string): Set<string> {
  const normalized = rawSkill.trim().toLowerCase();
  const tokens = new Set<string>([normalized]);

  for (const [canonical, aliases] of Object.entries(SKILL_ALIASES)) {
    if (normalized === canonical || aliases.includes(normalized)) {
      tokens.add(canonical);
      for (const alias of aliases) tokens.add(alias);
    }
  }
  return tokens;
}

function studentHasSkill(studentSkillTokens: Set<string>, targetSkill: string): boolean {
  const targetTokens = expandSkillTokens(targetSkill);
  for (const token of targetTokens) {
    if (studentSkillTokens.has(token)) return true;
  }
  return false;
}

/**
 * Shared academic criteria evaluator used by both Job Opportunities and Placement Drives.
 * Reads strictly from saved My Profile data and never assumes missing info means eligible.
 */
export function evaluateAcademicCriteria(
  profile: StudentFullProfile,
  criteria: DriveEligibilityCriteria,
): EligibilityResult {
  const { academic } = profile;
  const missingFields: string[] = [];

  if (!academic.branch) missingFields.push('Department / Branch');
  if (!Number.isFinite(academic.cgpa) || academic.cgpa <= 0) missingFields.push('Current CGPA');
  if (!Number.isFinite(academic.graduationYear) || academic.graduationYear <= 0) missingFields.push('Graduation Year');
  if (!Number.isInteger(academic.activeBacklogs) || academic.activeBacklogs < 0) missingFields.push('Active Backlogs');
  if (academic.historyOfBacklogs !== 'No' && academic.historyOfBacklogs !== 'Yes') {
    missingFields.push('History of Backlogs');
  }
  if (criteria.minTenthPercentage !== undefined && (!Number.isFinite(academic.tenthPercentage) || academic.tenthPercentage <= 0)) {
    missingFields.push('10th Percentage');
  }
  if (
    criteria.minIntermediatePercentage !== undefined &&
    (!Number.isFinite(academic.intermediatePercentage) || academic.intermediatePercentage <= 0)
  ) {
    missingFields.push('Intermediate / Diploma Percentage');
  }

  if (missingFields.length > 0) {
    const partialChecks: EligibilityCriterionCheck[] = [
      {
        label: 'Minimum CGPA',
        required: `${criteria.minCgpa.toFixed(1)}+`,
        actual: academic.cgpa > 0 ? academic.cgpa.toFixed(2) : 'Missing',
        passed: academic.cgpa > 0 ? academic.cgpa >= criteria.minCgpa : null,
      },
      {
        label: 'Eligible Branch',
        required: criteria.eligibleBranches.join(', '),
        actual: academic.branch || 'Missing',
        passed: academic.branch ? criteria.eligibleBranches.includes(academic.branch) : null,
      },
      {
        label: 'Graduation Year',
        required: criteria.eligibleGraduationYears.join(', '),
        actual: academic.graduationYear > 0 ? String(academic.graduationYear) : 'Missing',
        passed: academic.graduationYear > 0 ? criteria.eligibleGraduationYears.includes(academic.graduationYear) : null,
      },
      {
        label: 'Active Backlogs',
        required: `<= ${criteria.maxActiveBacklogs}`,
        actual:
          Number.isInteger(academic.activeBacklogs) && academic.activeBacklogs >= 0
            ? String(academic.activeBacklogs)
            : 'Missing',
        passed:
          Number.isInteger(academic.activeBacklogs) && academic.activeBacklogs >= 0
            ? academic.activeBacklogs <= criteria.maxActiveBacklogs
            : null,
      },
    ];

    return {
      status: 'Incomplete Profile',
      reasons: [],
      missingFields,
      checks: partialChecks,
    };
  }

  const cgpaPassed = academic.cgpa >= criteria.minCgpa;
  const branchPassed = criteria.eligibleBranches.includes(academic.branch);
  const gradYearPassed = criteria.eligibleGraduationYears.includes(academic.graduationYear);
  const activeBacklogsPassed = academic.activeBacklogs <= criteria.maxActiveBacklogs;
  const historyPassed = criteria.allowBacklogHistory || academic.historyOfBacklogs === 'No';

  const checks: EligibilityCriterionCheck[] = [
    {
      label: 'Minimum CGPA',
      required: `${criteria.minCgpa.toFixed(1)} or higher`,
      actual: academic.cgpa.toFixed(2),
      passed: cgpaPassed,
    },
    {
      label: 'Department / Branch',
      required: criteria.eligibleBranches.join(', '),
      actual: academic.branch,
      passed: branchPassed,
    },
    {
      label: 'Graduation Year',
      required: criteria.eligibleGraduationYears.join(', '),
      actual: String(academic.graduationYear),
      passed: gradYearPassed,
    },
    {
      label: 'Active Backlogs',
      required: criteria.maxActiveBacklogs === 0 ? '0 active backlogs' : `Up to ${criteria.maxActiveBacklogs}`,
      actual: String(academic.activeBacklogs),
      passed: activeBacklogsPassed,
    },
    {
      label: 'Backlog History',
      required: criteria.allowBacklogHistory ? 'Allowed' : 'No prior backlogs',
      actual: academic.historyOfBacklogs === 'No' ? 'No backlog history' : 'Has backlog history',
      passed: historyPassed,
    },
  ];

  const reasons: string[] = [];
  if (!cgpaPassed) {
    reasons.push(`Requires minimum ${criteria.minCgpa.toFixed(1)} CGPA (your saved CGPA is ${academic.cgpa.toFixed(2)}).`);
  }
  if (!branchPassed) {
    reasons.push(`Open only to ${criteria.eligibleBranches.join(', ')} (your branch is ${academic.branch}).`);
  }
  if (!gradYearPassed) {
    reasons.push(
      `Open for graduating batch ${criteria.eligibleGraduationYears.join(', ')} (your graduation year is ${academic.graduationYear}).`,
    );
  }
  if (!activeBacklogsPassed) {
    reasons.push(
      `Allows at most ${criteria.maxActiveBacklogs} active ${criteria.maxActiveBacklogs === 1 ? 'backlog' : 'backlogs'} (you have ${academic.activeBacklogs}).`,
    );
  }
  if (!historyPassed) {
    reasons.push('Requires zero history of backlogs.');
  }

  if (criteria.minTenthPercentage !== undefined) {
    const tenthPassed = academic.tenthPercentage >= criteria.minTenthPercentage;
    checks.push({
      label: '10th Percentage',
      required: `${criteria.minTenthPercentage}% or higher`,
      actual: `${academic.tenthPercentage}%`,
      passed: tenthPassed,
    });
    if (!tenthPassed) {
      reasons.push(`Requires minimum ${criteria.minTenthPercentage}% in 10th (your score is ${academic.tenthPercentage}%).`);
    }
  }

  if (criteria.minIntermediatePercentage !== undefined) {
    const interPassed = academic.intermediatePercentage >= criteria.minIntermediatePercentage;
    checks.push({
      label: 'Intermediate / Diploma %',
      required: `${criteria.minIntermediatePercentage}% or higher`,
      actual: `${academic.intermediatePercentage}%`,
      passed: interPassed,
    });
    if (!interPassed) {
      reasons.push(
        `Requires minimum ${criteria.minIntermediatePercentage}% in Intermediate / Diploma (your score is ${academic.intermediatePercentage}%).`,
      );
    }
  }

  return {
    status: reasons.length === 0 ? 'Eligible' : 'Not Eligible',
    reasons,
    missingFields: [],
    checks,
  };
}

export function evaluateEligibility(profile: StudentFullProfile, job: JobOpportunityDetail): EligibilityResult {
  return evaluateAcademicCriteria(profile, {
    minCgpa: job.minCgpa,
    eligibleBranches: job.eligibleBranches,
    eligibleGraduationYears: job.eligibleGraduationYears,
    maxActiveBacklogs: job.maxActiveBacklogs,
    allowBacklogHistory: job.allowBacklogHistory,
  });
}

export function evaluateDriveEligibility(profile: StudentFullProfile, criteria: DriveEligibilityCriteria): EligibilityResult {
  return evaluateAcademicCriteria(profile, criteria);
}

/**
 * Technical skill match & gap analyzer.
 * Intentionally independent from academic eligibility.
 */
export function evaluateSkillMatch(profile: StudentFullProfile, job: JobOpportunityDetail): SkillMatchResult {
  const studentSkillTokens = new Set<string>();
  for (const skill of profile.skills) {
    for (const token of expandSkillTokens(skill.name)) {
      studentSkillTokens.add(token);
    }
  }

  const matchedRequired: string[] = [];
  const missingRequired: string[] = [];
  for (const req of job.requiredSkills) {
    if (studentHasSkill(studentSkillTokens, req)) {
      matchedRequired.push(req);
    } else {
      missingRequired.push(req);
    }
  }

  const matchedPreferred: string[] = [];
  const missingPreferred: string[] = [];
  for (const pref of job.preferredSkills) {
    if (studentHasSkill(studentSkillTokens, pref)) {
      matchedPreferred.push(pref);
    } else {
      missingPreferred.push(pref);
    }
  }

  const reqRatio = job.requiredSkills.length > 0 ? matchedRequired.length / job.requiredSkills.length : 1;
  const prefRatio = job.preferredSkills.length > 0 ? matchedPreferred.length / job.preferredSkills.length : 1;

  const weightedScore =
    job.requiredSkills.length > 0 && job.preferredSkills.length > 0
      ? reqRatio * 0.75 + prefRatio * 0.25
      : job.requiredSkills.length > 0
        ? reqRatio
        : prefRatio;

  return {
    matchedRequired,
    missingRequired,
    matchedPreferred,
    missingPreferred,
    matchPercentage: Math.round(weightedScore * 100),
  };
}

export function isDeadlinePassed(deadlineIso: string): boolean {
  const today = new Date();
  const todayLocalIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate(),
  ).padStart(2, '0')}`;
  return deadlineIso < todayLocalIso;
}
