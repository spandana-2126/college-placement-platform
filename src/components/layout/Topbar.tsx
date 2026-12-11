import { Bell, Menu, Search } from 'lucide-react';
import { currentStudent } from '@/data/mockData';

interface TopbarProps {
  onMenuClick: () => void;
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const initials = currentStudent.name
    .split(' ')
    .map((part) => part[0])
    .join('');

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button onClick={onMenuClick} className="rounded-lg p-2 text-navy-700 hover:bg-navy-50 lg:hidden" aria-label="Open menu">
        <Menu size={20} />
      </button>

      <div className="relative hidden max-w-md flex-1 md:block">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          placeholder="Search companies, jobs, drives..."
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-100"
        />
      </div>

      <div className="ml-auto flex items-center gap-3">
        <button className="relative rounded-xl p-2 text-navy-700 hover:bg-navy-50" aria-label="Notifications">
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent-500 ring-2 ring-white" />
        </button>
        <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium leading-tight text-navy-900">{currentStudent.name}</p>
            <p className="text-xs text-slate-500">{currentStudent.rollNumber}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-700 text-sm font-semibold text-white">
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}
