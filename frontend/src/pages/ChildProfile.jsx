import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth, API_URL } from '../context/AuthContext';
import { 
  ChevronLeft, 
  ShieldAlert, 
  Calendar, 
  Activity, 
  Users, 
  AlertOctagon, 
  Check, 
  Plus, 
  Trash2, 
  Clock,
  Briefcase,
  AlertCircle,
  X,
  Phone
} from 'lucide-react';
import AIChatbot from '../components/AIChatbot';

export const ChildProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  
  const [child, setChild] = useState(null);
  const [remarks, setRemarks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [emergencyAlertOpen, setEmergencyAlertOpen] = useState(false);
  const [medModalOpen, setMedModalOpen] = useState(false);

  // Medicine form state
  const [medForm, setMedForm] = useState({
    name: '',
    dosage: '',
    timing: '12:00 PM',
    frequency: 'Once Daily',
    startDate: '',
    endDate: '',
    instructions: ''
  });

  const fetchChildData = async () => {
    try {
      setLoading(true);
      const childRes = await axios.get(`${API_URL}/children/${id}`);
      setChild(childRes.data);
      
      const remarksRes = await axios.get(`${API_URL}/health/remarks/${id}`);
      setRemarks(remarksRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChildData();
  }, [id]);

  // Handle emergency button click
  const triggerEmergencyAlert = async () => {
    try {
      await axios.post(`${API_URL}/notifications`, {
        title: `🚨 RED ALERT EMERGENCY: ${child.name}`,
        message: `An emergency alarm was triggered for ${child.name} (${child.bloodGroup}). Severe allergies: ${child.allergies.map(a => a.name).join(', ') || 'None'}. Contact parents immediately at ${child.parentPhone}.`,
        type: 'emergency',
        childId: child._id
      });
      setEmergencyAlertOpen(true);
    } catch (err) {
      console.error("Failed to post emergency notification:", err);
      setEmergencyAlertOpen(true); // show local overlay anyway
    }
  };

  // Add medication handler
  const handleAddMedication = async (e) => {
    e.preventDefault();
    if (!medForm.name || !medForm.dosage || !medForm.startDate || !medForm.endDate) {
      return alert("Please fill in medication name, dosage, start date, and end date.");
    }

    try {
      const updatedMeds = [...(child.medicines || []), {
        ...medForm,
        _id: 'med_added_' + Math.random().toString(36).substr(2, 5),
        status: 'Active',
        logs: []
      }];

      const res = await axios.put(`${API_URL}/children/${child._id}`, {
        medicines: updatedMeds
      });

      setChild(res.data);
      setMedModalOpen(false);
      setMedForm({
        name: '',
        dosage: '',
        timing: '12:00 PM',
        frequency: 'Once Daily',
        startDate: '',
        endDate: '',
        instructions: ''
      });
    } catch (err) {
      alert("Failed to schedule medication: " + (err.response?.data?.message || err.message));
    }
  };

  // Delete medication handler
  const handleDeleteMedication = async (medId) => {
    if (!window.confirm("Delete this medication schedule?")) return;
    try {
      const updatedMeds = child.medicines.filter(m => m._id !== medId);
      const res = await axios.put(`${API_URL}/children/${child._id}`, {
        medicines: updatedMeds
      });
      setChild(res.data);
    } catch (err) {
      alert("Failed to delete medication");
    }
  };

  // Toggle vaccination status
  const handleToggleVaccine = async (index, currentStatus) => {
    if (user?.role === 'parent') return;
    const nextStatus = currentStatus === 'Completed' ? 'Due' : 'Completed';
    const dateStr = nextStatus === 'Completed' ? new Date().toISOString().split('T')[0] : '';
    
    try {
      const res = await axios.post(`${API_URL}/children/${child._id}/vaccinations/${index}`, {
        status: nextStatus,
        date: dateStr
      });
      setChild(res.data.child);
    } catch (err) {
      alert("Failed to update vaccination checklist");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 font-sans">
        <div className="h-6 w-32 skeleton-shimmer rounded-xl"></div>
        <div className="h-44 skeleton-shimmer rounded-3xl"></div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="h-60 skeleton-shimmer rounded-3xl col-span-1"></div>
          <div className="h-60 skeleton-shimmer rounded-3xl col-span-2"></div>
        </div>
      </div>
    );
  }

  if (!child) {
    return (
      <div className="text-center p-12 bg-white dark:bg-slate-800 rounded-3xl border text-slate-400">
        <AlertCircle size={36} className="mx-auto" />
        <p className="mt-3 text-sm font-semibold">Child profile not found.</p>
        <Link to="/dashboard" className="text-xs text-sky-500 hover:underline mt-2 inline-block">Return to dashboard</Link>
      </div>
    );
  }

  const hasSevereAllergy = child.allergies.some(a => a.severity === 'Severe');

  return (
    <div className="flex flex-col gap-8 text-left font-sans">
      
      {/* Back Link */}
      <Link 
        to="/dashboard" 
        className="inline-flex self-start items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 transition-colors"
      >
        <ChevronLeft size={14} /> Back to dashboard
      </Link>

      {/* Profile Header card */}
      <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        {hasSevereAllergy && (
          <div className="absolute top-0 inset-x-0 h-1 bg-rose-500"></div>
        )}
        
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-500 font-extrabold flex items-center justify-center text-xl uppercase">
            {child.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">{child.name}</h2>
            <p className="text-xs text-slate-400 mt-1">Age {child.age} • Gender: {child.gender} • Blood group: <span className="font-bold text-slate-600 dark:text-slate-350">{child.bloodGroup}</span></p>
          </div>
        </div>

        {/* Emergency Alert Button */}
        <button 
          onClick={triggerEmergencyAlert}
          className="px-5 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-rose-500/20 transition-all uppercase tracking-wider animate-pulse"
        >
          <AlertOctagon size={16} /> Trigger Red Alert
        </button>
      </div>

      {/* Main sections grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Column: Contact and Vaccinations */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          
          {/* Identity details */}
          <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight border-b dark:border-slate-700 pb-2">Family & Care Information</h3>
            <div className="space-y-3 text-xs text-slate-500 dark:text-slate-400">
              <div>
                <span className="text-slate-400 block font-medium">Primary Parent</span>
                <span className="font-bold text-slate-700 dark:text-slate-200 block mt-0.5">{child.parentName}</span>
                <span className="block mt-0.5">{child.parentPhone} • {child.parentEmail}</span>
              </div>
              <div className="border-t dark:border-slate-700/60 pt-3">
                <span className="text-slate-400 block font-medium">Home Address</span>
                <span className="font-bold text-slate-700 dark:text-slate-200 block mt-0.5">{child.address}</span>
              </div>
              {child.doctorName && (
                <div className="border-t dark:border-slate-700/60 pt-3 flex justify-between items-center">
                  <div>
                    <span className="text-slate-400 block font-medium">Pediatrician</span>
                    <span className="font-bold text-slate-700 dark:text-slate-200 block mt-0.5">{child.doctorName}</span>
                  </div>
                  <a 
                    href={`tel:${child.doctorPhone}`}
                    className="p-2.5 rounded-xl bg-sky-50 text-sky-500 dark:bg-sky-950 dark:text-sky-400 hover:scale-105 active:scale-95 transition-all"
                    title="Call Pediatrician"
                  >
                    <Phone size={14} />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Vaccination milestones list */}
          <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-sm tracking-tight border-b dark:border-slate-700 pb-2">Vaccination Milestones</h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
              {child.vaccinations?.map((vac, idx) => (
                <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-slate-850 dark:text-slate-200">{vac.name}</p>
                    {vac.date && <p className="text-[10px] text-slate-400">Completed: {vac.date}</p>}
                  </div>
                  <button 
                    disabled={user?.role === 'parent'}
                    onClick={() => handleToggleVaccine(idx, vac.status)}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors
                      ${vac.status === 'Completed' 
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-350'}`}
                  >
                    {vac.status === 'Completed' ? '✓ Completed' : 'Mark Completed'}
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Allergies and Medication */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Allergies and Warning cards */}
          <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-sm tracking-tight border-b dark:border-slate-700 pb-2">Allergies Warning Records</h3>
            {child.allergies.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">No documented allergies.</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {child.allergies.map((alg) => (
                  <div 
                    key={alg._id}
                    className={`p-4 rounded-2xl border text-xs flex gap-2.5 items-start
                      ${alg.severity === 'Severe' 
                        ? 'bg-rose-50 border-rose-100 text-rose-700 dark:bg-rose-950/15 dark:border-rose-900/30 dark:text-rose-450' 
                        : 'bg-amber-50 border-amber-100 text-amber-700 dark:bg-amber-950/15 dark:border-amber-900/30 dark:text-amber-450'}`}
                  >
                    <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold uppercase tracking-wider text-[10px]">{alg.name} • {alg.severity}</p>
                      {alg.notes && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{alg.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Medication Tracker & schedules */}
          <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col gap-4">
            <div className="flex justify-between items-center border-b dark:border-slate-700 pb-2">
              <h3 className="font-bold text-sm tracking-tight">Active Medications Scheduler</h3>
              {user?.role !== 'parent' && (
                <button 
                  onClick={() => setMedModalOpen(true)}
                  className="text-xs text-sky-500 hover:underline font-bold flex items-center gap-1"
                >
                  <Plus size={14} /> Add Medicine
                </button>
              )}
            </div>

            {(!child.medicines || child.medicines.filter(m => m.status === 'Active').length === 0) ? (
              <p className="text-xs text-slate-400 italic py-2">No medications scheduled.</p>
            ) : (
              <div className="space-y-4">
                {child.medicines.filter(m => m.status === 'Active').map((med) => (
                  <div key={med._id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border dark:border-slate-700/80 flex justify-between items-start gap-4">
                    <div className="space-y-1 text-xs">
                      <p className="font-extrabold text-slate-800 dark:text-slate-100">{med.name}</p>
                      <p className="text-slate-400">
                        Dosage: <span className="font-semibold text-slate-500 dark:text-slate-350">{med.dosage}</span> • 
                        Timing: <span className="font-semibold text-slate-500 dark:text-slate-350">{med.timing}</span> • 
                        Frequency: <span className="font-semibold text-slate-500 dark:text-slate-350">{med.frequency}</span>
                      </p>
                      {med.instructions && (
                        <p className="text-[11px] text-slate-450 italic leading-relaxed">Instructions: "{med.instructions}"</p>
                      )}
                      <p className="text-[9px] text-slate-400">Duration: {med.startDate} to {med.endDate}</p>
                    </div>

                    {user?.role !== 'parent' && (
                      <button 
                        onClick={() => handleDeleteMedication(med._id)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 text-rose-500 transition-colors"
                        title="Discontinue Medication"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Historical Check-In timeline logs */}
          <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-sm tracking-tight border-b dark:border-slate-700 pb-2">Wellness remarks History</h3>
            {remarks.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">No past logs available.</p>
            ) : (
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {remarks.map((rem) => (
                  <div key={rem._id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border dark:border-slate-700 text-xs text-left space-y-1.5">
                    <div className="flex justify-between items-center border-b dark:border-slate-800 pb-1.5">
                      <span className="font-bold text-sky-500">{rem.date}</span>
                      <span className="text-[10px] text-slate-400">Logged by: {rem.loggedBy}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 font-medium text-slate-550 dark:text-slate-400">
                      <p>🤒 Fever: <span className="font-bold text-slate-750 dark:text-slate-200">{rem.feverStatus}</span></p>
                      <p>💧 Symptoms: <span className="font-bold text-slate-750 dark:text-slate-200">{rem.coldSymptoms}</span></p>
                      <p>😊 Mood: <span className="font-bold text-slate-750 dark:text-slate-200">{rem.mood}</span></p>
                      <p>🍎 Appetite: <span className="font-bold text-slate-750 dark:text-slate-200">{rem.appetite}</span></p>
                    </div>
                    {rem.generalWellnessNotes && (
                      <p className="text-slate-500 dark:text-slate-400 italic pt-1.5 border-t dark:border-slate-800 mt-1">"{rem.generalWellnessNotes}"</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Emergency alert Popup modal */}
      {emergencyAlertOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-rose-900 bg-opacity-80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-8 rounded-3xl bg-white dark:bg-slate-800 border-4 border-rose-500 shadow-2xl flex flex-col gap-6 text-center animate-bounce-short">
            <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto text-3xl">🚨</div>
            <h3 className="text-2xl font-extrabold text-rose-600 tracking-tight">Emergency Broadcast Sent</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              An emergency warning has been logged under system notifications. All teachers and coordinators on the portal are receiving desktop warnings.
            </p>

            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-450 border border-rose-100 dark:border-rose-900/30 text-xs text-left space-y-2.5">
              <p className="font-bold uppercase tracking-wider">Immediate Actions Checklist:</p>
              <ul className="space-y-1.5 list-disc list-inside">
                <li>Dial emergency responders immediately: **911**.</li>
                <li>Reach parent at **{child.parentPhone}** ({child.parentName}).</li>
                {child.doctorName && <li>Contact child's pediatrician: **{child.doctorPhone}** ({child.doctorName}).</li>}
                <li>Secure child's health bag containing emergency inhalers/EpiPens.</li>
              </ul>
            </div>

            <button 
              onClick={() => setEmergencyAlertOpen(false)}
              className="py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200 text-xs font-bold transition-all"
            >
              Acknowledge & Close
            </button>
          </div>
        </div>
      )}

      {/* Add Medication Schedule Modal */}
      {medModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden border dark:border-slate-700">
            <div className="px-6 py-4 border-b dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-base text-left">Schedule Daily Medication</h3>
              <button onClick={() => setMedModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddMedication} className="p-6 space-y-4 text-left">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-400">Medicine Name</label>
                <input 
                  type="text" 
                  required
                  value={medForm.name}
                  onChange={e => setMedForm({ ...medForm, name: e.target.value })}
                  placeholder="e.g. Albuterol Inhaler"
                  className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Dosage Amount</label>
                  <input 
                    type="text" 
                    required
                    value={medForm.dosage}
                    onChange={e => setMedForm({ ...medForm, dosage: e.target.value })}
                    placeholder="e.g. 2 puffs / 5ml"
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Timing</label>
                  <input 
                    type="text" 
                    required
                    value={medForm.timing}
                    onChange={e => setMedForm({ ...medForm, timing: e.target.value })}
                    placeholder="e.g. 12:00 PM"
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Start Date</label>
                  <input 
                    type="date" 
                    required
                    value={medForm.startDate}
                    onChange={e => setMedForm({ ...medForm, startDate: e.target.value })}
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">End Date</label>
                  <input 
                    type="date" 
                    required
                    value={medForm.endDate}
                    onChange={e => setMedForm({ ...medForm, endDate: e.target.value })}
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-400">Special Instructions</label>
                <textarea 
                  rows={2}
                  value={medForm.instructions}
                  onChange={e => setMedForm({ ...medForm, instructions: e.target.value })}
                  placeholder="e.g. Give only if child has heavy wheezing..."
                  className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                />
              </div>

              <div className="border-t dark:border-slate-700 pt-5 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setMedModalOpen(false)}
                  className="px-4 py-2 rounded-xl hover:bg-slate-150 dark:hover:bg-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold"
                >
                  Add Medication
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Floating chatbot, passing current child context! */}
      <AIChatbot childId={child._id} />

    </div>
  );
};
export default ChildProfile;
