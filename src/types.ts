export type UserRole = 'volunteer' | 'ngo_admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  location: string;
  lat: number;
  lng: number;
  phone?: string;
  skills: string[];
  rating: number;
  status: 'available' | 'busy' | 'offline' | 'active';
  impactPoints: number;
  tasksCompleted: number;
  badges: string[];
  avatarUrl?: string;
  bio?: string;
  createdAt?: string;
}

export interface NgoProfile {
  id: string;
  userId: string;
  ngoName: string;
  darpanId: string;
  focusAreas: string[];
  address: string;
  lat: number;
  lng: number;
  phone?: string;
  email?: string;
  verificationStatus: 'verified' | 'pending' | 'unverified';
  verificationNotes?: string;
  website?: string;
  createdAt: string;
}

export type TaskUrgency = 'normal' | 'sos';
export type TaskStatus = 'open' | 'in_progress' | 'completed';

export interface TaskAlert {
  id: string;
  title: string;
  description: string;
  ngoId: string;
  ngoName: string;
  requiredSkills: string[];
  urgency: TaskUrgency;
  category: string;
  lat: number;
  lng: number;
  address: string;
  volunteersNeeded: number;
  assignedVolunteers: string[]; // volunteer user IDs
  status: TaskStatus;
  impactSummary?: string;
  createdAt: string;
  contactPhone?: string;
  estimatedDuration?: string;
  safetyGuidelines?: string[];
}

export interface SOSAlert {
  id: string;
  reportedBy: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium';
  lat: number;
  lng: number;
  address: string;
  status: 'active' | 'resolved';
  responders: string[];
  createdAt: string;
  contactNumber?: string;
}

export interface ImpactCertificate {
  id: string;
  volunteerId: string;
  volunteerName: string;
  taskId: string;
  taskTitle: string;
  ngoId?: string;
  ngoName: string;
  category?: string;
  issuedAt: string;
  hoursContributed: number;
  aiSummary: string;
  badgeEarned: string;
}

export interface VolunteerMatch {
  volunteer: UserProfile;
  matchScore: number; // 0 - 100
  distanceKm: number;
  matchingSkills: string[];
  rationale: string;
  recommendedAction: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  draftAlert?: Partial<TaskAlert>;
  sources?: { title: string; uri: string }[];
}

export interface DisasterNewsItem {
  title: string;
  source: string;
  snippet: string;
  urgency: 'critical' | 'high' | 'moderate';
  location: string;
  timestamp?: string;
  url?: string;
}

export interface GroundedPlace {
  name: string;
  address: string;
  type: string;
  lat?: number;
  lng?: number;
  phone?: string;
  url?: string;
}
