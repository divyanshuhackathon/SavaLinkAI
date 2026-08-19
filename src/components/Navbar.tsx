import React from 'react';
import { 
  ShieldAlert, 
  MapPin, 
  Sparkles, 
  Award, 
  Radio, 
  UserCheck, 
  Building2, 
  LogOut, 
  Flame,
  Globe2
} from 'lucide-react';
import { UserProfile, UserRole } from '../types';

interface NavbarProps {
  currentUser: UserProfile | null;
  activeRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onOpenDisasterFeed: () => void;
  onOpenTaskModal: () => void;
  sosCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeRole,
  onRoleChange,
  onOpenAuth,
  onSignOut,
  onOpenDisasterFeed,
  onOpenTaskModal,
  sosCount
}) => {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E6E2D3] shadow-xs">
      {/* Urgent Alert Banner */}
      {sosCount > 0 && (
        <div className="bg-gradient-to-r from-[#D48166] via-[#B85D43] to-[#D48166] text-white px-4 py-1.5 text-xs font-semibold flex items-center justify-between shadow-inner">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
            </span>
            <span className="tracking-wide">
              LIVE ALERT: {sosCount} active SOS emergency needs requiring immediate volunteer mobilization.
            </span>
          </div>
          <button 
            onClick={onOpenDisasterFeed}
            className="hidden sm:inline-flex items-center gap-1 bg-black/20 hover:bg-black/30 text-white px-2.5 py-0.5 rounded-full text-xs transition-colors shrink-0 font-medium"
          >
            <Globe2 className="w-3 h-3" />
            Live Search Radar
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#5A5A40] flex items-center justify-center shadow-md text-white font-bold text-lg">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold font-display tracking-tight text-[#5A5A40]">
                  Sava<span className="text-[#5A5A40]">Link</span><span className="text-[#D48166]">AI</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/20">
                  Live
                </span>
              </div>
              <p className="text-[11px] text-[#8C8A7B] hidden sm:block font-medium">
                NGO & Community Volunteer Impact Network
              </p>
            </div>
          </div>

          {/* Role Switcher Pills */}
          <div className="hidden md:flex items-center bg-[#F5F5F0] p-1 rounded-xl border border-[#E6E2D3]">
            <button
              onClick={() => onRoleChange('volunteer')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeRole === 'volunteer'
                  ? 'bg-[#5A5A40] text-white shadow-sm'
                  : 'text-[#6B6B5B] hover:text-[#2C2C2C]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Volunteer Portal
            </button>
            <button
              onClick={() => onRoleChange('ngo_admin')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeRole === 'ngo_admin'
                  ? 'bg-[#D48166] text-white shadow-sm'
                  : 'text-[#6B6B5B] hover:text-[#2C2C2C]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              NGO Command Center
            </button>
          </div>

          {/* Right Action Items */}
          <div className="flex items-center gap-2.5">
            {/* Live Search Radar Button */}
            <button
              onClick={onOpenDisasterFeed}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#F5F5F0] hover:bg-[#EBE9E1] text-[#2C2C2C] border border-[#E6E2D3] transition-colors cursor-pointer"
              title="Search Grounded Disaster Updates"
            >
              <Radio className="w-3.5 h-3.5 text-[#D48166] animate-pulse" />
              <span className="hidden sm:inline font-semibold">Disaster Radar</span>
            </button>

            {/* NGO Post Task Button */}
            {activeRole === 'ngo_admin' && (
              <button
                onClick={onOpenTaskModal}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#D48166] hover:bg-[#C26E53] text-white shadow-sm transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Post Need (AI)</span>
              </button>
            )}

            {/* User Profile / Auth */}
            {currentUser ? (
              <div className="flex items-center gap-2.5 pl-2 border-l border-[#E6E2D3]">
                <div className="hidden lg:flex flex-col items-end text-right">
                  <span className="text-xs font-bold text-[#2C2C2C] leading-tight">
                    {currentUser.name}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] text-[#D48166] font-semibold">
                    <Flame className="w-3 h-3 text-[#D48166] fill-[#D48166]" />
                    <span>{currentUser.impactPoints} Impact Pts</span>
                  </div>
                </div>

                <div className="relative group">
                  <div className="w-9 h-9 rounded-full bg-[#D48166] border-2 border-white shadow-xs flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                    {currentUser.avatarUrl ? (
                      <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
                    ) : (
                      currentUser.name.charAt(0).toUpperCase()
                    )}
                  </div>
                </div>

                <button
                  onClick={onSignOut}
                  title="Sign Out"
                  className="p-2 text-[#8C8A7B] hover:text-[#D48166] hover:bg-[#F5F5F0] rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#5A5A40] hover:bg-[#464632] text-white shadow-sm transition-all cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Sign In / Profile</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Role Switcher */}
        <div className="flex md:hidden items-center justify-between py-2 border-t border-[#E6E2D3]">
          <div className="flex items-center gap-1 w-full bg-[#F5F5F0] p-1 rounded-xl border border-[#E6E2D3]">
            <button
              onClick={() => onRoleChange('volunteer')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeRole === 'volunteer'
                  ? 'bg-[#5A5A40] text-white'
                  : 'text-[#6B6B5B]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Volunteer
            </button>
            <button
              onClick={() => onRoleChange('ngo_admin')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeRole === 'ngo_admin'
                  ? 'bg-[#D48166] text-white'
                  : 'text-[#6B6B5B]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              NGO Admin
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
