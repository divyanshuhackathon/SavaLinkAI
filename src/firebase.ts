import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as fbSignOut, 
  onAuthStateChanged,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  onSnapshot, 
  query, 
  where,
  getDocFromServer
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { UserProfile, NgoProfile, TaskAlert, ImpactCertificate } from './types';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

// Test connection on boot
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Client offline or initial Firestore check bypassed.");
    }
  }
}
testConnection();

// Auth Helpers
export const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle(): Promise<UserProfile | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const fbUser = result.user;
    
    // Check if profile exists
    const userDocRef = doc(db, 'users', fbUser.uid);
    const userSnap = await getDoc(userDocRef);

    if (userSnap.exists()) {
      return userSnap.data() as UserProfile;
    } else {
      // Create default Volunteer profile
      const newProfile: UserProfile = {
        id: fbUser.uid,
        name: fbUser.displayName || 'Community Volunteer',
        email: fbUser.email || '',
        role: 'volunteer',
        location: 'Bengaluru, India',
        lat: 12.9716,
        lng: 77.5946,
        phone: '+91 98765 43210',
        skills: ['First Aid', 'Emergency Response', 'Disaster Relief', 'Logistics'],
        rating: 4.9,
        status: 'available',
        impactPoints: 120,
        tasksCompleted: 4,
        badges: ['Rapid Responder', 'Life Saver'],
        avatarUrl: fbUser.photoURL || undefined,
        createdAt: new Date().toISOString()
      };
      await setDoc(userDocRef, newProfile);
      return newProfile;
    }
  } catch (error) {
    console.error('Google Sign-in failed:', error);
    throw error;
  }
}

export async function signOutUser() {
  await fbSignOut(auth);
}

export const initialSampleTasks: TaskAlert[] = [
  {
    id: 'task_sos_flood_relief',
    title: '🚨 Urgent: Flood Relief Food & Water Distribution',
    description: 'Flash flooding reported in low-lying residential sectors. Urgent deployment needed to pack and distribute 500+ ration kits and clean bottled drinking water to affected families.',
    ngoId: 'ngo_goonj_relief',
    ngoName: 'Goonj Humanitarian Response',
    requiredSkills: ['Disaster Relief', 'Logistics', 'Heavy Lifting', 'Food Distribution'],
    urgency: 'sos',
    category: 'Disaster Relief',
    lat: 12.9785,
    lng: 77.6408,
    address: 'Indiranagar 100ft Relief Center, Bengaluru',
    volunteersNeeded: 15,
    assignedVolunteers: ['vol_1', 'vol_2'],
    status: 'open',
    contactPhone: '+91 80 4123 9999',
    estimatedDuration: '4-5 Hours',
    safetyGuidelines: ['Wear waterproof boots', 'Gloves and high-visibility vests will be provided', 'Stay in pairs'],
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'task_medical_camp',
    title: '🩺 Free Medical & Triage Camp Support',
    description: 'Assisting senior doctors and paramedics at the temporary health checkup camp for displaced citizens. Volunteer nurses, triage coordinators, and general assistants needed.',
    ngoId: 'ngo_redcross_blr',
    ngoName: 'Indian Red Cross Society',
    requiredSkills: ['First Aid', 'Medical Triage', 'Patient Care', 'Crowd Management'],
    urgency: 'normal',
    category: 'Medical Aid',
    lat: 12.9352,
    lng: 77.6245,
    address: 'Koramangala Indoor Stadium Hub, Bengaluru',
    volunteersNeeded: 8,
    assignedVolunteers: ['vol_3'],
    status: 'open',
    contactPhone: '+91 80 2222 5555',
    estimatedDuration: '6 Hours',
    safetyGuidelines: ['Medical masks mandatory', 'Sanitize hands between patient queues'],
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 'task_sos_animal_rescue',
    title: '🐾 Emergency Animal Evacuation & Fostering',
    description: 'Stranded stray dogs and cattle near overflowing canal embankment require rescue boats, leashing, and transfer to temporary animal shelter.',
    ngoId: 'ngo_cupa_blr',
    ngoName: 'CUPA Animal Welfare',
    requiredSkills: ['Animal Handling', 'Boat Navigation', 'First Aid'],
    urgency: 'sos',
    category: 'Animal Rescue',
    lat: 12.9915,
    lng: 77.5855,
    address: 'Hebbal Lake Periphery, Bengaluru',
    volunteersNeeded: 6,
    assignedVolunteers: [],
    status: 'open',
    contactPhone: '+91 99000 11222',
    estimatedDuration: '3 Hours',
    safetyGuidelines: ['Protective gloves required', 'Do not enter swift currents without harness'],
    createdAt: new Date(Date.now() - 3600000 * 1).toISOString()
  },
  {
    id: 'task_shelter_setup',
    title: '⛺ Community Emergency Night Shelter Setup',
    description: 'Assembling temporary waterproof tents, bedding, blankets, and solar lanterns for 80 families displaced by storm damage.',
    ngoId: 'ngo_habitat_india',
    ngoName: 'Habitat for Humanity',
    requiredSkills: ['Shelter Construction', 'Carpentry', 'Logistics'],
    urgency: 'normal',
    category: 'Shelter Support',
    lat: 12.9121,
    lng: 77.6446,
    address: 'HSR Layout Sector 2 Ground, Bengaluru',
    volunteersNeeded: 12,
    assignedVolunteers: ['vol_4', 'vol_5'],
    status: 'in_progress',
    contactPhone: '+91 80 7777 8888',
    estimatedDuration: '5 Hours',
    safetyGuidelines: ['Safety helmets required when assembling frame rods'],
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];

export const initialSampleVolunteers: UserProfile[] = [
  {
    id: 'vol_aarav_01',
    name: 'Aarav Sharma',
    email: 'aarav.volunteer@savalink.org',
    role: 'volunteer',
    location: 'Indiranagar, Bengaluru',
    lat: 12.9784,
    lng: 77.6409,
    phone: '+91 98450 12345',
    skills: ['First Aid', 'Disaster Relief', 'Food Distribution', 'Driving (4x4)'],
    rating: 4.95,
    status: 'available',
    impactPoints: 480,
    tasksCompleted: 18,
    badges: ['Flood Hero', 'Rapid Responder', 'Golden Heart'],
    bio: 'Certified disaster responder with 4 years volunteer experience in flood & earthquake relief.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'vol_2',
    name: 'Dr. Priya Nair',
    email: 'priya.nair.md@gmail.com',
    role: 'volunteer',
    location: 'Koramangala, Bengaluru',
    lat: 12.9350,
    lng: 77.6240,
    phone: '+91 98111 22334',
    skills: ['Medical Triage', 'First Aid', 'Emergency Medicine', 'Patient Care'],
    rating: 5.0,
    status: 'available',
    impactPoints: 620,
    tasksCompleted: 24,
    badges: ['Medical Pillar', 'Lifesaver Elite', 'Master Healer'],
    bio: 'General Physician & wilderness first responder volunteering for public health emergencies.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'vol_3',
    name: 'Rohan Mehta',
    email: 'rohan.tech.relief@gmail.com',
    role: 'volunteer',
    location: 'HSR Layout, Bengaluru',
    lat: 12.9125,
    lng: 77.6440,
    phone: '+91 97333 44556',
    skills: ['Logistics', 'Radio Communication (HAM)', 'Shelter Construction', 'Drone Recon'],
    rating: 4.88,
    status: 'available',
    impactPoints: 340,
    tasksCompleted: 11,
    badges: ['Logistics Maestro', 'Sky Watcher'],
    bio: 'HAM radio operator and drone pilot assisting in ground search and supply chain mapping.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'vol_4',
    name: 'Ananya Deshmukh',
    email: 'ananya.care@gmail.com',
    role: 'volunteer',
    location: 'Malleshwaram, Bengaluru',
    lat: 12.9980,
    lng: 77.5710,
    phone: '+91 96555 88990',
    skills: ['Counseling', 'Child Care', 'Food Distribution', 'Translation (Kannada/Hindi/English)'],
    rating: 4.92,
    status: 'busy',
    impactPoints: 290,
    tasksCompleted: 9,
    badges: ['Empathy Anchor', 'Community Voice'],
    bio: 'Crisis counselor and community organizer specializing in rehabilitation shelters.',
    createdAt: new Date().toISOString()
  }
];

// Seed initial realistic mock tasks and profiles if firestore is empty
export async function seedInitialDataIfEmpty() {
  try {
    const tasksCol = collection(db, 'tasks');
    const tasksSnap = await getDocs(tasksCol);
    if (tasksSnap.empty) {
      for (const t of initialSampleTasks) {
        await setDoc(doc(db, 'tasks', t.id), t);
      }
    }

    const usersCol = collection(db, 'users');
    const usersSnap = await getDocs(usersCol);
    if (usersSnap.empty) {
      for (const v of initialSampleVolunteers) {
        await setDoc(doc(db, 'users', v.id), v);
      }
    }
  } catch (err) {
    console.warn('Initial data seeding note (using in-memory fallback):', err);
  }
}
