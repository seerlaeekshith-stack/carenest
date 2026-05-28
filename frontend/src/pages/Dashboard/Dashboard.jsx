import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminDashboard } from './AdminDashboard';
import { StaffDashboard } from './StaffDashboard';
import { ParentDashboard } from './ParentDashboard';

export const Dashboard = () => {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-sky-500"></div>
      </div>
    );
  }

  // Load correct panel based on role
  switch (user.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'staff':
      return <StaffDashboard />;
    case 'parent':
      return <ParentDashboard />;
    default:
      return (
        <div className="p-8 text-center bg-white rounded-3xl border text-slate-500 max-w-md mx-auto mt-12">
          <p className="font-bold text-sm">Role is not recognized</p>
          <p className="text-xs text-slate-450 mt-1">Please log out and sign in using registered daycare credentials.</p>
        </div>
      );
  }
};
export default Dashboard;
