import { Child } from '../models/Child.js';
import { MemoryStore } from '../utils/memoryStore.js';
import { Notification } from '../models/Notification.js';

// Helper to create severe allergy notifications
const checkAndNotifyAllergies = async (child, allergiesList) => {
  const severe = (allergiesList || []).filter(a => a.severity === 'Severe');
  for (const allergy of severe) {
    const title = `Severe Allergy Warning: ${allergy.name}`;
    const message = `${child.name} (${child.bloodGroup}) has a SEVERE allergy to ${allergy.name}. Emergency instructions: ${allergy.notes || 'Contact parent immediately'}.`;
    
    if (global.useMongo) {
      await Notification.create({
        title,
        message,
        type: 'allergy',
        childId: child._id
      });
    } else {
      MemoryStore.createNotification({
        title,
        message,
        type: 'allergy',
        childId: child._id
      });
    }
  }
};

// @desc    Get all children (with filtering & search)
// @route   GET /api/children
// @access  Private (Admin, Staff, Parent)
export const getChildren = async (req, res) => {
  const { search, parentEmail } = req.query;

  try {
    let list = [];
    if (global.useMongo) {
      let filter = {};
      if (parentEmail) {
        filter.parentEmail = parentEmail.toLowerCase();
      }
      if (search) {
        filter.name = { $regex: search, $options: 'i' };
      }
      list = await Child.find(filter);
    } else {
      list = MemoryStore.getChildren();
      if (parentEmail) {
        list = list.filter(c => c.parentEmail.toLowerCase() === parentEmail.toLowerCase());
      }
      if (search) {
        list = list.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
      }
    }
    return res.json(list);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving children', error: error.message });
  }
};

// @desc    Get single child details
// @route   GET /api/children/:id
// @access  Private
export const getChildById = async (req, res) => {
  const { id } = req.params;

  try {
    let child = null;
    if (global.useMongo) {
      child = await Child.findById(id);
    } else {
      child = MemoryStore.getChildById(id);
    }

    if (!child) {
      return res.status(404).json({ message: 'Child profile not found' });
    }
    return res.json(child);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching child details', error: error.message });
  }
};

// @desc    Create a new child profile
// @route   POST /api/children
// @access  Private (Admin, Staff)
export const createChild = async (req, res) => {
  try {
    let child = null;
    if (global.useMongo) {
      child = new Child(req.body);
      await child.save();
    } else {
      child = MemoryStore.createChild(req.body);
    }

    // Check for severe allergies to create warning alerts
    await checkAndNotifyAllergies(child, req.body.allergies);

    return res.status(201).json(child);
  } catch (error) {
    return res.status(400).json({ message: 'Error creating child profile', error: error.message });
  }
};

// @desc    Update child profile details
// @route   PUT /api/children/:id
// @access  Private (Admin, Staff, Parent)
export const updateChild = async (req, res) => {
  const { id } = req.params;

  try {
    let updated = null;
    if (global.useMongo) {
      updated = await Child.findByIdAndUpdate(id, req.body, { new: true });
    } else {
      updated = MemoryStore.updateChild(id, req.body);
    }

    if (!updated) {
      return res.status(404).json({ message: 'Child profile not found' });
    }

    return res.json(updated);
  } catch (error) {
    return res.status(400).json({ message: 'Error updating child profile', error: error.message });
  }
};

// @desc    Delete child profile
// @route   DELETE /api/children/:id
// @access  Private (Admin)
export const deleteChild = async (req, res) => {
  const { id } = req.params;

  try {
    let success = false;
    if (global.useMongo) {
      const deleted = await Child.findByIdAndDelete(id);
      success = !!deleted;
    } else {
      success = MemoryStore.deleteChild(id);
    }

    if (!success) {
      return res.status(404).json({ message: 'Child profile not found' });
    }
    return res.json({ message: 'Child profile deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Error deleting child profile', error: error.message });
  }
};

// @desc    Administer medicine log status
// @route   POST /api/children/:id/medicines/:medId/log
// @access  Private (Staff)
export const administerMedicine = async (req, res) => {
  const { id, medId } = req.params;
  const { date, time, status } = req.body;
  const teacherName = req.user.name;

  if (!date || !time || !status) {
    return res.status(400).json({ message: 'Please specify date, time, and medication status' });
  }

  try {
    let child = null;
    if (global.useMongo) {
      child = await Child.findById(id);
      if (child) {
        const medicine = child.medicines.id(medId);
        if (medicine) {
          medicine.logs.push({ date, time, administeredBy: teacherName, status });
          await child.save();
        } else {
          return res.status(404).json({ message: 'Medicine record not found' });
        }
      }
    } else {
      child = MemoryStore.getChildById(id);
      if (child) {
        const medicine = child.medicines.find(m => m._id === medId);
        if (medicine) {
          if (!medicine.logs) medicine.logs = [];
          medicine.logs.push({
            _id: 'l_' + Math.random().toString(36).substr(2, 9),
            date,
            time,
            administeredBy: teacherName,
            status
          });
        } else {
          return res.status(404).json({ message: 'Medicine record not found' });
        }
      }
    }

    if (!child) {
      return res.status(404).json({ message: 'Child profile not found' });
    }

    // Trigger Notification for confirmation
    const message = `${child.name} was given ${child.medicines.find(m => m._id === medId || m._id?.toString() === medId)?.name || 'medicine'} dosage: ${status} by ${teacherName} at ${time}.`;
    const title = `Medicine Administered: ${child.name}`;
    if (global.useMongo) {
      await Notification.create({ title, message, type: 'medicine', childId: child._id });
    } else {
      MemoryStore.createNotification({ title, message, type: 'medicine', childId: child._id });
    }

    return res.json({ message: 'Medication administration logged successfully', child });
  } catch (error) {
    return res.status(500).json({ message: 'Error logging medication administration', error: error.message });
  }
};

// @desc    Update vaccination status
// @route   POST /api/children/:id/vaccinations/:vacIndex
// @access  Private (Staff, Admin)
export const updateVaccination = async (req, res) => {
  const { id, vacIndex } = req.params;
  const { status, date } = req.body;

  try {
    let child = null;
    if (global.useMongo) {
      child = await Child.findById(id);
      if (child && child.vaccinations[vacIndex]) {
        child.vaccinations[vacIndex].status = status;
        child.vaccinations[vacIndex].date = date;
        await child.save();
      }
    } else {
      child = MemoryStore.getChildById(id);
      if (child && child.vaccinations[vacIndex]) {
        child.vaccinations[vacIndex].status = status;
        child.vaccinations[vacIndex].date = date;
      }
    }

    if (!child) {
      return res.status(404).json({ message: 'Child or vaccination milestone not found' });
    }

    return res.json({ message: 'Vaccination updated successfully', child });
  } catch (error) {
    return res.status(500).json({ message: 'Error updating vaccination', error: error.message });
  }
};
