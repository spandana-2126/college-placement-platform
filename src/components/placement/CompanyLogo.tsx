import { cn } from '@/lib/utils';

interface CompanyLogoProps {
  initials: string;
  bgClass?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses: Record<NonNullable<CompanyLogoProps['size']>, string> = {
  sm: 'h-9 w-9 text-xs rounded-xl',
  md: 'h-11 w-11 text-sm rounded-xl',
  lg: 'h-14 w-14 text-base rounded-2xl',
};

export function CompanyLogo({ initials, bgClass = 'bg-navy-700 text-white', size = 'md' }: CompanyLogoProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center font-semibold tracking-tight shadow-sm',
        sizeClasses[size],
        bgClass,
      )}
      aria-hidden
    >
      {initials}
    </div>
  );
}
