import bcrypt from 'bcryptjs';

// Seed data helper
const hashPasswordSync = (password) => {
  return bcrypt.hashSync(password, 10);
};

// Initial seeded data
const initialUsers = [
  {
    _id: "u1",
    name: "Dr. Sarah Jenkins",
    email: "admin@carenest.com",
    passwordHash: hashPasswordSync("admin123"),
    role: "admin",
    createdAt: new Date()
  },
  {
    _id: "u2",
    name: "Emily Thompson",
    email: "teacher@carenest.com",
    passwordHash: hashPasswordSync("teacher123"),
    role: "staff",
    createdAt: new Date()
  },
  {
    _id: "u3",
    name: "Marcus Vance",
    email: "parent@carenest.com",
    passwordHash: hashPasswordSync("parent123"),
    role: "parent",
    createdAt: new Date()
  }
];

const initialChildren = [
  {
    _id: "c1",
    name: "Leo Vance",
    age: 4,
    gender: "Male",
    dob: "2022-04-12",
    parentName: "Marcus Vance",
    parentEmail: "parent@carenest.com",
    parentPhone: "+1 (555) 123-4567",
    address: "742 Evergreen Terrace, Springfield",
    bloodGroup: "O+",
    height: 104, // cm
    weight: 16.5, // kg
    allergies: [
      {
        _id: "a1",
        type: "Food",
        name: "Peanuts",
        severity: "Severe",
        notes: "Anaphylactic reaction. Needs EpiPen immediately."
      },
      {
        _id: "a2",
        type: "Environmental",
        name: "Pollen",
        severity: "Mild",
        notes: "Causes sneezing and runny nose in spring."
      }
    ],
    medicalConditions: [
      {
        _id: "m1",
        name: "Mild Asthma",
        notes: "Inhaler kept in teacher locker for emergency use."
      }
    ],
    vaccinations: [
      { name: "MMR", status: "Completed", date: "2023-05-10" },
      { name: "Varicella", status: "Completed", date: "2023-06-15" },
      { name: "DTaP", status: "Completed", date: "2024-01-20" },
      { name: "Polio", status: "Completed", date: "2024-02-12" },
      { name: "Hepatitis B", status: "Completed", date: "2022-05-01" },
      { name: "Influenza", status: "Due", date: "2026-10-15" }
    ],
    medicines: [
      {
        _id: "med1",
        name: "ProAir HFA (Albuterol)",
        dosage: "2 puffs",
        timing: "12:00 PM",
        frequency: "Once Daily",
        startDate: "2026-05-01",
        endDate: "2026-06-01",
        instructions: "Administer only if wheezing occurs.",
        status: "Active",
        logs: [
          { date: "2026-05-28", time: "12:05 PM", administeredBy: "Emily Thompson", status: "Given" }
        ]
      }
    ],
    doctorName: "Dr. Amanda Reyes",
    doctorPhone: "+1 (555) 987-6543",
    emergencyContacts: [
      { name: "Marcus Vance", relationship: "Father", phone: "+1 (555) 123-4567" },
      { name: "Linda Vance", relationship: "Mother", phone: "+1 (555) 123-4568" }
    ],
    avatarUrl: "",
    createdAt: new Date()
  },
  {
    _id: "c2",
    name: "Chloe Chen",
    age: 3,
    gender: "Female",
    dob: "2023-01-22",
    parentName: "David Chen",
    parentEmail: "david.chen@example.com",
    parentPhone: "+1 (555) 321-7654",
    address: "128 Oakwood Lane, Riverdale",
    bloodGroup: "A-",
    height: 96,
    weight: 14.2,
    allergies: [
      {
        _id: "a3",
        type: "Medicine",
        name: "Penicillin",
        severity: "Severe",
        notes: "Hives and difficulty breathing."
      },
      {
        _id: "a4",
        type: "Food",
        name: "Dairy",
        severity: "Moderate",
        notes: "Causes eczema breakouts and stomach cramps."
      }
    ],
    medicalConditions: [],
    vaccinations: [
      { name: "MMR", status: "Completed", date: "2024-02-14" },
      { name: "Varicella", status: "Completed", date: "2024-03-01" },
      { name: "DTaP", status: "Completed", date: "2024-11-10" },
      { name: "Polio", status: "Completed", date: "2024-11-20" },
      { name: "Hepatitis A", status: "Due", date: "2026-07-01" }
    ],
    medicines: [
      {
        _id: "med2",
        name: "Claritin Kids Syrup",
        dosage: "5ml",
        timing: "09:00 AM",
        frequency: "Once Daily",
        startDate: "2026-05-25",
        endDate: "2026-06-05",
        instructions: "Give after morning snack.",
        status: "Active",
        logs: [
          { date: "2026-05-28", time: "09:15 AM", administeredBy: "Emily Thompson", status: "Given" }
        ]
      }
    ],
    doctorName: "Dr. Amanda Reyes",
    doctorPhone: "+1 (555) 987-6543",
    emergencyContacts: [
      { name: "David Chen", relationship: "Father", phone: "+1 (555) 321-7654" }
    ],
    avatarUrl: "",
    createdAt: new Date()
  },
  {
    _id: "c3",
    name: "Oliver Robinson",
    age: 5,
    gender: "Male",
    dob: "2021-09-05",
    parentName: "Sophia Robinson",
    parentEmail: "sophia.r@example.com",
    parentPhone: "+1 (555) 890-4321",
    address: "42 Maple Court, Greendale",
    bloodGroup: "B+",
    height: 110,
    weight: 18.2,
    allergies: [],
    medicalConditions: [],
    vaccinations: [
      { name: "MMR", status: "Completed", date: "2022-10-12" },
      { name: "Varicella", status: "Completed", date: "2022-11-05" },
      { name: "DTaP", status: "Completed", date: "2025-09-12" }
    ],
    medicines: [],
    doctorName: "Dr. Julian Patel",
    doctorPhone: "+1 (555) 456-1122",
    emergencyContacts: [
      { name: "Sophia Robinson", relationship: "Mother", phone: "+1 (555) 890-4321" }
    ],
    avatarUrl: "",
    createdAt: new Date()
  }
];

const initialRemarks = [
  {
    _id: "r1",
    childId: "c1",
    date: "2026-05-28",
    feverStatus: "No Fever",
    coldSymptoms: "None",
    mood: "Cheerful & energetic",
    appetite: "Excellent",
    energyLevel: "High",
    sleepQuality: "Excellent",
    bathroomNotes: "Normal",
    injuryReports: "None",
    generalWellnessNotes: "Leo had a fantastic day. He shared his toys and finished his lunch.",
    loggedBy: "Emily Thompson",
    createdAt: new Date()
  },
  {
    _id: "r2",
    childId: "c2",
    date: "2026-05-28",
    feverStatus: "Warm (99.1°F)",
    coldSymptoms: "Runny nose",
    mood: "Clingy",
    appetite: "Fair",
    energyLevel: "Medium",
    sleepQuality: "Fussy, woke up once",
    bathroomNotes: "Normal",
    injuryReports: "None",
    generalWellnessNotes: "Chloe had a slight runny nose today. We monitored her temperature which remained normal. She ate half of her snacks.",
    loggedBy: "Emily Thompson",
    createdAt: new Date()
  }
];

const initialNotifications = [
  {
    _id: "n1",
    title: "Severe Allergy Warning: Peanuts",
    message: "Leo Vance (O+) has a severe allergy to Peanuts. Epipen in Teacher locker.",
    type: "allergy",
    childId: "c1",
    read: false,
    createdAt: new Date()
  },
  {
    _id: "n2",
    title: "Medicine Scheduled: Claritin Kids Syrup",
    message: "Claritin Kids Syrup for Chloe Chen is due at 09:00 AM.",
    type: "medicine",
    childId: "c2",
    read: false,
    createdAt: new Date()
  }
];

class MemoryStoreClass {
  constructor() {
    this.users = [...initialUsers];
    this.children = [...initialChildren];
    this.remarks = [...initialRemarks];
    this.notifications = [...initialNotifications];
  }

  // --- Users Operations ---
  findUserByEmail(email) {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    return this.users.find(u => u._id === id);
  }

  createUser(userObj) {
    const newUser = {
      _id: 'u_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      ...userObj
    };
    this.users.push(newUser);
    return newUser;
  }

  getUsers() {
    return this.users;
  }

  // --- Children Operations ---
  getChildren() {
    return this.children;
  }

  getChildById(id) {
    return this.children.find(c => c._id === id);
  }

  createChild(childObj) {
    const newChild = {
      _id: 'c_' + Math.random().toString(36).substr(2, 9),
      allergies: childObj.allergies || [],
      medicalConditions: childObj.medicalConditions || [],
      vaccinations: childObj.vaccinations || [],
      medicines: childObj.medicines || [],
      emergencyContacts: childObj.emergencyContacts || [],
      createdAt: new Date(),
      ...childObj
    };
    this.children.push(newChild);
    return newChild;
  }

  updateChild(id, updateObj) {
    const idx = this.children.findIndex(c => c._id === id);
    if (idx === -1) return null;
    this.children[idx] = { ...this.children[idx], ...updateObj };
    return this.children[idx];
  }

  deleteChild(id) {
    const idx = this.children.findIndex(c => c._id === id);
    if (idx === -1) return false;
    this.children.splice(idx, 1);
    // Also remove remarks
    this.remarks = this.remarks.filter(r => r.childId !== id);
    this.notifications = this.notifications.filter(n => n.childId !== id);
    return true;
  }

  // --- Daily Remarks Operations ---
  getRemarks() {
    return this.remarks;
  }

  getRemarksForChild(childId) {
    return this.remarks.filter(r => r.childId === childId).sort((a,b) => new Date(b.date) - new Date(a.date));
  }

  createRemark(remarkObj) {
    const newRemark = {
      _id: 'r_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      ...remarkObj
    };
    // Replace if same child and same date exists
    const idx = this.remarks.findIndex(r => r.childId === remarkObj.childId && r.date === remarkObj.date);
    if (idx !== -1) {
      this.remarks[idx] = { ...this.remarks[idx], ...remarkObj };
      return this.remarks[idx];
    }
    this.remarks.push(newRemark);
    return newRemark;
  }

  // --- Notifications Operations ---
  getNotifications() {
    return this.notifications;
  }

  createNotification(notifObj) {
    const newNotif = {
      _id: 'n_' + Math.random().toString(36).substr(2, 9),
      read: false,
      createdAt: new Date(),
      ...notifObj
    };
    this.notifications.unshift(newNotif); // latest first
    return newNotif;
  }

  markNotificationAsRead(id) {
    const notif = this.notifications.find(n => n._id === id);
    if (notif) notif.read = true;
    return notif;
  }

  clearNotifications() {
    this.notifications = [];
  }
}

export const MemoryStore = new MemoryStoreClass();
