import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { User, Mail, Lock, UserPlus, ChevronLeft, AlertCircle } from 'lucide-react';

export const RegisterPage = () => {
  const { register, token, user } = useAuth();
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('parent');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to dashboard
  if (token && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      return setError('Please fill in all fields.');
    }
    setError('');
    setLoading(true);

    try {
      await register(name, email, password, role);
      navigate('/dashboard');
    } catch (err) {
      setError(err);
    } finally {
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
            <h2 className="text-2xl font-extrabold mt-3 tracking-tight">Create Account</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">Sign up to safely track health and allergy records</p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30 text-xs flex gap-2.5 items-start">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1 text-left">
              <label className="text-xs font-semibold text-slate-400">Full Name</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full pl-10 pr-4 py-2.5 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 dark:text-slate-100"
                />
                <User size={14} className="absolute left-3.5 top-3.5 text-slate-400" />
              </div>
            </div>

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
              <label className="text-xs font-semibold text-slate-400">Password</label>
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

            <div className="flex flex-col gap-1 text-left">
              <label className="text-xs font-semibold text-slate-400">Select Role</label>
              <select 
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full px-4 py-2.5 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 dark:text-slate-100"
              >
                <option value="parent">Parent</option>
                <option value="staff">Staff / Teacher</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full mt-2 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition-all shadow-md shadow-sky-500/10 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? "Creating Account..." : <><UserPlus size={14} /> Sign Up</>}
            </button>
          </form>

          <p className="text-center text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-sky-500 hover:underline font-semibold">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
export default RegisterPage;
