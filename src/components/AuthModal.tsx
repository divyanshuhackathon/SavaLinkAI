import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  UserCheck, 
  Building2, 
  Sparkles, 
  CheckCircle2, 
  Mail, 
  Lock,
  ArrowRight
} from 'lucide-react';
import { UserProfile, UserRole } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUser: (user: UserProfile) => void;
  onGoogleSignIn: () => Promise<void>;
  currentUserId?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSelectUser,
  onGoogleSignIn,
  currentUserId
}) => {
  const [activeTab, setActiveTab] = useState<'demo_profiles' | 'custom_login'>('demo_profiles');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('volunteer');
  const [location, setLocation] = useState('Bengaluru, Karnataka');

  if (!isOpen) return null;

  const demoProfiles: UserProfile[] = [
    {
      id: 'vol_aarav_01',
      name: 'Aarav Sharma',
      email: 'aarav.volunteer@savalink.org',
      role: 'volunteer',
      location: 'Indiranagar, Bengaluru',
      lat: 12.9716,
      lng: 77.5946,
      phone: '+91 98450 12345',
      skills: ['First Aid', 'Emergency Driving', 'Search & Rescue', 'Food Distribution'],
      rating: 4.9,
      status: 'active',
      impactPoints: 240,
      tasksCompleted: 8,
      badges: ['Rapid Responder', 'Life Saver', 'Flood Guardian']
    },
    {
      id: 'vol_priya_02',
      name: 'Dr. Priya Nair',
      email: 'priya.medical@savalink.org',
      role: 'volunteer',
      location: 'Koramangala, Bengaluru',
      lat: 12.9352,
      lng: 77.6245,
      phone: '+91 98450 67890',
      skills: ['Medical Aid', 'First Aid', 'Triage', 'Doctor', 'Pediatric Care'],
      rating: 5.0,
      status: 'active',
      impactPoints: 350,
      tasksCompleted: 12,
      badges: ['Crisis Surgeon', 'Master Medic', 'Beacon of Hope']
    },
    {
      id: 'ngo_goonj_admin',
      name: 'Goonj Relief Foundation',
      email: 'coordinator@goonj-relief.org',
      role: 'ngo_admin',
      location: 'Bengaluru Central',
      lat: 12.9767,
      lng: 77.5713,
      phone: '+91 80 2548 9000',
      skills: ['Disaster Logistics', 'Relief Camp Management', 'Resource Coordination'],
      rating: 4.95,
      status: 'active',
      impactPoints: 1200,
      tasksCompleted: 45,
      badges: ['Anchor Organization', 'Verified Darpan Hub']
    },
    {
      id: 'ngo_redcross_admin',
      name: 'Red Cross Karnataka Branch',
      email: 'admin@redcross-karnataka.org',
      role: 'ngo_admin',
      location: 'MG Road, Bengaluru',
      lat: 12.9756,
      lng: 77.6066,
      phone: '+91 80 2226 8456',
      skills: ['Blood Donation Camps', 'Disaster Response', 'Ambulance Dispatch'],
      rating: 4.9,
      status: 'active',
      impactPoints: 950,
      tasksCompleted: 34,
      badges: ['Humanitarian Vanguard']
    }
  ];

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newUser: UserProfile = {
      id: `user_${Date.now()}`,
      name: name.trim(),
      email: email || `${name.toLowerCase().replace(/\s+/g, '')}@savalink.org`,
      role,
      location,
      lat: 12.9716 + (Math.random() - 0.5) * 0.05,
      lng: 77.5946 + (Math.random() - 0.5) * 0.05,
      phone: '+91 98000 00000',
      skills: role === 'volunteer' ? ['First Aid', 'Community Aid'] : ['Coordination'],
      rating: 5.0,
      status: 'active',
      impactPoints: 100,
      tasksCompleted: 1,
      badges: ['New Responder']
    };

    onSelectUser(newUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white border border-[#E6E2D3] w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden my-8 animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 bg-[#F9F8F3] border-b border-[#E6E2D3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#5A5A40]/10 text-[#5A5A40] flex items-center justify-center border border-[#5A5A40]/20">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#2C2C2C] font-display">Authentication & Role Switcher</h3>
              <p className="text-xs text-[#6B6B5B] font-medium">Sign in or switch instant testing personas</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8C8A7B] hover:text-[#2C2C2C] hover:bg-[#F5F5F0] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-[#E6E2D3] bg-[#FDFCF8]">
          <button
            onClick={() => setActiveTab('demo_profiles')}
            className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
              activeTab === 'demo_profiles'
                ? 'border-[#5A5A40] text-[#5A5A40] bg-white'
                : 'border-transparent text-[#8C8A7B] hover:text-[#2C2C2C]'
            }`}
          >
            ⚡ Fast Demo Personas (One-Click)
          </button>
          <button
            onClick={() => setActiveTab('custom_login')}
            className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
              activeTab === 'custom_login'
                ? 'border-[#5A5A40] text-[#5A5A40] bg-white'
                : 'border-transparent text-[#8C8A7B] hover:text-[#2C2C2C]'
            }`}
          >
            Create Custom Profile / Auth
          </button>
        </div>

        {/* Tab 1: Demo Profiles */}
        {activeTab === 'demo_profiles' && (
          <div className="p-6 space-y-3">
            <p className="text-xs text-[#6B6B5B] mb-2 font-medium">
              Select any pre-configured identity to immediately test volunteer proximity matching, SOS alert creation, or NGO verification:
            </p>

            <div className="space-y-2.5">
              {demoProfiles.map((p) => {
                const isCurrent = currentUserId === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      onSelectUser(p);
                      onClose();
                    }}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-[#5A5A40]/10 border-[#5A5A40] shadow-xs'
                        : 'bg-[#FDFCF8] border-[#E6E2D3] hover:border-[#8C8A7B]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                        p.role === 'ngo_admin'
                          ? 'bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/20'
                          : 'bg-[#D48166]/10 text-[#D48166] border border-[#D48166]/20'
                      }`}>
                        {p.role === 'ngo_admin' ? <Building2 className="w-5 h-5" /> : <UserCheck className="w-5 h-5" />}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-xs text-[#2C2C2C]">{p.name}</h4>
                          <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-md ${
                            p.role === 'ngo_admin'
                              ? 'bg-[#5A5A40]/10 text-[#5A5A40]'
                              : 'bg-[#D48166]/10 text-[#D48166]'
                          }`}>
                            {p.role === 'ngo_admin' ? 'NGO Admin' : 'Volunteer'}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#6B6B5B] font-medium">{p.location} • {p.skills.slice(0, 2).join(', ')}</p>
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-2">
                      {isCurrent ? (
                        <span className="text-xs text-[#5A5A40] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Active
                        </span>
                      ) : (
                        <ArrowRight className="w-4 h-4 text-[#8C8A7B] group-hover:text-[#2C2C2C]" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Google Sign In option */}
            <div className="pt-4 border-t border-[#E6E2D3]">
              <button
                onClick={async () => {
                  await onGoogleSignIn();
                  onClose();
                }}
                className="w-full py-2.5 bg-white hover:bg-[#F5F5F0] text-[#2C2C2C] font-bold text-xs rounded-xl border border-[#E6E2D3] flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <span>🌐 Sign in with Google Account</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Custom Profile Form */}
        {activeTab === 'custom_login' && (
          <form onSubmit={handleCustomLogin} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#2C2C2C] mb-1">Full Name / Org Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="e.g. Rahul Sen / Smile Relief Trust"
                className="w-full bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3.5 py-2 text-xs text-[#2C2C2C] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2C2C2C] mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. rahul@example.com"
                className="w-full bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3.5 py-2 text-xs text-[#2C2C2C] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#2C2C2C] mb-1">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3 py-2 text-xs text-[#2C2C2C] outline-none"
                >
                  <option value="volunteer">Community Volunteer</option>
                  <option value="ngo_admin">NGO Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2C2C2C] mb-1">Base Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="w-full bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3 py-2 text-xs text-[#2C2C2C] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#5A5A40] hover:bg-[#464632] text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer mt-2"
            >
              Save & Sign In
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
