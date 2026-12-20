import { Check, CircleDot, Clock, SkipForward, X } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import type { ApplicationTimelineSummary, TimelineNodeStatus } from '@/types/applications';

interface RecruitmentTimelineProps {
  timeline: ApplicationTimelineSummary;
  compact?: boolean;
}

function formatStageTimestamp(iso?: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const stageBadgeLabel: Record<TimelineNodeStatus, string> = {
  completed: 'Completed',
  current: 'Current Stage',
  upcoming: 'Upcoming',
  skipped: 'Skipped',
  rejected: 'Not Selected',
};

const stageBadgeTone: Record<TimelineNodeStatus, 'green' | 'navy' | 'slate' | 'red'> = {
  completed: 'green',
  current: 'navy',
  upcoming: 'slate',
  skipped: 'slate',
  rejected: 'red',
};

export function RecruitmentTimeline({ timeline, compact = false }: RecruitmentTimelineProps) {
  const { stages } = timeline;

  return (
    <div className="space-y-0" role="list" aria-label="Recruitment progress timeline">
      {stages.map((stage, index) => {
        const nextStage = stages[index + 1];
        const hasNext = Boolean(nextStage);

        // Green connecting line extends strictly through completed stages up to the current active stage,
        // and stops cleanly once the current/final completed stage is reached.
        const lineIsGreen =
          hasNext &&
          stage.status === 'completed' &&
          (nextStage.status === 'completed' || nextStage.status === 'current');
        const lineIsRejected = hasNext && stage.status === 'completed' && nextStage.status === 'rejected';

        const formattedTime = formatStageTimestamp(stage.timestamp);

        return (
          <div key={stage.id} className="relative flex gap-4" role="listitem">
            {/* Left vertical indicator + connecting line */}
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                  stage.status === 'completed' && 'border-emerald-600 bg-emerald-600 text-white',
                  stage.status === 'current' && 'border-blue-600 bg-blue-600 text-white ring-4 ring-blue-100',
                  stage.status === 'rejected' && 'border-rose-600 bg-rose-600 text-white ring-4 ring-rose-100',
                  (stage.status === 'upcoming' || stage.status === 'skipped') &&
                    'border-slate-300 bg-white text-slate-400',
                )}
              >
                {stage.status === 'completed' ? (
                  <Check size={15} strokeWidth={2.5} />
                ) : stage.status === 'current' ? (
                  <CircleDot size={15} strokeWidth={2.5} />
                ) : stage.status === 'rejected' ? (
                  <X size={15} strokeWidth={2.5} />
                ) : stage.status === 'skipped' ? (
                  <SkipForward size={13} />
                ) : (
                  <Clock size={14} />
                )}
              </div>

              {hasNext && (
                <div
                  aria-hidden
                  className={cn(
                    'w-0.5 flex-1',
                    compact ? 'min-h-[22px]' : 'min-h-[30px]',
                    lineIsGreen ? 'bg-emerald-500' : lineIsRejected ? 'bg-rose-300' : 'bg-slate-200',
                  )}
                />
              )}
            </div>

            {/* Right stage content */}
            <div className={cn('min-w-0 flex-1', hasNext ? (compact ? 'pb-4' : 'pb-6') : 'pb-1')}>
              <div
                className={cn(
                  'rounded-xl border px-3.5 py-2.5 transition-colors',
                  stage.status === 'current'
                    ? 'border-blue-200 bg-blue-50/70'
                    : stage.status === 'rejected'
                      ? 'border-rose-200 bg-rose-50/70'
                      : stage.status === 'completed'
                        ? 'border-emerald-200/70 bg-emerald-50/30'
                        : 'border-slate-200/70 bg-slate-50/40',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className={cn(
                      'text-sm font-semibold',
                      stage.status === 'upcoming' || stage.status === 'skipped' ? 'text-slate-500' : 'text-navy-900',
                      stage.status === 'current' && 'text-blue-900',
                      stage.status === 'rejected' && 'text-rose-900',
                    )}
                  >
                    {stage.label}
                  </p>

                  {stage.status === 'current' ? (
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-200">
                      Current Stage
                    </span>
                  ) : (
                    <Badge tone={stageBadgeTone[stage.status]}>{stageBadgeLabel[stage.status]}</Badge>
                  )}
                </div>

                {formattedTime && (
                  <p className="mt-1 text-xs font-medium text-slate-500">{formattedTime}</p>
                )}

                {stage.remarks && (
                  <p
                    className={cn(
                      'mt-1 text-xs leading-relaxed',
                      stage.status === 'rejected' ? 'text-rose-800' : 'text-slate-600',
                    )}
                  >
                    {stage.remarks}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
