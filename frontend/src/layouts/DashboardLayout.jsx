import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  Home, 
  Users, 
  Activity, 
  Calendar, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Bell, 
  Sun, 
  Moon, 
  AlertTriangle,
  FolderMinus,
  MessageSquare
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../context/AuthContext';

export const DashboardLayout = () => {
  const { user, logout, token } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const location = useLocation();

  // If no token or not authenticated, redirect to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Fetch notifications periodically
  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${API_URL}/notifications`);
      setNotifications(res.data);
      setUnreadCount(res.data.filter(n => !n.read).length);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // 15s polling for notification center
    return () => clearInterval(interval);
  }, []);

  const markRead = async (id) => {
    try {
      await axios.put(`${API_URL}/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const clearAll = async () => {
    if (user?.role !== 'admin') return;
    try {
      await axios.delete(`${API_URL}/notifications`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: Home, roles: ['admin', 'staff', 'parent'] },
    { name: 'Reports Center', path: '/reports', icon: FolderMinus, roles: ['admin', 'staff', 'parent'] }
  ];

  const filteredLinks = navLinks.filter(link => link.roles.includes(user?.role));

  return (
    <div className={`min-h-screen flex ${darkMode ? 'dark bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 border-r transition-transform duration-300 lg:static lg:translate-x-0 
        ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-transparent">
          <Link to="/dashboard" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-sky-500 text-white font-bold text-lg">🪹</div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent">CareNest</span>
          </Link>
          <button className="lg:hidden p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* User Identity Panel */}
        <div className="p-4 mx-4 my-3 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex flex-col gap-1">
          <p className="text-xs uppercase text-slate-400 font-semibold tracking-wider">Signed in as</p>
          <p className="font-semibold text-sm truncate">{user?.name || 'Loading...'}</p>
          <span className="inline-flex self-start px-2 py-0.5 mt-1 text-xs font-semibold uppercase tracking-wider rounded bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
            {user?.role}
          </span>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 space-y-1">
          {filteredLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-150
                  ${isActive 
                    ? 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400 font-semibold' 
                    : 'hover:bg-slate-100 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-300'}`}
              >
                <Icon size={18} />
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700">
          <button 
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        
        {/* Top Navbar */}
        <header className={`h-16 flex items-center justify-between px-6 border-b transition-colors duration-150
          ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
        >
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700" 
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <h1 className="text-lg font-semibold capitalize hidden sm:block">
              {location.pathname === '/dashboard' ? `${user?.role} portal` : location.pathname.substring(1).replace('-', ' ')}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Dark Mode toggle */}
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-colors"
              title="Toggle Theme"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Notification Center */}
            <div className="relative">
              <button 
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-colors relative"
                title="Notifications"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 border-2 border-white dark:border-slate-800 rounded-full"></span>
                )}
              </button>

              {/* Dropdown menu */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl shadow-xl z-50 overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <span className="font-semibold text-sm">Notifications ({unreadCount})</span>
                    {user?.role === 'admin' && (
                      <button 
                        onClick={clearAll}
                        className="text-xs text-rose-500 hover:underline font-semibold"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-xs text-slate-400 dark:text-slate-500">No new alerts.</p>
                    ) : (
                      notifications.map(notif => (
                        <div 
                          key={notif._id} 
                          className={`p-4 flex gap-3 text-left transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/40
                            ${!notif.read ? 'bg-sky-50/40 dark:bg-sky-950/10' : ''}`}
                          onClick={() => markRead(notif._id)}
                        >
                          <div className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0
                            ${notif.type === 'emergency' ? 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400' :
                              notif.type === 'allergy' ? 'bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400' :
                              notif.type === 'medicine' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400' :
                              'bg-sky-100 text-sky-600 dark:bg-sky-950 dark:text-sky-400'}`}
                          >
                            {notif.type === 'emergency' ? '🚨' : notif.type === 'allergy' ? '⚠️' : notif.type === 'medicine' ? '💊' : '📝'}
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <p className="text-xs font-semibold truncate text-slate-800 dark:text-slate-100">{notif.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{notif.message}</p>
                            <p className="text-[10px] text-slate-400 mt-1">{new Date(notif.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default DashboardLayout;
