import { HealthRemark } from '../models/HealthRemark.js';
import { MemoryStore } from '../utils/memoryStore.js';
import { Notification } from '../models/Notification.js';

// @desc    Get all daily logs/remarks for a specific child
// @route   GET /api/health/remarks/:childId
// @access  Private
export const getRemarksForChild = async (req, res) => {
  const { childId } = req.params;

  try {
    let list = [];
    if (global.useMongo) {
      list = await HealthRemark.find({ childId }).sort({ date: -1 });
    } else {
      list = MemoryStore.getRemarksForChild(childId);
    }
    return res.json(list);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving daily logs', error: error.message });
  }
};

// @desc    Add or update daily wellness logs
// @route   POST /api/health/remarks
// @access  Private (Staff, Admin)
export const createOrUpdateRemark = async (req, res) => {
  const {
    childId,
    date,
    feverStatus,
    coldSymptoms,
    mood,
    appetite,
    energyLevel,
    sleepQuality,
    bathroomNotes,
    injuryReports,
    generalWellnessNotes
  } = req.body;

  const teacherName = req.user.name;

  if (!childId || !date || !feverStatus || !coldSymptoms || !mood || !appetite || !energyLevel || !sleepQuality || !bathroomNotes) {
    return res.status(400).json({ message: 'Missing required health checklist fields' });
  }

  try {
    let log = null;
    let isUpdate = false;

    if (global.useMongo) {
      // Find if already exists
      const existing = await HealthRemark.findOne({ childId, date });
      if (existing) {
        isUpdate = true;
        existing.feverStatus = feverStatus;
        existing.coldSymptoms = coldSymptoms;
        existing.mood = mood;
        existing.appetite = appetite;
        existing.energyLevel = energyLevel;
        existing.sleepQuality = sleepQuality;
        existing.bathroomNotes = bathroomNotes;
        existing.injuryReports = injuryReports || 'None';
        existing.generalWellnessNotes = generalWellnessNotes || '';
        existing.loggedBy = teacherName;
        log = await existing.save();
      } else {
        log = new HealthRemark({
          childId,
          date,
          feverStatus,
          coldSymptoms,
          mood,
          appetite,
          energyLevel,
          sleepQuality,
          bathroomNotes,
          injuryReports: injuryReports || 'None',
          generalWellnessNotes: generalWellnessNotes || '',
          loggedBy: teacherName
        });
        await log.save();
      }
    } else {
      log = MemoryStore.createRemark({
        childId,
        date,
        feverStatus,
        coldSymptoms,
        mood,
        appetite,
        energyLevel,
        sleepQuality,
        bathroomNotes,
        injuryReports: injuryReports || 'None',
        generalWellnessNotes: generalWellnessNotes || '',
        loggedBy: teacherName
      });
    }

    // Trigger wellness notification
    const childName = global.useMongo 
      ? (await import('../models/Child.js')).Child.findById(childId).then(c => c?.name || 'Child')
      : MemoryStore.getChildById(childId)?.name || 'Child';
      
    const resolvedName = (childName instanceof Promise) ? await childName : childName;
    const title = `Daily Wellness Log Added: ${resolvedName}`;
    const message = `Teacher ${teacherName} logged wellness status: Fever: ${feverStatus}, Mood: ${mood}, Appetite: ${appetite}.`;
    
    if (global.useMongo) {
      await Notification.create({ title, message, type: 'wellness', childId });
    } else {
      MemoryStore.createNotification({ title, message, type: 'wellness', childId });
    }

    return res.status(isUpdate ? 200 : 201).json({ message: 'Wellness checklist recorded', log });
  } catch (error) {
    return res.status(500).json({ message: 'Error recording wellness checklist', error: error.message });
  }
};
