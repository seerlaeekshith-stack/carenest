import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './models/User.js';
import { Child } from './models/Child.js';
import { HealthRemark } from './models/HealthRemark.js';
import { Notification } from './models/Notification.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const hashPassword = (password) => {
  return bcrypt.hashSync(password, 10);
};

const seedUsers = [
  {
    name: "Dr. Sarah Jenkins",
    email: "admin@carenest.com",
    password: hashPassword("admin123"),
    role: "admin"
  },
  {
    name: "Emily Thompson",
    email: "teacher@carenest.com",
    password: hashPassword("teacher123"),
    role: "staff"
  },
  {
    name: "Marcus Vance",
    email: "parent@carenest.com",
    password: hashPassword("parent123"),
    role: "parent"
  }
];

const seedChildren = (parentEmail) => [
  {
    name: "Leo Vance",
    age: 4,
    gender: "Male",
    dob: "2022-04-12",
    parentName: "Marcus Vance",
    parentEmail: parentEmail,
    parentPhone: "+1 (555) 123-4567",
    address: "742 Evergreen Terrace, Springfield",
    bloodGroup: "O+",
    height: 104,
    weight: 16.5,
    allergies: [
      {
        type: "Food",
        name: "Peanuts",
        severity: "Severe",
        notes: "Anaphylactic reaction. Needs EpiPen immediately."
      },
      {
        type: "Environmental",
        name: "Pollen",
        severity: "Mild",
        notes: "Causes sneezing and runny nose in spring."
      }
    ],
    medicalConditions: [
      {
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
    ]
  },
  {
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
        type: "Medicine",
        name: "Penicillin",
        severity: "Severe",
        notes: "Hives and difficulty breathing."
      },
      {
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
    ]
  },
  {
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
    ]
  }
];

const seedDatabase = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ Seeding failed: MONGODB_URI environment variable is missing.");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("⚡ MongoDB connected for seeding...");

    // Clean databases
    await User.deleteMany({});
    await Child.deleteMany({});
    await HealthRemark.deleteMany({});
    await Notification.deleteMany({});
    console.log("🧹 Cleaned existing users, children, remarks, and notifications.");

    // Seed Users
    const insertedUsers = await User.insertMany(seedUsers);
    console.log(`👤 Seeded ${insertedUsers.length} users successfully.`);

    // Resolve parent email ref
    const parentUser = insertedUsers.find(u => u.role === 'parent');
    const childrenToInsert = seedChildren(parentUser ? parentUser.email : "parent@carenest.com");

    // Seed Children
    const insertedChildren = await Child.insertMany(childrenToInsert);
    console.log(`👶 Seeded ${insertedChildren.length} children profiles successfully.`);

    // Seed health remarks for Leo Vance
    const leo = insertedChildren.find(c => c.name === "Leo Vance");
    const chloe = insertedChildren.find(c => c.name === "Chloe Chen");

    if (leo && chloe) {
      const remarks = [
        {
          childId: leo._id,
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
          loggedBy: "Emily Thompson"
        },
        {
          childId: chloe._id,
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
          loggedBy: "Emily Thompson"
        }
      ];

      await HealthRemark.insertMany(remarks);
      console.log(`📝 Seeded health remarks successfully.`);
    }

    console.log("🎉 Seeding completed successfully!");
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error.message);
    process.exit(1);
  }
};

seedDatabase();
