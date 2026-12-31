import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthStore, useDataStore } from '../../store';
import {
  LayoutDashboard, Users, UserCheck, School, ClipboardCheck, Megaphone,
  BarChart3, Settings, LogOut, Menu, X, ChevronDown, Bell,
  GraduationCap, BookOpen, CalendarDays, UserCircle, Mic
} from 'lucide-react';

interface NavItem { label: string; path: string; icon: React.ReactNode; }

const adminNav: NavItem[] = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
  { label: 'Students', path: '/admin/students', icon: <Users size={20} /> },
  { label: 'Teachers', path: '/admin/teachers', icon: <UserCheck size={20} /> },
  { label: 'Classes', path: '/admin/classes', icon: <School size={20} /> },
  { label: 'Attendance', path: '/admin/attendance', icon: <ClipboardCheck size={20} /> },
  { label: 'Announcements', path: '/admin/announcements', icon: <Megaphone size={20} /> },
  { label: 'Reports', path: '/admin/reports', icon: <BarChart3 size={20} /> },
  { label: 'Settings', path: '/admin/settings', icon: <Settings size={20} /> },
];

const teacherNav: NavItem[] = [
  { label: 'Dashboard', path: '/teacher/dashboard', icon: <LayoutDashboard size={20} /> },
  { label: 'Attendance', path: '/teacher/attendance', icon: <ClipboardCheck size={20} /> },
  { label: 'Students', path: '/teacher/students', icon: <Users size={20} /> },
  { label: 'Academics', path: '/teacher/academic', icon: <BookOpen size={20} /> },
  { label: 'Announcements', path: '/teacher/announcements', icon: <Megaphone size={20} /> },
];

const portalNav: NavItem[] = [
  { label: 'Dashboard', path: '/portal/dashboard', icon: <LayoutDashboard size={20} /> },
  { label: 'Announcements', path: '/portal/announcements', icon: <Megaphone size={20} /> },
  { label: 'Attendance', path: '/portal/attendance', icon: <CalendarDays size={20} /> },
  { label: 'Academics', path: '/portal/academic', icon: <BookOpen size={20} /> },
  { label: 'Student 360', path: '/portal/student-360', icon: <UserCircle size={20} /> },
];

export const AdminLayout: React.FC = () => <AppLayout navItems={adminNav} title="Admin Panel" />;
export const TeacherLayout: React.FC = () => <AppLayout navItems={teacherNav} title="Teacher Panel" />;
export const PortalLayout: React.FC = () => <AppLayout navItems={portalNav} title="Parent/Student Portal" />;

const AppLayout: React.FC<{ navItems: NavItem[]; title: string }> = ({ navItems, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const displayName = user?.name || 'User';
  const { announcements } = useDataStore();

  const unreadCount = user ? announcements.filter(a => a.isPublished && !a.readBy.includes(user.id)).length : 0;

  useEffect(() => {
    if (!sidebarOpen && !userMenuOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [sidebarOpen, userMenuOpen]);

  const handleLogout = () => { setUserMenuOpen(false); setSidebarOpen(false); logout(); navigate('/login'); };

  return (
    <div className="min-h-screen bg-gray-50/80">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      
      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <GraduationCap size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-gray-900 leading-tight">Sarv Saarthi</h1>
            <p className="text-[10px] text-gray-500">Foundation</p>
          </div>
          <button type="button" aria-label="Close navigation menu" onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden p-1 hover:bg-gray-100 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"><X size={18} /></button>
        </div>
        
        <nav className="p-3 space-y-0.5 overflow-y-auto h-[calc(100%-140px)]">
          <p className="px-3 py-2 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{title}</p>
          {navItems.map(item => (
            <button key={item.path} type="button" aria-current={location.pathname === item.path ? 'page' : undefined} onClick={() => { navigate(item.path); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${location.pathname === item.path ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-gray-100">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
            <LogOut size={20} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
          <div className="flex items-center justify-between px-4 lg:px-6 py-3">
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Open navigation menu" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"><Menu size={20} /></button>
              <h2 className="text-lg font-semibold text-gray-900 hidden sm:block">
                {navItems.find(n => n.path === location.pathname)?.label || 'Dashboard'}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button type="button" aria-label={`Open announcements${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`} onClick={() => navigate(user?.role === 'TEACHER' ? '/teacher/announcements' : user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN' ? '/admin/announcements' : '/portal/announcements')} className="relative p-2 hover:bg-gray-100 rounded-lg">
                <Bell size={20} className="text-gray-600" />
                {unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{unreadCount}</span>}
              </button>
              <div className="relative">
                <button type="button" aria-haspopup="menu" aria-expanded={userMenuOpen} onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 p-1.5 hover:bg-gray-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-sm">
                    {displayName?.charAt(0) || 'U'}
                  </div>
                  <span className="text-sm font-medium text-gray-700 hidden sm:block">{displayName}</span>
                  <ChevronDown size={14} className="text-gray-400" />
                </button>
                {userMenuOpen && (
                  <div role="menu" className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                    <div className="px-3 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{displayName}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>
                    <button type="button" role="menuitem" onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"><LogOut size={14} /> Logout</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};