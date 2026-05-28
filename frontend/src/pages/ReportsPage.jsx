import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../context/AuthContext';
import { 
  FileText, 
  Download, 
  ShieldAlert, 
  Activity, 
  Heart,
  Users,
  Search,
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react';
import { jsPDF } from 'jspdf';

export const ReportsPage = () => {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchChildren = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/children`);
      setChildren(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChildren();
  }, []);

  // Generate Master Allergy Sheet PDF
  const downloadMasterAllergyReport = () => {
    const doc = new jsPDF();
    
    // Header banner
    doc.setFillColor(239, 68, 68); // Red-500 for Emergency Danger
    doc.rect(0, 0, 210, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("CareNest Daycare Master Allergy Sheet", 15, 25);
    
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 155, 25);

    // Context message
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(10);
    doc.setFont("helvetica", "oblique");
    doc.text("CRITICAL: Keep this list updated and posted in the cafeteria and play zones.", 15, 50);

    // Draw table headers
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setFillColor(241, 245, 249);
    doc.rect(15, 60, 180, 8, 'F');
    doc.text("Child Name", 18, 65);
    doc.text("Blood Group", 60, 65);
    doc.text("Severe Allergies", 95, 65);
    doc.text("Primary Contact", 150, 65);

    // Row loop
    let y = 75;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    children.forEach((child) => {
      const severe = child.allergies?.filter(a => a.severity === 'Severe').map(a => a.name).join(', ') || 'None';
      if (child.allergies?.length > 0) {
        doc.text(child.name, 18, y);
        doc.text(child.bloodGroup, 60, y);
        doc.setTextColor(220, 38, 38); // red text for severe
        doc.text(severe || 'Moderate listed', 95, y);
        doc.setTextColor(30, 41, 59);
        doc.text(child.parentPhone, 150, y);
        
        // Divider line
        doc.setDrawColor(241, 245, 249);
        doc.line(15, y + 3, 195, y + 3);
        y += 10;
        
        // Page break if y exceeds page limits
        if (y > 270) {
          doc.addPage();
          y = 30;
        }
      }
    });

    doc.save("CareNest_Master_Allergy_Sheet.pdf");
  };

  // Generate individual report
  const downloadSingleReport = (child) => {
    const doc = new jsPDF();
    
    doc.setFillColor(14, 165, 233);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("CareNest Child Health File", 15, 25);
    doc.setFontSize(10);
    doc.text(`File Ref: ${child._id.substring(0, 8).toUpperCase()}`, 155, 25);

    // Details block
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(14);
    doc.text(`Medical Record: ${child.name}`, 15, 55);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    
    doc.text(`Date of Birth: ${child.dob}`, 15, 65);
    doc.text(`Age / Gender: ${child.age} Years / ${child.gender}`, 15, 72);
    doc.text(`Blood Type: ${child.bloodGroup}`, 15, 79);
    doc.text(`Parent Link: ${child.parentName} (${child.parentPhone})`, 15, 86);
    doc.text(`Pediatrician: ${child.doctorName || 'None listed'} (${child.doctorPhone || 'N/A'})`, 15, 93);
    
    // Allergies block
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Allergy Alerts Details", 15, 110);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    
    if (child.allergies.length === 0) {
      doc.text("No documented allergies.", 15, 120);
    } else {
      let y = 120;
      child.allergies.forEach((alg, idx) => {
        doc.text(`${idx+1}. ${alg.name} - Severity: ${alg.severity} (Notes: ${alg.notes || 'None'})`, 15, y);
        y += 7;
      });
    }

    // Medicine Schedule
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Scheduled Daily Medication Logs", 15, 150);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    if (!child.medicines || child.medicines.length === 0) {
      doc.text("No active medications listed.", 15, 160);
    } else {
      let y = 160;
      child.medicines.forEach((med, idx) => {
        doc.text(`${idx+1}. ${med.name} - Dosage: ${med.dosage} (${med.timing}, ${med.frequency})`, 15, y);
        y += 7;
      });
    }

    doc.save(`Health_Summary_${child.name}.pdf`);
  };

  const filteredChildren = children.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.parentName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-8 text-left font-sans">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b dark:border-slate-700 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Reports & Health Summaries</h2>
          <p className="text-xs text-slate-400 mt-0.5">Download child health histories and safety recordsheets</p>
        </div>

        <button 
          onClick={downloadMasterAllergyReport}
          className="px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition-all shadow-md shadow-rose-500/10 flex items-center gap-2"
        >
          <FileSpreadsheet size={16} /> Export Master Allergy Sheet
        </button>
      </div>

      {/* Overview Statistics blocks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-950 dark:text-rose-400">
            <ShieldAlert size={22} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Children with Allergies</span>
            <span className="text-xl font-bold mt-0.5 block">{children.filter(c => c.allergies?.length > 0).length} Children</span>
          </div>
        </div>

        <div className="p-5 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-500 dark:bg-indigo-950 dark:text-indigo-400">
            <Activity size={22} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Scheduled Medications</span>
            <span className="text-xl font-bold mt-0.5 block">
              {children.reduce((acc, c) => acc + (c.medicines || []).filter(m => m.status === 'Active').length, 0)} Doses
            </span>
          </div>
        </div>

        <div className="p-5 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-500 dark:bg-emerald-950 dark:text-emerald-400">
            <CheckCircle size={22} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Complete Vaccination Rate</span>
            <span className="text-xl font-bold mt-0.5 block">
              {children.length > 0 
                ? Math.round((children.filter(c => c.vaccinations?.every(v => v.status === 'Completed')).length / children.length) * 100) 
                : 0}% Completion
            </span>
          </div>
        </div>
      </div>

      {/* Search Filter input */}
      <div className="relative max-w-md w-full">
        <input 
          type="text" 
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Filter by child or parent name..."
          className="w-full pl-9 pr-4 py-2 text-xs border rounded-xl dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-sky-400 dark:text-slate-100"
        />
        <Search size={14} className="absolute left-3.5 top-3 text-slate-400" />
      </div>

      {/* Children list spreadsheet style */}
      <div className="p-4 rounded-3xl border bg-white dark:bg-slate-800 border-slate-200/50 dark:border-slate-700/60 shadow-sm overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b dark:border-slate-700 text-slate-400 font-semibold">
              <th className="py-3 px-4">Child Name</th>
              <th className="py-3 px-4">Blood Group</th>
              <th className="py-3 px-4">Allergies</th>
              <th className="py-3 px-4">Active Medications</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
            {loading ? (
              [1,2,3].map(n => (
                <tr key={n}>
                  <td colSpan={5} className="py-4 text-center skeleton-shimmer h-10"></td>
                </tr>
              ))
            ) : filteredChildren.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-450">No matching children profiles.</td>
              </tr>
            ) : (
              filteredChildren.map((child) => {
                const activeMeds = (child.medicines || []).filter(m => m.status === 'Active');
                return (
                  <tr key={child._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-750/30">
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-100">{child.name}</td>
                    <td className="py-3.5 px-4"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300 font-bold uppercase">{child.bloodGroup}</span></td>
                    <td className="py-3.5 px-4 max-w-[200px] truncate">
                      {child.allergies.length === 0 ? (
                        <span className="text-slate-400">None</span>
                      ) : (
                        child.allergies.map(a => a.name).join(', ')
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {activeMeds.length === 0 ? (
                        <span className="text-slate-400">None</span>
                      ) : (
                        `${activeMeds.length} Active`
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button 
                        onClick={() => downloadSingleReport(child)}
                        className="px-3 py-1.5 rounded-xl border border-sky-100 hover:bg-sky-50 text-sky-500 font-bold text-[10px] transition-all inline-flex items-center gap-1 dark:border-sky-950 dark:hover:bg-sky-950/20"
                        title="Download Health Summary PDF"
                      >
                        <Download size={10} /> Download PDF
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
export default ReportsPage;
