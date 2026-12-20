export type TimelineNodeStatus = 'completed' | 'current' | 'upcoming' | 'skipped' | 'rejected';

export type RecruitmentStageKind =
  | 'applied'
  | 'under_review'
  | 'shortlisted'
  | 'assessment'
  | 'technical_interview'
  | 'hr_interview'
  | 'final_decision';

export interface RecruitmentStageConfig {
  id: string;
  kind: RecruitmentStageKind;
  label: string;
  defaultNote: string;
}

export interface StageUpdateMeta {
  timestamp?: string;
  remarks?: string;
}

/**
 * Stored on StudentApplication for future TPO/Admin workflow updates.
 * Students cannot edit these fields directly.
 */
export interface ApplicationTimelineState {
  currentStageId?: string;
  completedStageIds?: string[];
  skippedStageIds?: string[];
  rejectedStageId?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  stageDetails?: Record<string, StageUpdateMeta>;
}

export interface TimelineStageNode {
  id: string;
  kind: RecruitmentStageKind;
  label: string;
  status: TimelineNodeStatus;
  timestamp?: string;
  remarks?: string;
}

export interface ApplicationTimelineSummary {
  stages: TimelineStageNode[];
  currentStageLabel: string;
  completedCount: number;
  totalCount: number;
  isTerminalSuccess: boolean;
  isTerminalRejected: boolean;
  isWithdrawn: boolean;
  rejectedAt?: string;
}
