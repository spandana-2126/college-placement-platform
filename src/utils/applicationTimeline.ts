import type {
  ApplicationTimelineSummary,
  RecruitmentStageConfig,
  TimelineStageNode,
} from '@/types/applications';
import type { StudentApplication, StudentInterview } from '@/types/placement';

const DEFAULT_PIPELINE: RecruitmentStageConfig[] = [
  { id: 'applied', kind: 'applied', label: 'Applied', defaultNote: 'Application submitted with your saved profile.' },
  { id: 'under_review', kind: 'under_review', label: 'Under Review', defaultNote: 'Placement cell & recruiter screening.' },
  { id: 'shortlisted', kind: 'shortlisted', label: 'Shortlisted', defaultNote: 'Shortlisted for further rounds.' },
  { id: 'assessment', kind: 'assessment', label: 'Online Assessment', defaultNote: 'Coding & technical aptitude evaluation.' },
  { id: 'tech_1', kind: 'technical_interview', label: 'Technical Interview', defaultNote: 'DSA, CS fundamentals & projects.' },
  { id: 'hr', kind: 'hr_interview', label: 'HR Interview', defaultNote: 'Role alignment & compensation discussion.' },
  { id: 'final_decision', kind: 'final_decision', label: 'Final Decision', defaultNote: 'Final selection outcome.' },
];

const COMPANY_PIPELINES: Record<string, RecruitmentStageConfig[]> = {
  comp_amazon: [
    { id: 'applied', kind: 'applied', label: 'Applied', defaultNote: 'Application submitted with your saved profile.' },
    { id: 'under_review', kind: 'under_review', label: 'Under Review', defaultNote: 'Eligibility and resume screening.' },
    { id: 'shortlisted', kind: 'shortlisted', label: 'Shortlisted', defaultNote: 'Shortlisted for Amazon Online Assessment.' },
    { id: 'assessment', kind: 'assessment', label: 'Online Assessment', defaultNote: 'Coding & work-style assessment.' },
    { id: 'tech_1', kind: 'technical_interview', label: 'Technical Interview 1', defaultNote: 'Data structures, algorithms & problem solving.' },
    { id: 'tech_2', kind: 'technical_interview', label: 'Technical Interview 2', defaultNote: 'System design & Leadership Principles.' },
    { id: 'final_decision', kind: 'final_decision', label: 'Final Decision', defaultNote: 'Offer or final outcome release.' },
  ],
  comp_microsoft: [
    { id: 'applied', kind: 'applied', label: 'Applied', defaultNote: 'Application submitted with your saved profile.' },
    { id: 'under_review', kind: 'under_review', label: 'Under Review', defaultNote: 'University recruiting profile review.' },
    { id: 'shortlisted', kind: 'shortlisted', label: 'Shortlisted', defaultNote: 'Shortlisted for Codility test.' },
    { id: 'assessment', kind: 'assessment', label: 'Online Assessment', defaultNote: 'Codility online coding test.' },
    { id: 'tech_1', kind: 'technical_interview', label: 'Technical Interview 1', defaultNote: 'Live coding & CS fundamentals.' },
    { id: 'tech_2', kind: 'technical_interview', label: 'Technical Interview 2', defaultNote: 'Architecture & object-oriented design.' },
    { id: 'hr', kind: 'hr_interview', label: 'HR / AA Interview', defaultNote: 'Final engineering & culture review.' },
    { id: 'final_decision', kind: 'final_decision', label: 'Final Decision', defaultNote: 'Final hiring decision.' },
  ],
  comp_google: [
    { id: 'applied', kind: 'applied', label: 'Applied', defaultNote: 'Application submitted with your saved profile.' },
    { id: 'under_review', kind: 'under_review', label: 'Under Review', defaultNote: 'Initial qualification check.' },
    { id: 'shortlisted', kind: 'shortlisted', label: 'Shortlisted', defaultNote: 'Invited for Google Coding Challenge.' },
    { id: 'assessment', kind: 'assessment', label: 'Online Coding Challenge', defaultNote: 'Timed algorithmic problem solving.' },
    { id: 'tech_1', kind: 'technical_interview', label: 'Technical Interview 1', defaultNote: '45-min DSA & coding round.' },
    { id: 'tech_2', kind: 'technical_interview', label: 'Technical Interview 2', defaultNote: '45-min algorithms & edge-case round.' },
    { id: 'final_decision', kind: 'final_decision', label: 'Final Decision', defaultNote: 'Hiring committee review.' },
  ],
  comp_oracle: [
    { id: 'applied', kind: 'applied', label: 'Applied', defaultNote: 'Application submitted with your saved profile.' },
    { id: 'under_review', kind: 'under_review', label: 'Under Review', defaultNote: 'Academic & skills screening.' },
    { id: 'shortlisted', kind: 'shortlisted', label: 'Shortlisted', defaultNote: 'Shortlisted for Oracle assessment.' },
    { id: 'assessment', kind: 'assessment', label: 'SQL & Technical Assessment', defaultNote: 'Java, SQL query tuning & DBMS test.' },
    { id: 'tech_1', kind: 'technical_interview', label: 'Technical Interview 1', defaultNote: 'Core Java, SQL & projects.' },
    { id: 'tech_2', kind: 'technical_interview', label: 'Technical Interview 2', defaultNote: 'Backend design & problem solving.' },
    { id: 'hr', kind: 'hr_interview', label: 'HR Interview', defaultNote: 'Role alignment & compensation discussion.' },
    { id: 'final_decision', kind: 'final_decision', label: 'Final Decision', defaultNote: 'Final selection outcome.' },
  ],
  comp_tcs: [
    { id: 'applied', kind: 'applied', label: 'Applied', defaultNote: 'Application submitted with your saved profile.' },
    { id: 'under_review', kind: 'under_review', label: 'Under Review', defaultNote: 'TPO & TCS eligibility check.' },
    { id: 'shortlisted', kind: 'shortlisted', label: 'Shortlisted', defaultNote: 'Shortlisted for TCS NQT.' },
    { id: 'assessment', kind: 'assessment', label: 'Online Assessment', defaultNote: 'TCS NQT aptitude & coding track.' },
    { id: 'tech_1', kind: 'technical_interview', label: 'Technical Interview', defaultNote: 'Java, Spring Boot & SQL interview.' },
    { id: 'hr', kind: 'hr_interview', label: 'HR Interview', defaultNote: 'HR & Digital offer evaluation.' },
    { id: 'final_decision', kind: 'final_decision', label: 'Final Decision', defaultNote: 'Final selection outcome.' },
  ],
  comp_infosys: [
    { id: 'applied', kind: 'applied', label: 'Applied', defaultNote: 'Application submitted with your saved profile.' },
    { id: 'under_review', kind: 'under_review', label: 'Under Review', defaultNote: 'Eligibility and resume screening.' },
    { id: 'shortlisted', kind: 'shortlisted', label: 'Shortlisted', defaultNote: 'Shortlisted for InfyTQ coding round.' },
    { id: 'assessment', kind: 'assessment', label: 'Online Assessment', defaultNote: 'Specialist Programmer coding test.' },
    { id: 'tech_1', kind: 'technical_interview', label: 'Technical Interview', defaultNote: 'Live technical & project evaluation.' },
    { id: 'final_decision', kind: 'final_decision', label: 'Final Decision', defaultNote: 'Final selection outcome.' },
  ],
};

function matchInterviewToStage(stage: RecruitmentStageConfig, interviews: StudentInterview[]): StudentInterview | undefined {
  if (stage.kind === 'assessment') {
    return interviews.find((iv) => iv.round === 'Online Assessment');
  }
  if (stage.id === 'tech_1') {
    return interviews.find((iv) => iv.round === 'Technical Interview 1');
  }
  if (stage.id === 'tech_2') {
    return interviews.find((iv) => iv.round === 'Technical Interview 2' || iv.round === 'Managerial Interview');
  }
  if (stage.kind === 'hr_interview') {
    return interviews.find((iv) => iv.round === 'HR Interview');
  }
  return undefined;
}

export function getCompanyPipeline(companyId: string): RecruitmentStageConfig[] {
  return COMPANY_PIPELINES[companyId] ?? DEFAULT_PIPELINE;
}

export function buildApplicationTimeline(
  application: StudentApplication,
  linkedInterviews: StudentInterview[],
): ApplicationTimelineSummary {
  const pipeline = getCompanyPipeline(application.companyId);
  const overrides = application.timelineState;
  const skippedIds = new Set(overrides?.skippedStageIds ?? []);

  const isSelected = application.status === 'Selected' || application.status === 'Offer Received';
  const isRejected = application.status === 'Rejected' || Boolean(overrides?.rejectedStageId);
  const isWithdrawn = application.status === 'Withdrawn';

  // Determine stage statuses accurately based on explicit timelineState or application status + interviews
  let completedIds = new Set<string>(overrides?.completedStageIds ?? []);
  let currentStageId = overrides?.currentStageId;
  let rejectedStageId = overrides?.rejectedStageId;

  if (!overrides) {
    if (isSelected) {
      completedIds = new Set(pipeline.filter((s) => !skippedIds.has(s.id)).map((s) => s.id));
    } else if (isRejected) {
      const clearedRounds = linkedInterviews.filter((iv) => iv.result === 'Cleared');
      completedIds.add('applied');
      completedIds.add('under_review');
      if (clearedRounds.length > 0) completedIds.add('shortlisted');
      for (const stage of pipeline) {
        const iv = matchInterviewToStage(stage, linkedInterviews);
        if (iv?.result === 'Cleared') completedIds.add(stage.id);
      }
      const failedIv = linkedInterviews.find((iv) => iv.result === 'Not Cleared');
      const failedStage = failedIv ? pipeline.find((s) => matchInterviewToStage(s, [failedIv])) : undefined;
      rejectedStageId = failedStage?.id ?? 'final_decision';
    } else if (application.status === 'Applied') {
      completedIds.add('applied');
    } else if (application.status === 'Under Review') {
      completedIds.add('applied');
      currentStageId = 'under_review';
    } else if (application.status === 'Shortlisted') {
      completedIds.add('applied');
      completedIds.add('under_review');
      completedIds.add('shortlisted');
      currentStageId = pipeline.find((s) => s.kind === 'assessment')?.id ?? 'tech_1';
    } else if (application.status === 'Interview in Progress') {
      completedIds.add('applied');
      completedIds.add('under_review');
      completedIds.add('shortlisted');
      const assessmentStage = pipeline.find((s) => s.kind === 'assessment');
      if (assessmentStage) completedIds.add(assessmentStage.id);

      const scheduledStage = pipeline.find((s) => {
        const iv = matchInterviewToStage(s, linkedInterviews);
        return iv && iv.status === 'Scheduled';
      });
      for (const s of pipeline) {
        const iv = matchInterviewToStage(s, linkedInterviews);
        if (iv?.result === 'Cleared') completedIds.add(s.id);
      }
      currentStageId = scheduledStage?.id ?? pipeline.find((s) => s.kind === 'technical_interview')?.id;
    } else if (isWithdrawn) {
      completedIds.add('applied');
    }
  } else if (isSelected) {
    completedIds = new Set(pipeline.filter((s) => !skippedIds.has(s.id)).map((s) => s.id));
    currentStageId = undefined;
  }

  let rejectedEncountered = false;
  const nodes: TimelineStageNode[] = pipeline.map((stage) => {
    const detail = overrides?.stageDetails?.[stage.id];
    const matchedInterview = matchInterviewToStage(stage, linkedInterviews);

    let status: TimelineStageNode['status'] = 'upcoming';
    if (skippedIds.has(stage.id)) {
      status = 'skipped';
    } else if (isRejected && (rejectedStageId ? stage.id === rejectedStageId : stage.kind === 'final_decision')) {
      status = 'rejected';
      rejectedEncountered = true;
    } else if (rejectedEncountered) {
      status = 'upcoming';
    } else if (completedIds.has(stage.id)) {
      status = 'completed';
    } else if (currentStageId && stage.id === currentStageId) {
      status = 'current';
    }

    const label =
      stage.kind === 'final_decision' && isSelected
        ? application.status === 'Offer Received'
          ? 'Selected · Offer Received'
          : 'Selected'
        : stage.kind === 'final_decision' && isRejected
          ? 'Rejected'
          : status === 'rejected'
            ? `${stage.label} · Rejected`
            : stage.label;

    const timestamp =
      detail?.timestamp ??
      (stage.id === 'applied' ? application.appliedAt : undefined) ??
      matchedInterview?.scheduledAt ??
      (status === 'rejected' ? overrides?.rejectedAt : undefined);

    const remarks =
      detail?.remarks ??
      (status === 'rejected' ? overrides?.rejectionReason : undefined) ??
      matchedInterview?.feedback ??
      (status === 'completed' || status === 'current' ? stage.defaultNote : undefined);

    return {
      id: stage.id,
      kind: stage.kind,
      label,
      status,
      timestamp,
      remarks,
    };
  });

  const activeNode = nodes.find((n) => n.status === 'current');
  const rejectedNode = nodes.find((n) => n.status === 'rejected');
  const completedNodes = nodes.filter((n) => n.status === 'completed');
  const lastCompleted = completedNodes[completedNodes.length - 1];

  const currentStageLabel = isWithdrawn
    ? 'Withdrawn'
    : rejectedNode
      ? rejectedNode.label
      : isSelected
        ? application.status === 'Offer Received'
          ? 'Offer Received'
          : 'Selected'
        : activeNode
          ? activeNode.label
          : lastCompleted
            ? lastCompleted.label
            : 'Applied';

  return {
    stages: nodes,
    currentStageLabel,
    completedCount: completedNodes.length,
    totalCount: nodes.filter((n) => n.status !== 'skipped').length,
    isTerminalSuccess: isSelected,
    isTerminalRejected: isRejected,
    isWithdrawn,
    rejectedAt: overrides?.rejectedAt,
  };
}
