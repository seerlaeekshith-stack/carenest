import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../../context/AuthContext';
import { 
  Users, 
  AlertTriangle, 
  Activity, 
  Plus, 
  Search, 
  Trash2, 
  Eye, 
  Heart,
  Calendar,
  Phone,
  ShieldAlert,
  X,
  FileCheck
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export const AdminDashboard = () => {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [allergyFilter, setAllergyFilter] = useState('All');
  const [bloodFilter, setBloodFilter] = useState('All');
  
  // Modals state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    dob: '',
    parentName: '',
    parentEmail: '',
    parentPhone: '',
    address: '',
    bloodGroup: 'O+',
    height: '',
    weight: '',
    doctorName: '',
    doctorPhone: '',
    allergies: [],
    medicalConditions: [],
    emergencyContacts: []
  });

  // Allergy item input builder helper
  const [allergyInput, setAllergyInput] = useState({ type: 'Food', name: '', severity: 'Mild', notes: '' });

  const fetchChildren = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/children`);
      setChildren(res.data);
    } catch (err) {
      console.error("Error loading children:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChildren();
  }, []);

  const handleAddAllergy = () => {
    if (!allergyInput.name) return;
    setFormData(prev => ({
      ...prev,
      allergies: [...prev.allergies, { ...allergyInput, _id: 'a_new_' + Math.random().toString(36).substr(2, 5) }]
    }));
    setAllergyInput({ type: 'Food', name: '', severity: 'Mild', notes: '' });
  };

  const handleRemoveAllergy = (id) => {
    setFormData(prev => ({
      ...prev,
      allergies: prev.allergies.filter(a => a._id !== id)
    }));
  };

  const handleSaveChild = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!formData.name || !formData.age || !formData.dob || !formData.parentName || !formData.parentEmail || !formData.parentPhone) {
      return setErrorMsg('Please fill in all required parent and child identity fields.');
    }

    try {
      const childPayload = {
        ...formData,
        age: parseInt(formData.age),
        height: parseFloat(formData.height || 0),
        weight: parseFloat(formData.weight || 0),
        vaccinations: [
          { name: "MMR", status: "Due", date: "" },
          { name: "Varicella", status: "Due", date: "" },
          { name: "DTaP", status: "Due", date: "" },
          { name: "Polio", status: "Due", date: "" }
        ],
        emergencyContacts: [
          { name: formData.parentName, relationship: "Parent", phone: formData.parentPhone }
        ]
      };

      await axios.post(`${API_URL}/children`, childPayload);
      setSuccessMsg('Child profile created successfully!');
      
      // Reset form
      setFormData({
        name: '',
        age: '',
        gender: 'Male',
        dob: '',
        parentName: '',
        parentEmail: '',
        parentPhone: '',
        address: '',
        bloodGroup: 'O+',
        height: '',
        weight: '',
        doctorName: '',
        doctorPhone: '',
        allergies: [],
        medicalConditions: [],
        emergencyContacts: []
      });

      setAddModalOpen(false);
      fetchChildren();
      
      // Auto-clear message
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to create child profile.');
    }
  };

  const handleDeleteChild = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this child's record?")) return;

    try {
      await axios.delete(`${API_URL}/children/${id}`);
      fetchChildren();
      setSuccessMsg('Record deleted successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert("Delete failed: " + (err.response?.data?.message || err.message));
    }
  };

  // Filter children
  const filteredChildren = children.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.parentName.toLowerCase().includes(search.toLowerCase());
    
    const matchesAllergy = allergyFilter === 'All' || 
                           (allergyFilter === 'Severe' && c.allergies.some(a => a.severity === 'Severe')) ||
                           (allergyFilter === 'Any' && c.allergies.length > 0) ||
                           (allergyFilter === 'None' && c.allergies.length === 0);

    const matchesBlood = bloodFilter === 'All' || c.bloodGroup === bloodFilter;

    return matchesSearch && matchesAllergy && matchesBlood;
  });

  // Calculate Metrics
  const totalChildren = children.length;
  const severeAllergiesCount = children.reduce((count, child) => 
    count + child.allergies.filter(a => a.severity === 'Severe').length, 0
  );
  
  const medicinesDueToday = children.reduce((count, child) => 
    count + (child.medicines || []).filter(m => m.status === 'Active').length, 0
  );

  // Recharts Mock Analytics Data
  const ageDistribution = [
    { name: '1 Year', count: children.filter(c => c.age === 1).length },
    { name: '2 Years', count: children.filter(c => c.age === 2).length },
    { name: '3 Years', count: children.filter(c => c.age === 3).length },
    { name: '4 Years', count: children.filter(c => c.age === 4).length },
    { name: '5 Years', count: children.filter(c => c.age === 5).length }
  ];

  const allergyCategories = [
    { name: 'Food', value: children.reduce((acc, c) => acc + c.allergies.filter(a => a.type === 'Food').length, 0) },
    { name: 'Medicine', value: children.reduce((acc, c) => acc + c.allergies.filter(a => a.type === 'Medicine').length, 0) },
    { name: 'Environmental', value: children.reduce((acc, c) => acc + c.allergies.filter(a => a.type === 'Environmental').length, 0) }
  ].filter(c => c.value > 0);

  const COLORS = ['#38bdf8', '#818cf8', '#fb7185', '#34d399'];

  return (
    <div className="flex flex-col gap-8">
      {/* Messages */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 text-xs font-semibold">
          {successMsg}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="p-5 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-sky-50 text-sky-500 dark:bg-sky-950 dark:text-sky-400">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400">Total Children</p>
            <p className="text-2xl font-bold tracking-tight mt-0.5">{totalChildren}</p>
          </div>
        </div>

        <div className="p-5 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-950 dark:text-rose-400">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400">Severe Allergies</p>
            <p className="text-2xl font-bold tracking-tight text-rose-500 mt-0.5">{severeAllergiesCount}</p>
          </div>
        </div>

        <div className="p-5 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-500 dark:bg-indigo-950 dark:text-indigo-400">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400">Scheduled Meds</p>
            <p className="text-2xl font-bold tracking-tight mt-0.5">{medicinesDueToday}</p>
          </div>
        </div>

        <div className="p-5 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-500 dark:bg-emerald-950 dark:text-emerald-400">
            <FileCheck size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400">DB Seeding</p>
            <button 
              onClick={() => alert("To seed the database, run 'npm run seed' in your backend terminal folder.")}
              className="text-xs font-bold text-emerald-500 hover:underline mt-1 block"
            >
              Seed Status Details
            </button>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col">
          <h3 className="text-sm font-bold mb-4 text-left">Age Group Distribution</h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageDistribution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'rgba(14, 165, 233, 0.04)' }} />
                <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col">
          <h3 className="text-sm font-bold mb-4 text-left">Allergy Breakdown by Category</h3>
          <div className="h-60 w-full flex items-center justify-center">
            {allergyCategories.length === 0 ? (
              <p className="text-xs text-slate-400">No allergies currently logged in CareNest.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={allergyCategories}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {allergyCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Main List Management Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-lg font-bold tracking-tight text-left">Children Profiles Directory</h2>
          
          <button 
            onClick={() => setAddModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition-all shadow-md shadow-sky-500/10 flex items-center gap-2"
          >
            <Plus size={16} /> Add Child Profile
          </button>
        </div>

        {/* Filters and search Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <input 
              type="text" 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by child name or parent name..."
              className="w-full pl-9 pr-4 py-2 text-xs border rounded-xl dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 dark:text-slate-100"
            />
            <Search size={14} className="absolute left-3.5 top-3 text-slate-400" />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400">Allergies:</span>
            <select 
              value={allergyFilter}
              onChange={e => setAllergyFilter(e.target.value)}
              className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="All">All Records</option>
              <option value="Severe">🚨 Severe Only</option>
              <option value="Any">Has Allergy</option>
              <option value="None">None</option>
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400">Blood Group:</span>
            <select 
              value={bloodFilter}
              onChange={e => setBloodFilter(e.target.value)}
              className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="All">All Groups</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
            </select>
          </div>
        </div>
      </div>

      {/* Children list Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map((n) => (
            <div key={n} className="h-56 rounded-3xl border border-slate-200 dark:border-slate-700 skeleton-shimmer"></div>
          ))}
        </div>
      ) : filteredChildren.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border border-dashed border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-800/20">
          <Heart size={36} className="mx-auto text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-semibold text-slate-400 mt-3">No matching children profiles found.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredChildren.map((child) => {
            const hasSevereAllergy = child.allergies.some(a => a.severity === 'Severe');
            return (
              <div 
                key={child._id} 
                className={`p-5 rounded-3xl border text-left bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col justify-between relative overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-md`}
              >
                {/* Severe indicator line */}
                {hasSevereAllergy && (
                  <div className="absolute top-0 inset-x-0 h-1 bg-rose-500" title="Severe Allergies Recorded"></div>
                )}

                <div className="flex flex-col gap-4">
                  {/* Avatar & basic name */}
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-500 font-extrabold flex items-center justify-center text-sm uppercase">
                        {child.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm tracking-tight text-slate-800 dark:text-slate-100">{child.name}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">{child.age} Years Old • {child.gender}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 uppercase">
                      {child.bloodGroup}
                    </span>
                  </div>

                  {/* Contact info list */}
                  <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Users size={12} className="shrink-0 text-slate-400" />
                      <span className="truncate">Parent: {child.parentName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={12} className="shrink-0 text-slate-400" />
                      <span>{child.parentPhone}</span>
                    </div>
                  </div>

                  {/* Allergy badges */}
                  <div className="flex flex-wrap gap-1 mt-1">
                    {child.allergies.length === 0 ? (
                      <span className="text-[9px] px-2 py-0.5 rounded-full border border-emerald-150 text-emerald-600 bg-emerald-50/50 dark:border-emerald-950 dark:text-emerald-400 font-semibold">
                        ✅ No Allergies
                      </span>
                    ) : (
                      child.allergies.map((allergy) => (
                        <span 
                          key={allergy._id}
                          className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border flex items-center gap-1
                            ${allergy.severity === 'Severe' 
                              ? 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30' 
                              : 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30'}`}
                        >
                          {allergy.severity === 'Severe' && <ShieldAlert size={9} />}
                          {allergy.name}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Card footer action buttons */}
                <div className="flex items-center gap-2 border-t border-slate-100 dark:border-slate-700/60 mt-5 pt-3">
                  <Link 
                    to={`/child/${child._id}`}
                    className="flex-1 py-2 rounded-xl bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-650 text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye size={12} /> View Profile
                  </Link>

                  <button 
                    onClick={() => handleDeleteChild(child._id)}
                    className="p-2 rounded-xl border border-rose-100 hover:bg-rose-50 text-rose-500 transition-colors dark:border-rose-950 dark:hover:bg-rose-950/30"
                    title="Delete Child Record"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Add Child Profile Modal Form */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-40 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden border dark:border-slate-700">
            <div className="px-6 py-4 border-b dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-base text-left">Register New Child Record</h3>
              <button 
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {errorMsg && (
              <div className="m-6 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSaveChild} className="p-6 space-y-4 text-left max-h-[70vh] overflow-y-auto">
              
              {/* Profile section */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Child's Full Name *</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Leo Vance"
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Date of Birth *</label>
                  <input 
                    type="date" 
                    required
                    value={formData.dob}
                    onChange={e => setFormData({ ...formData, dob: e.target.value })}
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Age *</label>
                  <input 
                    type="number" 
                    required
                    value={formData.age}
                    onChange={e => setFormData({ ...formData, age: e.target.value })}
                    placeholder="e.g. 4"
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Gender *</label>
                  <select 
                    value={formData.gender}
                    onChange={e => setFormData({ ...formData, gender: e.target.value })}
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Blood Group *</label>
                  <select 
                    value={formData.bloodGroup}
                    onChange={e => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                  >
                    {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Height (cm)</label>
                  <input 
                    type="number" 
                    value={formData.height}
                    onChange={e => setFormData({ ...formData, height: e.target.value })}
                    placeholder="e.g. 104"
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Weight (kg)</label>
                  <input 
                    type="number" 
                    value={formData.weight}
                    onChange={e => setFormData({ ...formData, weight: e.target.value })}
                    placeholder="e.g. 16.5"
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Parents Section */}
              <div className="border-t dark:border-slate-700 pt-4">
                <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider mb-2">Parent Identity & Details</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-400">Parent Full Name *</label>
                    <input 
                      type="text" 
                      required
                      value={formData.parentName}
                      onChange={e => setFormData({ ...formData, parentName: e.target.value })}
                      placeholder="e.g. Marcus Vance"
                      className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-400">Parent Email *</label>
                    <input 
                      type="email" 
                      required
                      value={formData.parentEmail}
                      onChange={e => setFormData({ ...formData, parentEmail: e.target.value })}
                      placeholder="parent@carenest.com"
                      className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-400">Parent Phone Number *</label>
                    <input 
                      type="text" 
                      required
                      value={formData.parentPhone}
                      onChange={e => setFormData({ ...formData, parentPhone: e.target.value })}
                      placeholder="+1 (555) 123-4567"
                      className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1 mt-3">
                  <label className="text-xs font-semibold text-slate-400">Home Address</label>
                  <input 
                    type="text" 
                    value={formData.address}
                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                    placeholder="742 Evergreen Terrace, Springfield"
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Primary Pediatrician Section */}
              <div className="border-t dark:border-slate-700 pt-4">
                <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider mb-2">Pediatrician Contacts</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-400">Primary Doctor Name</label>
                    <input 
                      type="text" 
                      value={formData.doctorName}
                      onChange={e => setFormData({ ...formData, doctorName: e.target.value })}
                      placeholder="Dr. Amanda Reyes"
                      className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-slate-400">Doctor Office Phone</label>
                    <input 
                      type="text" 
                      value={formData.doctorPhone}
                      onChange={e => setFormData({ ...formData, doctorPhone: e.target.value })}
                      placeholder="+1 (555) 987-6543"
                      className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-sky-400 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>

              {/* Allergies Builder */}
              <div className="border-t dark:border-slate-700 pt-4 flex flex-col gap-3">
                <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider">Allergies Warning logs</h4>
                
                {/* Allergy input sub-builder */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border dark:border-slate-700/80 flex flex-col gap-3">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="flex flex-col gap-0.5">
                      <label className="text-[10px] font-semibold text-slate-400">Type</label>
                      <select 
                        value={allergyInput.type}
                        onChange={e => setAllergyInput({ ...allergyInput, type: e.target.value })}
                        className="px-2 py-1.5 text-xs border rounded-lg bg-white dark:bg-slate-800 dark:text-slate-200"
                      >
                        <option value="Food">Food</option>
                        <option value="Medicine">Medicine</option>
                        <option value="Environmental">Environmental</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <label className="text-[10px] font-semibold text-slate-400">Allergen name</label>
                      <input 
                        type="text" 
                        value={allergyInput.name}
                        onChange={e => setAllergyInput({ ...allergyInput, name: e.target.value })}
                        placeholder="e.g. Peanuts"
                        className="px-2 py-1.5 text-xs border rounded-lg bg-white dark:bg-slate-850 dark:text-slate-100 focus:outline-none focus:border-sky-400"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <label className="text-[10px] font-semibold text-slate-400">Severity</label>
                      <select 
                        value={allergyInput.severity}
                        onChange={e => setAllergyInput({ ...allergyInput, severity: e.target.value })}
                        className="px-2 py-1.5 text-xs border rounded-lg bg-white dark:bg-slate-800 dark:text-slate-200"
                      >
                        <option value="Mild">Mild</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Severe">Severe</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={allergyInput.notes}
                      onChange={e => setAllergyInput({ ...allergyInput, notes: e.target.value })}
                      placeholder="Emergency instructions notes (e.g. EpiPen location)..."
                      className="flex-1 px-3 py-1.5 text-xs border rounded-lg bg-white dark:bg-slate-850 dark:text-slate-100 focus:outline-none focus:border-sky-400"
                    />
                    <button 
                      type="button"
                      onClick={handleAddAllergy}
                      className="px-3 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition-all shadow-sm"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Render added list */}
                {formData.allergies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {formData.allergies.map((allergy) => (
                      <span 
                        key={allergy._id}
                        className="text-[10px] pl-2.5 pr-1.5 py-1 rounded-full font-bold uppercase tracking-wider bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 flex items-center gap-1.5"
                      >
                        <span>{allergy.name} ({allergy.severity})</span>
                        <button 
                          type="button" 
                          onClick={() => handleRemoveAllergy(allergy._id)}
                          className="w-4 h-4 rounded-full bg-slate-250 hover:bg-rose-500 hover:text-white flex items-center justify-center font-bold text-[9px] transition-colors"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="border-t dark:border-slate-700 pt-5 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl hover:bg-slate-150 dark:hover:bg-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold shadow-md shadow-sky-500/10"
                >
                  Create Profile
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default AdminDashboard;
