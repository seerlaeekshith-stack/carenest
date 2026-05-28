import { Child } from '../models/Child.js';
import { HealthRemark } from '../models/HealthRemark.js';
import { MemoryStore } from '../utils/memoryStore.js';

// Simple child context retriever helper
const getChildContext = async (childId) => {
  if (!childId) return null;
  if (global.useMongo) {
    try {
      const child = await Child.findById(childId);
      const remarks = await HealthRemark.find({ childId }).sort({ date: -1 }).limit(3);
      return { child, remarks };
    } catch {
      return null;
    }
  } else {
    const child = MemoryStore.getChildById(childId);
    const remarks = MemoryStore.getRemarksForChild(childId).slice(0, 3);
    return { child, remarks };
  }
};

// @desc    Process AI chatbot message queries
// @route   POST /api/ai/chat
// @access  Private
export const processChatQuery = async (req, res) => {
  const { message, childId } = req.body;

  if (!message) {
    return res.status(400).json({ message: 'Message content is required' });
  }

  try {
    const context = await getChildContext(childId);
    const msgLower = message.toLowerCase();
    let reply = "";

    // 1. Context-based queries (if childId is specified)
    if (context && context.child) {
      const { child, remarks } = context;

      if (msgLower.includes('allergy') || msgLower.includes('allergic')) {
        if (child.allergies && child.allergies.length > 0) {
          const allergyDetails = child.allergies.map(a => 
            `- **${a.name}** (${a.severity} severity): ${a.notes || 'No notes'}`
          ).join('\n');
          reply = `According to **${child.name}**'s records, they have the following allergies:\n${allergyDetails}\n\n*Emergency instructions: Please consult their profile details or follow standard daycare procedure immediately.*`;
        } else {
          reply = `Good news! **${child.name}** does not have any documented allergies in CareNest.`;
        }
      } 
      else if (msgLower.includes('medicine') || msgLower.includes('medication') || msgLower.includes('dosage')) {
        const activeMeds = (child.medicines || []).filter(m => m.status === 'Active');
        if (activeMeds.length > 0) {
          const medDetails = activeMeds.map(m => 
            `- **${m.name}** (${m.dosage}, timing: ${m.timing}, frequency: ${m.frequency}). Instructions: ${m.instructions || 'None'}`
          ).join('\n');
          reply = `Here is **${child.name}**'s current medication schedule:\n${medDetails}`;
        } else {
          reply = `**${child.name}** is not currently scheduled for any daily medications at CareNest.`;
        }
      }
      else if (msgLower.includes('wellness') || msgLower.includes('status') || msgLower.includes('today') || msgLower.includes('feeling')) {
        if (remarks && remarks.length > 0) {
          const latest = remarks[0];
          reply = `Here is **${child.name}**'s health check-in log from ${latest.date}:\n` +
            `- **Fever status:** ${latest.feverStatus}\n` +
            `- **Cold/cough:** ${latest.coldSymptoms}\n` +
            `- **Appetite:** ${latest.appetite}\n` +
            `- **Mood & Energy:** ${latest.mood} (${latest.energyLevel} energy)\n` +
            `- **Sleep Quality:** ${latest.sleepQuality}\n` +
            `*Remarks logged by: ${latest.loggedBy}*`;
        } else {
          reply = `There are no wellness logs recorded for **${child.name}** in the system yet today.`;
        }
      }
      else if (msgLower.includes('blood') || msgLower.includes('group') || msgLower.includes('type')) {
        reply = `**${child.name}**'s documented blood group is **${child.bloodGroup}**.`;
      }
      else if (msgLower.includes('doctor') || msgLower.includes('pediatrician') || msgLower.includes('physician')) {
        if (child.doctorName) {
          reply = `**${child.name}**'s pediatrician is **${child.doctorName}** (${child.doctorPhone || 'No phone number available'}).`;
        } else {
          reply = `No primary pediatrician is listed on **${child.name}**'s profile yet.`;
        }
      }
    }

    // 2. Fallback to general daycare safety rules & FAQs
    if (!reply) {
      if (msgLower.includes('peanut') || msgLower.includes('nuts')) {
        reply = `🥜 **CareNest Peanut Allergy Protocol:**\nCareNest operates as a **peanut-free facility**. If a child is exposed to nuts and shows swelling, hives, or breathing trouble, immediately administer their prescribed epinephrine auto-injector (EpiPen), notify the admin, and call emergency services (911).`;
      }
      else if (msgLower.includes('fever') || msgLower.includes('temperature') || msgLower.includes('hot')) {
        reply = `🤒 **Fever Guidelines:**\nChildren with a temperature of **100.4°F (38°C) or higher** must remain at home. If a child develops a fever while at the daycare:\n1. Separate them from the group to rest.\n2. Log the temperature in the daily checklist.\n3. Contact parents immediately for pickup.\n4. Administer fever reducer only if a signed parental consent form is on file.`;
      }
      else if (msgLower.includes('emergency') || msgLower.includes('alert')) {
        reply = `🚨 **Emergency Response Protocol:**\nIn a critical situation:\n1. Click the **Red Emergency Alert** button on the dashboard to notify all staff instantly.\n2. Call local emergency responders immediately.\n3. Grab the child's physical emergency backpack (includes emergency forms and inhalers/EpiPens).\n4. Dial parent contact numbers listed under the Emergency Contacts card.`;
      }
      else if (msgLower.includes('choking') || msgLower.includes('cpr')) {
        reply = `🆘 **First-Aid for Choking:**\nFor infants (under 1 year):\n- Give 5 back blows followed by 5 chest thrusts.\nFor children (over 1 year):\n- Give abdominal thrusts (Heimlich maneuver).\n- Ask a nearby colleague to call emergency services. All staff must maintain up-to-date pediatric CPR certifications.`;
      }
      else {
        reply = `👋 Hello! I am the **CareNest AI Assistant**. I can help you with:\n` +
          `- **Allergy questions** ("Peanut allergy protocol")\n` +
          `- **Medication instructions** ("Fever temperature guidelines")\n` +
          `- **Emergency instructions** ("Choking first aid steps")\n` +
          `${childId ? `\nSince you have a child profile open, you can also ask about **allergies, daily wellness logs, medicines, or pediatrician contacts** specifically for them!` : "\nOpen a child's profile page to ask me specific questions about their health record."}`;
      }
    }

    return res.json({ response: reply });
  } catch (error) {
    return res.status(500).json({ message: 'Error processing chatbot query', error: error.message });
  }
};

// @desc    Generate wellness analysis insights for a child
// @route   GET /api/ai/insights/:childId
// @access  Private
export const generateWellnessInsights = async (req, res) => {
  const { childId } = req.params;

  try {
    const context = await getChildContext(childId);
    if (!context || !context.child) {
      return res.status(404).json({ message: 'Child profile not found' });
    }

    const { child, remarks } = context;

    // Generate dynamic mock insights depending on child data
    const summary = remarks.length > 0 
      ? `Over the last ${remarks.length} checklist cycles, ${child.name} has been feeling mostly ${remarks[0].mood.toLowerCase()} with a ${remarks[0].appetite.toLowerCase()} appetite.`
      : `${child.name} has no logged wellness remarks in the system yet.`;

    const allergiesWarning = child.allergies.length > 0
      ? `🚨 Crucial: Alert staff regarding the **${child.allergies.map(a => a.name).join(', ')}** allergy.`
      : `✅ Health Record: No food or chemical allergies are logged.`;

    const recommendation = remarks.length > 0 && remarks[0].coldSymptoms !== 'None'
      ? `Observation: Runny nose/cough logged on ${remarks[0].date}. Recommendation: Keep hydrated, check temperature periodically, and suggest parent pickup if cough worsens.`
      : `Recommendation: Maintain standard developmental milestones. Growth chart shows heights are within normal ranges for ${child.age}-year-olds.`;

    return res.json({
      summary,
      warnings: allergiesWarning,
      recommendation,
      lastUpdated: new Date()
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error generating health insights', error: error.message });
  }
};
