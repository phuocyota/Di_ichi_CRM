import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useMatch } from 'react-router-dom'
import { Toaster } from 'sonner'
import AuthLayout from '../layouts/AuthLayout.jsx'
import MainLayout from '../layouts/MainLayout.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage.jsx'))
const CoursePage = lazy(() => import('../pages/Courses/CoursePage.jsx'))
const FinancePage = lazy(() => import('../pages/Finance/FinancePage.jsx'))
const GuidePage = lazy(() => import('../pages/Guide/GuidePage.jsx'))
const LoginPage = lazy(() => import('../pages/auth/LoginPage.jsx'))
const MarketingSalesPage = lazy(() => import('../pages/MarketingSales/MarketingSalesPage.jsx'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'))
const PublicRegistrationPage = lazy(() => import('../pages/PublicRegistration/PublicRegistrationPage.jsx'))
const ParentPage = lazy(() => import('../pages/Parents/ParentPage.jsx'))
// const PlaceholderPage = lazy(() => import('../pages/PlaceholderPage.jsx'))
const ReportPage = lazy(() => import('../pages/Reports/ReportPage.jsx'))
const RoomsPage = lazy(() => import('../pages/Rooms/RoomsPage.jsx'))
const SchedulePage = lazy(() => import('../pages/Schedule/SchedulePage.jsx'))
const WorkSchedulePage = lazy(() => import('../pages/WorkSchedule/WorkSchedulePage.jsx'))
const ShiftReportsPage = lazy(() => import('../pages/ShiftReports/ShiftReportsPage.jsx'))
const StaffPage = lazy(() => import('../pages/Staff/StaffPage.jsx'))
const StudentPage = lazy(() => import('../pages/Students/StudentPage.jsx'))
const SystemSettingsPage = lazy(() => import('../pages/SystemSettings/SystemSettingsPage.jsx'))
const LessonLibrary = lazy(() => import('../library/LessonLibrary.jsx'))

function CrmNotifications() {
  const isRegistration = useMatch('/dang-ky')
  return isRegistration ? null : <Toaster richColors position="top-right" />
}

function RouteFallback() {
  const isRegistration = useMatch('/dang-ky')
  if (isRegistration) return null

  return (
    <div className="flex min-h-64 items-center justify-center text-sm font-medium text-ink-500">
      Đang tải không gian làm việc...
    </div>
  )
}

function AppRouter() {
  return (
    <BrowserRouter>
      <CrmNotifications />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/dang-ky" element={<PublicRegistrationPage />} />
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/work-schedule" element={<WorkSchedulePage />} />
              <Route path="/shift-reports" element={<ShiftReportsPage />} />
              <Route path="/students" element={<StudentPage />} />
              <Route path="/parents" element={<ParentPage />} />
              <Route path="/classes" element={<Navigate to="/courses" replace />} />
              <Route path="/courses" element={<CoursePage />} />
              <Route path="/lesson-library" element={<LessonLibrary manage />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/staff" element={<StaffPage />} />
              <Route path="/employees" element={<SystemSettingsPage key="employees" employeesOnly />} />
              <Route path="/rooms" element={<RoomsPage />} />
              <Route path="/finance" element={<FinancePage />} />
              <Route path="/marketing-sales" element={<MarketingSalesPage />} />
              <Route path="/reports" element={<ReportPage />} />
              <Route path="/system-settings" element={<SystemSettingsPage />} />
              <Route path="/huong-dan" element={<GuidePage />} />
              {/* <Route path="/settings" element={<PlaceholderPage title="Cài đặt" />} /> */}
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default AppRouter
