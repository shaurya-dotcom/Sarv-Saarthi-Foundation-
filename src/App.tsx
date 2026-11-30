import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore, useDataStore } from './store';
import { ToastContainer } from './components/ui';
import { AdminLayout, TeacherLayout, PortalLayout } from './components/layout';
import { LoginPage, ForgotPasswordPage } from './pages/auth';
import { AdminDashboard } from './pages/admin/Dashboard';
import { AdminStudents } from './pages/admin/Students';
import { AdminAttendance } from './pages/admin/Attendance';
import { AdminAnnouncements, TeacherAnnouncements } from './pages/admin/Announcements';
import { AdminTeachers, AdminClasses, AdminReports, AdminSettings } from './pages/admin/OtherPages';
import { TeacherDashboard, TeacherAttendance, TeacherStudents, TeacherAcademic } from './pages/teacher';
import { PortalDashboard, PortalAnnouncements, PortalAttendance, PortalAcademic, Student360 } from './pages/portal';
import { StudentProfile } from './pages/admin/StudentProfile';

// Protected Route
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && user && !allowedRoles.includes(user.role)) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

// Root redirect
const RootRedirect: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
  if (user?.role === 'TEACHER') return <Navigate to="/teacher/dashboard" replace />;
  return <Navigate to="/portal/dashboard" replace />;
};

function App() {
  const { initializeData } = useDataStore();
  const { initialize } = useAuthStore();

  useEffect(() => {
    initialize();
    initializeData();
  }, []);

  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        
        {/* Root */}
        <Route path="/" element={<RootRedirect />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}><AdminLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="students/:id" element={<StudentProfile />} />
          <Route path="teachers" element={<AdminTeachers />} />
          <Route path="classes" element={<AdminClasses />} />
          <Route path="attendance" element={<AdminAttendance />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* Teacher Routes */}
        <Route path="/teacher" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<TeacherDashboard />} />
          <Route path="attendance" element={<TeacherAttendance />} />
          <Route path="students" element={<TeacherStudents />} />
          <Route path="academic" element={<TeacherAcademic />} />
          <Route path="announcements" element={<TeacherAnnouncements />} />
        </Route>

        {/* Portal Routes (Parent/Student) */}
        <Route path="/portal" element={<ProtectedRoute allowedRoles={['STUDENT', 'PARENT', 'SUPER_ADMIN', 'ADMIN', 'TEACHER']}><PortalLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<PortalDashboard />} />
          <Route path="announcements" element={<PortalAnnouncements />} />
          <Route path="attendance" element={<PortalAttendance />} />
          <Route path="academic" element={<PortalAcademic />} />
          <Route path="student-360" element={<Student360 />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;