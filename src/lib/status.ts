import type { ApplicationStatus, DriveStatus } from '@/types';
import type { BadgeTone } from '@/components/ui/Badge';

/** Maps domain status values to visual tones, so colour logic lives in one place. */
export const applicationStatusTone: Record<ApplicationStatus, BadgeTone> = {
  Applied: 'slate',
  Shortlisted: 'purple',
  Interview: 'navy',
  Selected: 'green',
  Rejected: 'red',
};

export const driveStatusTone: Record<DriveStatus, BadgeTone> = {
  Upcoming: 'navy',
  Ongoing: 'amber',
  Completed: 'slate',
};
