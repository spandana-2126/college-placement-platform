import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LandingPage } from '@/pages/landing/LandingPage';
import { StudentDashboard } from '@/pages/student/StudentDashboard';
import { MyProfilePage } from '@/pages/student/MyProfilePage';
import { CompaniesPage } from '@/pages/student/CompaniesPage';
import { CompanyDetailsPage } from '@/pages/student/CompanyDetailsPage';
import { JobOpportunitiesPage } from '@/pages/student/JobOpportunitiesPage';
import { JobDetailsPage } from '@/pages/student/JobDetailsPage';
import { PlacementDetailsPage } from '@/pages/student/PlacementDetailsPage';
import { PlacementDrivesPage } from '@/pages/student/PlacementDrivesPage';
import { PlacementDriveDetailsPage } from '@/pages/student/PlacementDriveDetailsPage';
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
        <Route path="profile" element={<MyProfilePage />} />
        <Route path="companies" element={<CompaniesPage />} />
        <Route path="companies/:companyId" element={<CompanyDetailsPage />} />
        <Route path="jobs" element={<JobOpportunitiesPage />} />
        <Route path="jobs/:jobId" element={<JobDetailsPage />} />
        <Route path="placement-details" element={<PlacementDetailsPage />} />
        <Route path="drives" element={<PlacementDrivesPage />} />
        <Route path="drives/:driveId" element={<PlacementDriveDetailsPage />} />
        <Route path="applications" element={<ComingSoonPage title="Applications" description="Track every application end to end." />} />
        <Route path="analytics" element={<ComingSoonPage title="Analytics" description="Placement reports and trends." />} />
      </Route>

      <Route path="/tpo" element={<ComingSoonPage title="TPO Dashboard" description="Placement officer workspace." />} />
      <Route path="/admin" element={<ComingSoonPage title="Admin Dashboard" description="Platform administration." />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
