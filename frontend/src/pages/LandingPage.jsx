import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  ShieldCheck, 
  Clock, 
  Activity, 
  Users, 
  HelpCircle, 
  PhoneCall, 
  FileText, 
  ChevronDown, 
  Heart,
  ChevronRight,
  Sun,
  Moon
} from 'lucide-react';

export const LandingPage = () => {
  const { token, user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [activeFaq, setActiveFaq] = useState(null);

  const stats = [
    { value: "100%", label: "Peanut-Free Policy Monitoring" },
    { value: "0ms", label: "Emergency Broadcast Latency" },
    { value: "15,000+", label: "Medication Doses Logged Safely" },
    { value: "4.9★", label: "Parent Satisfaction Rating" }
  ];

  const features = [
    {
      icon: ShieldCheck,
      color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400",
      title: "Allergy Warning System",
      desc: "Instant warning notifications and prominent severe allergy badges across all dashboards for peanut, dairy, and medication alerts."
    },
    {
      icon: Clock,
      color: "bg-sky-100 text-sky-600 dark:bg-sky-950 dark:text-sky-400",
      title: "Medication Tracker",
      desc: "Dosage reminders, scheduling limits, and teacher logs. Mark logs as 'Given' or 'Missed' with live notifications sent to parents."
    },
    {
      icon: Activity,
      color: "bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400",
      title: "Daily Wellness Reports",
      desc: "Fever monitoring, sleep quality, bathroom diaries, appetite, and mood checklists logged by teachers at check-out."
    },
    {
      icon: Users,
      color: "bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
      title: "Collaborative Portal",
      desc: "Direct communication line between daycare administrators, teachers, and parents to keep emergency contacts updated in real-time."
    }
  ];

  const faqs = [
    {
      q: "How does the allergy warning system prevent mistakes?",
      a: "CareNest displays severe allergies in red, highly visible warning badges on the child's profile and classroom dashboards. Additionally, any nut or penicillin allergy generates automated alerts for the teacher in charge."
    },
    {
      q: "Can parents download medical history reports?",
      a: "Yes. Through the Parent Portal, parents can generate and download comprehensive PDF summaries of their child's allergy details, completed vaccinations, and daily health remarks history."
    },
    {
      q: "Is CareNest secure for sensitive medical records?",
      a: "Absolutely. CareNest uses secure JWT authorization, role-based controls, and password hashing to ensure only authorized daycare administrators, staff members, and verified parents can access child records."
    },
    {
      q: "What is the hybrid database fallback mode?",
      a: "For demonstration purposes, CareNest starts automatically in an in-memory persistent mode if a MongoDB Atlas URI is not configured in the environment. This ensures all dashboard operations, forms, and features work immediately."
    }
  ];

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-150 ${darkMode ? 'dark bg-slate-900 text-slate-100' : 'bg-rose-50/20 text-slate-800'}`}>
      
      {/* Navbar */}
      <nav className={`sticky top-0 z-50 backdrop-blur-md border-b transition-colors duration-150
        ${darkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white/80 border-slate-100'}`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-sky-500 text-white font-bold text-lg">🪹</div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent">CareNest</span>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            {token ? (
              <Link 
                to="/dashboard" 
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-medium text-sm transition-all shadow-md shadow-sky-500/20"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="px-4 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-sm transition-colors text-slate-600 dark:text-slate-300"
                >
                  Log In
                </Link>
                <Link 
                  to="/register" 
                  className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-medium text-sm transition-all shadow-md shadow-sky-500/20"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-12 md:py-20 grid md:grid-cols-2 gap-12 items-center">
        <div className="flex flex-col gap-6 text-left">
          <div className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            <Heart size={12} className="fill-current" /> Child Care Safety Platform
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Safe. Secure. <br/>
            <span className="bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 bg-clip-text text-transparent">
              Child Health Tracker
            </span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg max-w-lg leading-relaxed">
            CareNest helps daycares, preschools, and institutes safely track children's severe allergies, schedule medications, monitor temperature check-ins, and keep parents updated.
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-2">
            <Link 
              to="/register" 
              className="px-6 py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-semibold transition-all shadow-lg shadow-sky-500/20 flex items-center gap-2 hover:translate-x-1"
            >
              Sign Up for Free <ChevronRight size={18} />
            </Link>
            <a 
              href="#features" 
              className="px-6 py-3.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold transition-all"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Animated Daycare Scene Illustration (SVG inline) */}
        <div className="flex justify-center relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-sky-300/20 to-purple-300/20 dark:from-sky-500/10 dark:to-purple-500/10 blur-3xl rounded-full"></div>
          <svg className="w-full max-w-md h-auto relative z-10 animate-float" viewBox="0 0 500 400" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Background elements */}
            <rect x="20" y="40" width="460" height="320" rx="30" fill="white" className="dark:fill-slate-800 shadow-xl" />
            <circle cx="100" cy="110" r="50" fill="#E0F2FE" />
            <circle cx="400" cy="280" r="40" fill="#F3E8FF" />
            <circle cx="250" cy="200" r="100" fill="#F0FDF4" />
            
            {/* House Outline (daycare logo visual) */}
            <path d="M250 100 L370 200 H130 Z" fill="#7DD3FC" />
            <rect x="160" y="200" width="180" height="110" fill="#bae6fd" />
            <rect x="235" y="250" width="30" height="60" fill="#0ea5e9" rx="3" />
            <circle cx="210" cy="150" r="12" fill="#FFE4E6" />
            <circle cx="290" cy="150" r="12" fill="#FFE4E6" />
            
            {/* Interactive Badge elements */}
            {/* Allergy Shield */}
            <g transform="translate(60, 220)">
              <rect width="90" height="45" rx="12" fill="white" className="dark:fill-slate-700 shadow-lg" />
              <circle cx="25" cy="22" r="12" fill="#FFE4E6" />
              <text x="21" y="27" font-size="12">🥜</text>
              <text x="44" y="21" font-size="9" fill="#94A3B8" font-family="sans-serif" font-weight="bold">ALLERGY</text>
              <text x="44" y="32" font-size="10" fill="#EF4444" font-family="sans-serif" font-weight="bold">Severe</text>
            </g>

            {/* Medicine Capsule */}
            <g transform="translate(330, 80)">
              <rect width="110" height="45" rx="12" fill="white" className="dark:fill-slate-700 shadow-lg" />
              <circle cx="25" cy="22" r="12" fill="#DCFCE7" />
              <text x="19" y="26" font-size="12">💊</text>
              <text x="45" y="20" font-size="9" fill="#94A3B8" font-family="sans-serif" font-weight="bold">MEDICINE</text>
              <text x="45" y="32" font-size="10" fill="#22C55E" font-family="sans-serif" font-weight="bold">12:00 PM Due</text>
            </g>

            {/* Heart Rating */}
            <g transform="translate(200, 310)">
              <rect width="100" height="35" rx="10" fill="white" className="dark:fill-slate-700 shadow-lg" />
              <text x="12" y="22" font-size="12">❤️</text>
              <text x="32" y="21" font-size="11" fill="#1E293B" className="dark:fill-slate-200" font-family="sans-serif" font-weight="bold">Safe & Nest</text>
            </g>
          </svg>
        </div>
      </section>

      {/* Child Safety Statistics */}
      <section className={`py-12 border-y transition-colors duration-150 ${darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-sky-50/50 border-sky-100'}`}>
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col gap-1 items-center text-center">
              <span className="text-3xl md:text-4xl font-extrabold text-sky-500">{stat.value}</span>
              <span className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-semibold">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-16 md:py-24 text-center">
        <div className="flex flex-col items-center gap-4 max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-bold tracking-tight">Everything You Need For Active Child Health Tracking</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base leading-relaxed">
            CareNest is structured into targeted tools designed to eliminate communication errors, safeguard records, and protect children from potential health emergencies.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div 
                key={idx} 
                className={`p-6 rounded-3xl border flex flex-col text-left items-start gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg
                  ${darkMode ? 'bg-slate-800/50 border-slate-700/60' : 'bg-white border-slate-100'}`}
              >
                <div className={`p-3 rounded-2xl ${feat.color}`}>
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-bold">{feat.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className={`py-16 md:py-24 transition-colors duration-150 ${darkMode ? 'bg-slate-800/20' : 'bg-indigo-50/20'}`}>
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6 text-left">
            <h2 className="text-3xl font-bold tracking-tight">Built on Calming Pastels & Zero-Latency Safety Checks</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm md:text-base leading-relaxed">
              We know children's health is delicate. That is why CareNest uses soft, calming pastel styling that puts staff at ease while highlighting severe medical alerts with stark warning badges to guarantee vital details are never missed.
            </p>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xs mt-0.5">✓</div>
                <div>
                  <p className="font-semibold text-sm">Role-Based Gatekeeping</p>
                  <p className="text-slate-400 text-xs mt-0.5">Different authorization limits for administrators, staff teachers, and family members.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xs mt-0.5">✓</div>
                <div>
                  <p className="font-semibold text-sm">Instant Warning Broadcasts</p>
                  <p className="text-slate-400 text-xs mt-0.5">One-click red alert button instantly highlights emergency rules to all logged-in teachers.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xs mt-0.5">✓</div>
                <div>
                  <p className="font-semibold text-sm">Offline Mock Database Store</p>
                  <p className="text-slate-400 text-xs mt-0.5">Launches seamlessly in mock DB mode to preview dashboard logs without database configuration.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700/60 shadow-xl flex flex-col gap-4 text-left">
            <p className="text-slate-400 italic text-sm">"CareNest completely transformed how our daycare manages medicine administration logs. Our teachers always know who is due for asthma inhalers, and parents get confirmation logs automatically. Highly recommend for any preschool."</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-sm font-bold">MJ</div>
              <div>
                <p className="font-semibold text-sm">Melissa Johnson</p>
                <p className="text-slate-400 text-xs">Director, Little Sprouts Academy</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-6 py-16 md:py-24 text-center">
        <h2 className="text-3xl font-bold tracking-tight mb-12">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div 
              key={idx} 
              className={`border rounded-2xl text-left overflow-hidden transition-all duration-150
                ${darkMode ? 'border-slate-700/60 bg-slate-850' : 'border-slate-200 bg-white'}`}
            >
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full px-6 py-4 flex items-center justify-between font-semibold text-sm sm:text-base text-slate-800 dark:text-slate-100"
              >
                <span>{faq.q}</span>
                <ChevronDown size={18} className={`transition-transform ${activeFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {activeFaq === idx && (
                <div className="px-6 pb-4 pt-1 text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed border-t border-slate-100 dark:border-slate-700/50">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className={`border-t transition-colors duration-150 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-150'}`}>
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-sky-500 text-white font-bold text-lg">🪹</div>
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent">CareNest</span>
          </div>
          <p className="text-xs text-slate-400 text-center">
            &copy; {new Date().getFullYear()} CareNest Inc. All rights reserved. Made for childcare centres, preschools, and child care institutes.
          </p>
          <div className="flex gap-4">
            <Link to="/login" className="text-xs text-slate-400 hover:text-sky-500">Staff Portal</Link>
            <Link to="/register" className="text-xs text-slate-400 hover:text-sky-500">Parent Sign Up</Link>
          </div>
        </div>
      </footer>

    </div>
  );
};
export default LandingPage;
