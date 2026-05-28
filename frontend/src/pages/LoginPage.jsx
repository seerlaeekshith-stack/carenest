import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Mail, Lock, LogIn, ChevronLeft, AlertCircle } from 'lucide-react';

export const LoginPage = () => {
  const { login, token, user } = useAuth();
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to dashboard
  if (token && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError('Please enter both email and password.');
    }
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  // Helper to pre-fill logins
  const handleQuickLogin = async (roleEmail, rolePass) => {
    setError('');
    setLoading(true);
    try {
      await login(roleEmail, rolePass);
      navigate('/dashboard');
    } catch (err) {
      setError(err);
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center py-12 px-6 font-sans transition-colors duration-150
      ${darkMode ? 'dark bg-slate-900 text-slate-100' : 'bg-gradient-to-tr from-sky-50 to-indigo-50 text-slate-800'}`}
    >
      <div className="max-w-md w-full flex flex-col gap-6">
        {/* Back Link */}
        <Link 
          to="/" 
          className="inline-flex self-start items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <ChevronLeft size={14} /> Back to home
        </Link>

        {/* Card */}
        <div className={`p-8 rounded-3xl border shadow-xl flex flex-col gap-6 bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60`}>
          <div className="flex flex-col gap-1.5 items-center text-center">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-sky-500 text-white font-bold text-xl shadow-lg shadow-sky-500/20">🪹</div>
            <h2 className="text-2xl font-extrabold mt-3 tracking-tight">Welcome Back</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">Log in to manage child safety & daily wellness logs</p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30 text-xs flex gap-2.5 items-start">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1 text-left">
              <label className="text-xs font-semibold text-slate-400">Email Address</label>
              <div className="relative">
                <input 
                  type="email" 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@carenest.com"
                  className="w-full pl-10 pr-4 py-2.5 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 dark:text-slate-100"
                />
                <Mail size={14} className="absolute left-3.5 top-3.5 text-slate-400" />
              </div>
            </div>

            <div className="flex flex-col gap-1 text-left">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-400">Password</label>
                <button 
                  type="button" 
                  onClick={() => alert("Quick Login: admin@carenest.com (admin123), teacher@carenest.com (teacher123), parent@carenest.com (parent123)")}
                  className="text-[10px] text-sky-500 hover:underline font-semibold"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <input 
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 dark:text-slate-100"
                />
                <Lock size={14} className="absolute left-3.5 top-3.5 text-slate-400" />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full mt-2 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition-all shadow-md shadow-sky-500/10 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? "Authenticating..." : <><LogIn size={14} /> Log In</>}
            </button>
          </form>

          {/* Quick Demo Accounts Fill */}
          <div className="border-t border-slate-100 dark:border-slate-700/60 pt-4 flex flex-col gap-2">
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Quick Auditor Login</p>
            <div className="grid grid-cols-3 gap-2">
              <button 
                onClick={() => handleQuickLogin("admin@carenest.com", "admin123")}
                className="py-2 px-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-sky-950/20 text-[10px] font-bold text-sky-600 dark:text-sky-400 flex flex-col items-center gap-0.5"
              >
                <span>🔑 Admin</span>
                <span className="text-[8px] font-normal text-slate-400">Dr. Jenkins</span>
              </button>
              <button 
                onClick={() => handleQuickLogin("teacher@carenest.com", "teacher123")}
                className="py-2 px-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-sky-950/20 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 flex flex-col items-center gap-0.5"
              >
                <span>📝 Teacher</span>
                <span className="text-[8px] font-normal text-slate-400">Emily T.</span>
              </button>
              <button 
                onClick={() => handleQuickLogin("parent@carenest.com", "parent123")}
                className="py-2 px-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-sky-950/20 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex flex-col items-center gap-0.5"
              >
                <span>🏠 Parent</span>
                <span className="text-[8px] font-normal text-slate-400">Marcus V.</span>
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-sky-500 hover:underline font-semibold">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
export default LoginPage;
