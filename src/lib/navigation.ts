import {
  Briefcase,
  BarChart3,
  Building2,
  CalendarDays,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  UserCircle,
} from 'lucide-react';
import type { NavItem } from '@/types';

/** Route map per role. Only the student section is built in this iteration. */
export const studentNav: NavItem[] = [
  { label: 'Dashboard', to: '/student', icon: LayoutDashboard },
  { label: 'My Profile', to: '/student/profile', icon: UserCircle },
  { label: 'Companies', to: '/student/companies', icon: Building2 },
  { label: 'Job Opportunities', to: '/student/jobs', icon: Briefcase },
  { label: 'Placement Details', to: '/student/placement-details', icon: FileCheck2 },
  { label: 'Placement Drives', to: '/student/drives', icon: CalendarDays },
  { label: 'Applications', to: '/student/applications', icon: ClipboardList },
  { label: 'Analytics', to: '/student/analytics', icon: BarChart3 },
];
