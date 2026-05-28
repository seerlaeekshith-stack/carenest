import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../context/AuthContext';
import { 
  ClipboardList, 
  Activity, 
  Search, 
  Check, 
  X, 
  ShieldAlert, 
  Smile, 
  Frown, 
  FileText,
  AlertTriangle,
  Heart
} from 'lucide-react';

export const StaffDashboard = () => {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('wellness'); // wellness vs medicine

  // Modal states
  const [wellnessModalOpen, setWellnessModalOpen] = useState(false);
  const [selectedChild, setSelectedChild] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Wellness form inputs state
  const [wellnessForm, setWellnessForm] = useState({
    feverStatus: 'No Fever',
    coldSymptoms: 'None',
    mood: 'Cheerful & energetic',
    appetite: 'Excellent',
    energyLevel: 'High',
    sleepQuality: 'Excellent',
    bathroomNotes: 'Normal',
    injuryReports: 'None',
    generalWellnessNotes: ''
  });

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

  const openWellnessModal = (child) => {
    setSelectedChild(child);
    setWellnessModalOpen(true);
    setWellnessForm({
      feverStatus: 'No Fever',
      coldSymptoms: 'None',
      mood: 'Cheerful & energetic',
      appetite: 'Excellent',
      energyLevel: 'High',
      sleepQuality: 'Excellent',
      bathroomNotes: 'Normal',
      injuryReports: 'None',
      generalWellnessNotes: ''
    });
  };

  const handleSaveWellness = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const todayString = new Date().toISOString().split('T')[0];
      await axios.post(`${API_URL}/health/remarks`, {
        childId: selectedChild._id,
        date: todayString,
        ...wellnessForm
      });

      setSuccessMsg(`Wellness checklist recorded for ${selectedChild.name}!`);
      setWellnessModalOpen(false);
      
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit checklist');
    }
  };

  const handleAdministerMedicine = async (childId, medId, status) => {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    const timeStr = today.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    try {
      await axios.post(`${API_URL}/children/${childId}/medicines/${medId}/log`, {
        date: dateStr,
        time: timeStr,
        status: status // 'Given', 'Missed', 'Refused'
      });

      setSuccessMsg(`Medication status recorded as '${status}'!`);
      fetchChildren(); // refresh to update log status
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert("Failed to log medication: " + (err.response?.data?.message || err.message));
    }
  };

  // Filter children
  const filteredChildren = children.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      
      {/* Toast Alert message */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 text-xs font-semibold">
          {successMsg}
        </div>
      )}

      {/* Tabs list */}
      <div className="flex justify-between items-center border-b dark:border-slate-700 pb-3 flex-wrap gap-4">
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab('wellness')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2
              ${activeTab === 'wellness' 
                ? 'bg-sky-500 text-white shadow-md' 
                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'}`}
          >
            <ClipboardList size={14} /> Daily Wellness Logs
          </button>
          <button 
            onClick={() => setActiveTab('medicine')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2
              ${activeTab === 'medicine' 
                ? 'bg-sky-500 text-white shadow-md' 
                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'}`}
          >
            <Activity size={14} /> Medications Log Board
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-60">
          <input 
            type="text" 
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search child by name..."
            className="w-full pl-9 pr-4 py-2 text-xs border rounded-xl dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-sky-400 dark:text-slate-100"
          />
          <Search size={14} className="absolute left-3.5 top-3 text-slate-400" />
        </div>
      </div>

      {/* Tab 1: Daily Wellness logs */}
      {activeTab === 'wellness' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            [1,2,3].map(n => <div key={n} className="h-44 rounded-3xl skeleton-shimmer border"></div>)
          ) : filteredChildren.length === 0 ? (
            <div className="col-span-full p-12 text-center border border-dashed rounded-3xl text-slate-400">
              No matching children profile lists.
            </div>
          ) : (
            filteredChildren.map((child) => {
              const hasSevere = child.allergies.some(a => a.severity === 'Severe');
              return (
                <div 
                  key={child._id}
                  className="p-5 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col justify-between items-start gap-4 text-left transition-all hover:shadow-md"
                >
                  <div className="flex flex-col gap-2 w-full">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{child.name}</h4>
                      <span className="px-2 py-0.5 text-[9px] font-bold bg-slate-100 text-slate-650 dark:bg-slate-700 dark:text-slate-300 rounded uppercase">{child.bloodGroup}</span>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {hasSevere && (
                        <span className="text-[9px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/20 px-2 py-0.5 rounded border border-rose-100 dark:border-rose-900/30 flex items-center gap-1 uppercase">
                          <ShieldAlert size={10} /> Severe Allergy Alert
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-400">Parent: {child.parentName} • {child.parentPhone}</p>
                  </div>

                  <button 
                    onClick={() => openWellnessModal(child)}
                    className="w-full mt-2 py-2 rounded-xl border border-sky-200 hover:bg-sky-50 dark:border-sky-950 dark:hover:bg-sky-950/20 text-xs font-bold text-sky-500 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ClipboardList size={12} /> Log Daily Check-In
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Medicine administration board */}
      {activeTab === 'medicine' && (
        <div className="space-y-6 text-left">
          {loading ? (
            <div className="h-44 rounded-3xl skeleton-shimmer border"></div>
          ) : filteredChildren.filter(c => c.medicines && c.medicines.length > 0).length === 0 ? (
            <div className="p-12 text-center border border-dashed rounded-3xl text-slate-400 bg-white dark:bg-slate-800/10">
              <ClipboardList size={36} className="mx-auto text-slate-300 dark:text-slate-700" />
              <p className="text-sm font-semibold text-slate-450 mt-3">No children scheduled for active medications today.</p>
            </div>
          ) : (
            filteredChildren.map((child) => {
              const activeMeds = (child.medicines || []).filter(m => m.status === 'Active');
              if (activeMeds.length === 0) return null;

              return (
                <div 
                  key={child._id}
                  className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col gap-4"
                >
                  <div className="flex justify-between items-center border-b dark:border-slate-700 pb-3 flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-500 dark:bg-indigo-950 font-bold flex items-center justify-center text-xs">
                        {child.name.charAt(0)}
                      </div>
                      <span className="font-bold text-sm">{child.name}</span>
                    </div>
                    {child.allergies.some(a => a.type === 'Medicine') && (
                      <span className="text-[9px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/20 px-2 py-0.5 rounded border border-rose-100 dark:border-rose-900/30 uppercase flex items-center gap-1">
                        <AlertTriangle size={10} fill="currentColor" /> Drug Allergy Warning!
                      </span>
                    )}
                  </div>

                  {/* Child's medication list */}
                  <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
                    {activeMeds.map((med) => {
                      // Check if already given today
                      const todayStr = new Date().toISOString().split('T')[0];
                      const alreadyGiven = med.logs?.some(l => l.date === todayStr && l.status === 'Given');

                      return (
                        <div key={med._id} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div className="space-y-1">
                            <p className="font-bold text-sm text-slate-800 dark:text-slate-100">{med.name}</p>
                            <p className="text-xs text-slate-400">
                              Dosage: <span className="font-semibold text-slate-500 dark:text-slate-350">{med.dosage}</span> • 
                              Timing: <span className="font-semibold text-slate-500 dark:text-slate-350">{med.timing}</span> • 
                              Frequency: <span className="font-semibold text-slate-500 dark:text-slate-350">{med.frequency}</span>
                            </p>
                            {med.instructions && (
                              <p className="text-[11px] text-slate-450 italic">Instructions: "{med.instructions}"</p>
                            )}
                          </div>

                          <div className="flex gap-2">
                            {alreadyGiven ? (
                              <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900/30 text-xs font-bold flex items-center gap-1.5">
                                <Check size={14} /> Given Today
                              </span>
                            ) : (
                              <>
                                <button 
                                  onClick={() => handleAdministerMedicine(child._id, med._id, 'Given')}
                                  className="px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition-all shadow-sm shadow-sky-500/10 flex items-center gap-1.5"
                                >
                                  <Check size={14} /> Mark Given
                                </button>
                                <button 
                                  onClick={() => handleAdministerMedicine(child._id, med._id, 'Missed')}
                                  className="px-3.5 py-1.5 rounded-xl border border-rose-100 hover:bg-rose-50 text-rose-500 dark:border-rose-950 dark:hover:bg-rose-950/30 text-xs font-semibold transition-colors flex items-center gap-1.5"
                                >
                                  <X size={14} /> Mark Missed
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Wellness Checklist Popup Modal */}
      {wellnessModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-40 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden border dark:border-slate-700">
            <div className="px-6 py-4 border-b dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <div className="text-left">
                <h3 className="font-bold text-base">Log Daily Wellness Remarks</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Recording health updates for {selectedChild?.name}</p>
              </div>
              <button onClick={() => setWellnessModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700">
                <X size={18} />
              </button>
            </div>

            {errorMsg && (
              <div className="m-6 p-3 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSaveWellness} className="p-6 space-y-4 text-left max-h-[70vh] overflow-y-auto">
              
              {/* Temp and symptoms */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Fever Status</label>
                  <select 
                    value={wellnessForm.feverStatus}
                    onChange={e => setWellnessForm({ ...wellnessForm, feverStatus: e.target.value })}
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                  >
                    <option value="No Fever">No Fever (Normal)</option>
                    <option value="Warm (99°F - 100.3°F)">Warm (99.0°F - 100.3°F)</option>
                    <option value="High Fever (100.4°F+)">🚨 High Fever (100.4°F+)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Cold/Cough Symptoms</label>
                  <select 
                    value={wellnessForm.coldSymptoms}
                    onChange={e => setWellnessForm({ ...wellnessForm, coldSymptoms: e.target.value })}
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                  >
                    <option value="None">None</option>
                    <option value="Mild congestion">Mild congestion</option>
                    <option value="Runny nose">Runny nose</option>
                    <option value="Active coughing">Active coughing</option>
                  </select>
                </div>
              </div>

              {/* Mood and energy */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Appetite (Lunch/Snack)</label>
                  <select 
                    value={wellnessForm.appetite}
                    onChange={e => setWellnessForm({ ...wellnessForm, appetite: e.target.value })}
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                  >
                    <option value="Excellent">Excellent (Ate all)</option>
                    <option value="Good">Good (Ate most)</option>
                    <option value="Fair">Fair (Ate half)</option>
                    <option value="Poor">Poor (Refused snack)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Mood Status</label>
                  <select 
                    value={wellnessForm.mood}
                    onChange={e => setWellnessForm({ ...wellnessForm, mood: e.target.value })}
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                  >
                    <option value="Cheerful & energetic">Cheerful & energetic</option>
                    <option value="Calm & cooperative">Calm & cooperative</option>
                    <option value="Fussy / crying">Fussy / crying</option>
                    <option value="Sleepy / tired">Sleepy / tired</option>
                  </select>
                </div>
              </div>

              {/* Sleep and bathroom */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Nap Quality</label>
                  <select 
                    value={wellnessForm.sleepQuality}
                    onChange={e => setWellnessForm({ ...wellnessForm, sleepQuality: e.target.value })}
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                  >
                    <option value="Excellent">Excellent nap (1.5h - 2h)</option>
                    <option value="Restless">Restless (Woke early)</option>
                    <option value="No Nap">No Nap today</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-400">Bathroom Diary</label>
                  <select 
                    value={wellnessForm.bathroomNotes}
                    onChange={e => setWellnessForm({ ...wellnessForm, bathroomNotes: e.target.value })}
                    className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Diaper changes logged">Diaper changes logged</option>
                    <option value="Constipated">Mildly constipated</option>
                    <option value="Diarrhea symptoms">🚨 Diarrhea symptoms</option>
                  </select>
                </div>
              </div>

              {/* Injuries */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-400">Injury Reports</label>
                <input 
                  type="text" 
                  value={wellnessForm.injuryReports}
                  onChange={e => setWellnessForm({ ...wellnessForm, injuryReports: e.target.value })}
                  placeholder="e.g. Scraped knee on playground slide (None if none)..."
                  className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                />
              </div>

              {/* Notes */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-400">General Remarks / Notes</label>
                <textarea 
                  rows={3}
                  value={wellnessForm.generalWellnessNotes}
                  onChange={e => setWellnessForm({ ...wellnessForm, generalWellnessNotes: e.target.value })}
                  placeholder="Tell parents how their day was (activities, sharing toys)..."
                  className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                />
              </div>

              {/* Submit */}
              <div className="border-t dark:border-slate-700 pt-5 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setWellnessModalOpen(false)}
                  className="px-4 py-2 rounded-xl hover:bg-slate-150 dark:hover:bg-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold"
                >
                  Submit Wellness Report
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default StaffDashboard;
