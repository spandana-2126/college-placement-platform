import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LandingPage } from '@/pages/landing/LandingPage';
import { StudentDashboard } from '@/pages/student/StudentDashboard';
import { ComingSoonPage } from '@/pages/common/ComingSoonPage';

/**
 * Route map. Public routes come first; the student area is nested under
 * DashboardLayout so every student page shares the sidebar and topbar.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/student" element={<DashboardLayout />}>
        <Route index element={<StudentDashboard />} />
        <Route path="profile" element={<ComingSoonPage title="My Profile" description="Edit academic details, skills and documents." />} />
        <Route path="companies" element={<ComingSoonPage title="Companies" description="Browse companies visiting campus." />} />
        <Route path="jobs" element={<ComingSoonPage title="Job Opportunities" description="All roles, with eligibility status for each." />} />
        <Route path="drives" element={<ComingSoonPage title="Placement Drives" description="Schedule and registration for campus drives." />} />
        <Route path="applications" element={<ComingSoonPage title="Applications" description="Track every application end to end." />} />
        <Route path="analytics" element={<ComingSoonPage title="Analytics" description="Placement reports and trends." />} />
      </Route>

      <Route path="/tpo" element={<ComingSoonPage title="TPO Dashboard" description="Placement officer workspace." />} />
      <Route path="/admin" element={<ComingSoonPage title="Admin Dashboard" description="Platform administration." />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
