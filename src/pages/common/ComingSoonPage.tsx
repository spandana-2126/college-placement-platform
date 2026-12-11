import { Construction } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/layout/PageHeader';

interface Props {
  title: string;
  description: string;
}

/** Placeholder for modules scheduled for later iterations. Keeps routing functional. */
export function ComingSoonPage({ title, description }: Props) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-50 text-accent-600">
          <Construction size={22} />
        </div>
        <p className="font-medium text-navy-900">This module is planned for the next iteration</p>
        <p className="max-w-sm text-sm text-slate-500">The route and navigation are wired up; the screen will be built after the student dashboard is reviewed.</p>
      </Card>
    </>
  );
}
