import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth, API_URL } from '../../context/AuthContext';
import { 
  Heart, 
  Activity, 
  Phone, 
  FileText, 
  Calendar, 
  Plus, 
  ShieldAlert, 
  UserCheck, 
  Clock,
  Compass,
  Edit3
} from 'lucide-react';
import { jsPDF } from 'jspdf';

export const ParentDashboard = () => {
  const { user } = useAuth();
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChild, setSelectedChild] = useState(null);
  const [remarks, setRemarks] = useState([]);
  const [editContactsOpen, setEditContactsOpen] = useState(false);
  const [contactForm, setContactForm] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchChildren = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/children?parentEmail=${user.email}`);
      setChildren(res.data);
      if (res.data.length > 0) {
        setSelectedChild(res.data[0]);
      }
    } catch (err) {
      console.error("Failed to load parent's children records:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.email) {
      fetchChildren();
    }
  }, [user]);

  // Load remarks when child is selected
  useEffect(() => {
    if (selectedChild) {
      axios.get(`${API_URL}/health/remarks/${selectedChild._id}`)
        .then(res => setRemarks(res.data))
        .catch(err => console.error(err));
      
      setContactForm(selectedChild.emergencyContacts || []);
    }
  }, [selectedChild]);

  const handleUpdateContacts = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(`${API_URL}/children/${selectedChild._id}`, {
        emergencyContacts: contactForm
      });
      setSelectedChild(res.data);
      setEditContactsOpen(false);
      setSuccessMsg('Emergency contacts updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert("Failed to update emergency contact info");
    }
  };

  const handleContactChange = (idx, field, val) => {
    const updated = [...contactForm];
    updated[idx][field] = val;
    setContactForm(updated);
  };

  const handleAddContact = () => {
    setContactForm(prev => [...prev, { name: '', relationship: '', phone: '' }]);
  };

  // PDF report downloader using jsPDF
  const downloadPDFReport = (child) => {
    if (!child) return;
    const doc = new jsPDF();
    
    // Theme Colors
    doc.setFillColor(14, 165, 233); // Sky-500
    doc.rect(0, 0, 210, 40, 'F');
    
    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("CareNest Health Report", 15, 25);
    
    // Metadata
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 140, 25);

    // Child basic profile info
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(14);
    doc.text("Child Profile Information", 15, 55);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Full Name: ${child.name}`, 15, 65);
    doc.text(`Age / Gender: ${child.age} Years / ${child.gender}`, 15, 72);
    doc.text(`Blood Group: ${child.bloodGroup}`, 15, 79);
    doc.text(`DOB: ${child.dob}`, 15, 86);
    doc.text(`Height / Weight: ${child.height || 'N/A'} cm / ${child.weight || 'N/A'} kg`, 15, 93);
    
    // Allergies block
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Allergies Warning Records", 15, 110);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    
    if (!child.allergies || child.allergies.length === 0) {
      doc.text("No documented allergies.", 15, 120);
    } else {
      let y = 120;
      child.allergies.forEach((alg, i) => {
        doc.text(`${i+1}. ${alg.name} (${alg.severity} Severity) - Notes: ${alg.notes || 'None'}`, 15, y);
        y += 7;
      });
    }

    // Medicine logs block
    const medY = 150;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Medication Schedule", 15, medY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    if (!child.medicines || child.medicines.length === 0) {
      doc.text("No active medications scheduled.", 15, medY + 10);
    } else {
      let y = medY + 10;
      child.medicines.forEach((med, i) => {
        doc.text(`${i+1}. ${med.name} - Dosage: ${med.dosage} (${med.timing}, ${med.frequency})`, 15, y);
        y += 7;
      });
    }

    // Daily health timeline summary
    const remarkY = 190;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Recent Health Check-In Remarks", 15, remarkY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    if (remarks.length === 0) {
      doc.text("No wellness checklists logged yet.", 15, remarkY + 10);
    } else {
      let y = remarkY + 10;
      remarks.slice(0, 3).forEach((rem, i) => {
        doc.text(`* ${rem.date} [Fever: ${rem.feverStatus}, Mood: ${rem.mood}] Notes: ${rem.generalWellnessNotes || 'None'}`, 15, y);
        y += 10;
      });
    }

    doc.save(`CareNest_Report_${child.name}.pdf`);
  };

  return (
    <div className="flex flex-col gap-8 text-left font-sans">
      
      {/* Toast Alert message */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 text-xs font-semibold">
          {successMsg}
        </div>
      )}

      {/* Children Picker header */}
      {loading ? (
        <div className="h-16 rounded-3xl skeleton-shimmer border"></div>
      ) : children.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border border-dashed border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-800/10">
          <Heart size={36} className="mx-auto text-slate-300" />
          <p className="text-sm font-semibold text-slate-450 mt-3">No child profiles found associated with your parent email: {user.email}.</p>
          <p className="text-xs text-slate-400 mt-1">Please ask a daycare administrator to register your child using your email address.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          
          {/* Children tabs select */}
          <div className="flex items-center gap-3 overflow-x-auto pb-1.5">
            <span className="text-xs text-slate-450 font-semibold shrink-0">Your Kids:</span>
            {children.map(child => (
              <button
                key={child._id}
                onClick={() => setSelectedChild(child)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0
                  ${selectedChild?._id === child._id 
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/10' 
                    : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 border dark:border-slate-700'}`}
              >
                👶 {child.name}
              </button>
            ))}
          </div>

          {selectedChild && (
            <div className="grid lg:grid-cols-3 gap-8">
              
              {/* Left Column: Basic Medical Profile Card */}
              <div className="lg:col-span-1 flex flex-col gap-6">
                
                {/* Profile detail card */}
                <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col gap-5">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-500 font-extrabold flex items-center justify-center text-base uppercase">
                        {selectedChild.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-base tracking-tight">{selectedChild.name}</h3>
                        <p className="text-[10px] text-slate-400">{selectedChild.age} Years • {selectedChild.gender}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 text-xs font-bold rounded bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 uppercase">
                      {selectedChild.bloodGroup}
                    </span>
                  </div>

                  {/* Growth status */}
                  <div className="grid grid-cols-2 gap-4 border-y dark:border-slate-700/60 py-3 text-xs">
                    <div>
                      <span className="text-slate-400 font-medium">Height</span>
                      <p className="font-bold text-sm mt-0.5">{selectedChild.height || 'N/A'} cm</p>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium">Weight</span>
                      <p className="font-bold text-sm mt-0.5">{selectedChild.weight || 'N/A'} kg</p>
                    </div>
                  </div>

                  {/* Allergy Badges List */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-400">Allergies Warning Records</p>
                    {selectedChild.allergies.length === 0 ? (
                      <p className="text-xs text-slate-500 font-medium bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                        ✅ No documented allergies
                      </p>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {selectedChild.allergies.map(alg => (
                          <div 
                            key={alg._id} 
                            className={`p-3 rounded-2xl border text-xs flex gap-2.5 items-start
                              ${alg.severity === 'Severe' 
                                ? 'bg-rose-50 border-rose-100 text-rose-700 dark:bg-rose-950/15 dark:border-rose-900/30 dark:text-rose-400' 
                                : 'bg-amber-50 border-amber-100 text-amber-700 dark:bg-amber-950/15 dark:border-amber-900/30 dark:text-amber-400'}`}
                          >
                            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                            <div>
                              <p className="font-bold uppercase tracking-wider text-[10px]">{alg.name} ({alg.severity})</p>
                              {alg.notes && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{alg.notes}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* PDF download */}
                  <button 
                    onClick={() => downloadPDFReport(selectedChild)}
                    className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <FileText size={14} /> Download PDF Health Summary
                  </button>
                </div>

                {/* Daycare Help Call buttons */}
                <div className="p-5 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col gap-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Daycare Emergency Help</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <a 
                      href="tel:+15551234567"
                      className="py-2.5 rounded-xl border border-rose-100 hover:bg-rose-50 text-rose-500 text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 dark:border-rose-950 dark:hover:bg-rose-950/20"
                    >
                      <Phone size={12} /> Call Center
                    </a>
                    {selectedChild.doctorPhone && (
                      <a 
                        href={`tel:${selectedChild.doctorPhone}`}
                        className="py-2.5 rounded-xl border border-sky-100 hover:bg-sky-50 text-sky-500 text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 dark:border-sky-950 dark:hover:bg-sky-950/20"
                      >
                        <Phone size={12} /> Pediatrician
                      </a>
                    )}
                  </div>
                </div>

              </div>

              {/* Right Column: Timelines & Contacts */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                
                {/* Timeline of daily logs */}
                <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col gap-4">
                  <h3 className="font-bold text-sm tracking-tight text-slate-850 dark:text-slate-100">Daily Wellness Log Checklist</h3>
                  
                  {remarks.length === 0 ? (
                    <p className="text-xs text-slate-400 p-4 border border-dashed rounded-2xl">No wellness logs have been entered by your child's teacher yet today.</p>
                  ) : (
                    <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                      {remarks.map((rem) => (
                        <div key={rem._id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border dark:border-slate-700 flex flex-col gap-2">
                          <div className="flex justify-between items-center border-b dark:border-slate-800 pb-2">
                            <span className="text-xs font-bold text-sky-500">{new Date(rem.date).toLocaleDateString([], {weekday: 'long', month: 'short', day: 'numeric'})}</span>
                            <span className="text-[10px] text-slate-400">Logged by: {rem.loggedBy}</span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                            <p>🤒 Temp: <span className="font-semibold text-slate-700 dark:text-slate-200">{rem.feverStatus}</span></p>
                            <p>💧 Symptoms: <span className="font-semibold text-slate-700 dark:text-slate-200">{rem.coldSymptoms}</span></p>
                            <p>😊 Mood: <span className="font-semibold text-slate-700 dark:text-slate-200">{rem.mood}</span></p>
                            <p>🍎 Appetite: <span className="font-semibold text-slate-700 dark:text-slate-200">{rem.appetite}</span></p>
                            <p>💤 Nap Quality: <span className="font-semibold text-slate-700 dark:text-slate-200">{rem.sleepQuality}</span></p>
                            <p>🧻 Bathroom: <span className="font-semibold text-slate-700 dark:text-slate-200">{rem.bathroomNotes}</span></p>
                          </div>
                          {rem.generalWellnessNotes && (
                            <p className="text-xs text-slate-600 dark:text-slate-350 italic mt-1 leading-relaxed border-t dark:border-slate-800 pt-2">Notes: "{rem.generalWellnessNotes}"</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Medication schedule status */}
                <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col gap-4">
                  <h3 className="font-bold text-sm tracking-tight text-slate-850 dark:text-slate-100">Medication Intakes Tracker</h3>
                  
                  {(!selectedChild.medicines || selectedChild.medicines.length === 0) ? (
                    <p className="text-xs text-slate-400 p-4 border border-dashed rounded-2xl">No medication schedules are active.</p>
                  ) : (
                    <div className="space-y-4 max-h-80 overflow-y-auto">
                      {selectedChild.medicines.map((med) => {
                        const todayStr = new Date().toISOString().split('T')[0];
                        const logToday = med.logs?.find(l => l.date === todayStr);

                        return (
                          <div key={med._id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border dark:border-slate-700 flex justify-between items-start gap-4 flex-wrap">
                            <div className="space-y-1">
                              <p className="font-bold text-xs">{med.name} ({med.dosage})</p>
                              <p className="text-[10px] text-slate-400">Timings: {med.timing} • Frequency: {med.frequency}</p>
                            </div>

                            <div>
                              {logToday ? (
                                <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1
                                  ${logToday.status === 'Given' 
                                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30' 
                                    : 'bg-rose-50 text-rose-600 border border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30'}`}
                                >
                                  {logToday.status === 'Given' ? '✅ Given' : '❌ Missed'} {logToday.time}
                                </span>
                              ) : (
                                <span className="px-3 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                  <Clock size={10} /> Pending Admin
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Emergency Parent Contacts Card (Edit form) */}
                <div className="p-6 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-sm tracking-tight text-slate-850 dark:text-slate-100">Emergency Contacts Details</h3>
                    <button 
                      onClick={() => setEditContactsOpen(!editContactsOpen)}
                      className="text-xs text-sky-500 hover:underline font-semibold flex items-center gap-1.5"
                    >
                      <Edit3 size={12} /> {editContactsOpen ? 'Cancel' : 'Edit Contacts'}
                    </button>
                  </div>

                  {!editContactsOpen ? (
                    <div className="grid sm:grid-cols-2 gap-4">
                      {selectedChild.emergencyContacts?.map((ec, idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border dark:border-slate-700 text-xs">
                          <p className="font-bold">{ec.name}</p>
                          <p className="text-slate-400 mt-0.5">{ec.relationship} • {ec.phone}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <form onSubmit={handleUpdateContacts} className="space-y-4">
                      <div className="space-y-3">
                        {contactForm.map((contact, idx) => (
                          <div key={idx} className="grid grid-cols-3 gap-2.5">
                            <input 
                              type="text" 
                              required
                              value={contact.name}
                              onChange={e => handleContactChange(idx, 'name', e.target.value)}
                              placeholder="Contact Name"
                              className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                            />
                            <input 
                              type="text" 
                              required
                              value={contact.relationship}
                              onChange={e => handleContactChange(idx, 'relationship', e.target.value)}
                              placeholder="Relationship"
                              className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                            />
                            <input 
                              type="text" 
                              required
                              value={contact.phone}
                              onChange={e => handleContactChange(idx, 'phone', e.target.value)}
                              placeholder="Phone Number"
                              className="px-3 py-2 text-xs border rounded-xl dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none dark:text-slate-100"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2 justify-between items-center">
                        <button 
                          type="button"
                          onClick={handleAddContact}
                          className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-900"
                        >
                          + Add Contact
                        </button>
                        <button 
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold"
                        >
                          Save Changes
                        </button>
                      </div>
                    </form>
                  )}
                </div>

              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
};
export default ParentDashboard;
