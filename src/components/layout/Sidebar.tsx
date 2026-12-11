import { GraduationCap, LogOut, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types';

interface SidebarProps {
  items: NavItem[];
  roleLabel: string;
  open: boolean;
  onClose: () => void;
}

/** Left navigation. Fixed on desktop, slide-over drawer on small screens. */
export function Sidebar({ items, roleLabel, open, onClose }: SidebarProps) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-navy-900/40 lg:hidden" onClick={onClose} aria-hidden />}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-800 text-navy-100 transition-transform duration-200',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500 text-white">
              <GraduationCap size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight text-white">PlaceIQ</p>
              <p className="text-xs text-navy-200">{roleLabel}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-navy-200 hover:bg-navy-700 lg:hidden" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === items[0].to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-accent-500/15 text-white ring-1 ring-inset ring-accent-500/30'
                    : 'text-navy-200 hover:bg-navy-700 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive ? 'text-accent-100' : ''} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-navy-700 p-3">
          <NavLink
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-200 hover:bg-navy-700 hover:text-white"
          >
            <LogOut size={18} />
            Sign out
          </NavLink>
        </div>
      </aside>
    </>
  );
}
