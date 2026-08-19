import React, { useState } from 'react';
import { 
  MapPin, 
  Navigation, 
  Sparkles, 
  ShieldAlert, 
  Clock, 
  Users, 
  Award, 
  CheckCircle2, 
  Flame, 
  SlidersHorizontal,
  ChevronRight,
  Send,
  AlertCircle,
  FileBadge
} from 'lucide-react';
import { TaskAlert, UserProfile, ImpactCertificate } from '../types';
import { InteractiveMap } from './InteractiveMap';

interface VolunteerDashboardProps {
  currentUser: UserProfile | null;
  tasks: TaskAlert[];
  volunteers: UserProfile[];
  certificates: ImpactCertificate[];
  onJoinTask: (taskId: string) => Promise<void>;
  onOpenCertificate: (cert: ImpactCertificate) => void;
  userCoords: { lat: number; lng: number };
}

export const VolunteerDashboard: React.FC<VolunteerDashboardProps> = ({
  currentUser,
  tasks,
  volunteers,
  certificates,
  onJoinTask,
  onOpenCertificate,
  userCoords
}) => {
  const [activeTab, setActiveTab] = useState<'map' | 'ai_feed' | 'certificates'>('map');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [radiusKm, setRadiusKm] = useState<number>(10);
  const [sosOnly, setSosOnly] = useState<boolean>(false);
  const [selectedTask, setSelectedTask] = useState<TaskAlert | null>(null);
  const [deployingTaskId, setDeployingTaskId] = useState<string | null>(null);

  // Helper distance calculation (Haversine formula)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c * 10) / 10;
  };

  // Filter Tasks
  const filteredTasks = tasks.filter(task => {
    if (sosOnly && task.urgency !== 'sos') return false;
    if (selectedCategory !== 'all' && task.category !== selectedCategory) return false;
    if (radiusKm > 0) {
      const dist = calculateDistance(userCoords.lat, userCoords.lng, task.lat, task.lng);
      if (dist > radiusKm) return false;
    }
    return true;
  });

  // Calculate AI Match Score for each task based on volunteer skills
  const getAiSkillMatch = (task: TaskAlert) => {
    if (!currentUser || !currentUser.skills) return { score: 70, matchedSkills: [] };
    const userSkills = currentUser.skills.map(s => s.toLowerCase());
    const matched = task.requiredSkills.filter(req => 
      userSkills.some(u => u.includes(req.toLowerCase()) || req.toLowerCase().includes(u))
    );
    const ratio = matched.length / Math.max(task.requiredSkills.length, 1);
    const baseScore = Math.round(50 + ratio * 45 + (task.urgency === 'sos' ? 5 : 0));
    return {
      score: Math.min(baseScore, 99),
      matchedSkills: matched
    };
  };

  // Handle Deploy Action
  const handleDeploy = async (taskId: string) => {
    setDeployingTaskId(taskId);
    try {
      await onJoinTask(taskId);
    } finally {
      setDeployingTaskId(null);
    }
  };

  const myCertificates = certificates.filter(c => c.volunteerId === currentUser?.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Volunteer Hero & Stats Banner */}
      <div className="bg-[#F9F8F3] border border-[#E6E2D3] rounded-3xl p-6 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#5A5A40]/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/20 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#5A5A40] animate-pulse"></span>
                Active Responder Status
              </span>
              <span className="text-xs text-[#8C8A7B] font-medium">📍 {currentUser?.location || 'Bengaluru Base'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-[#2C2C2C] tracking-tight">
              Welcome back, <span className="text-[#5A5A40]">{currentUser?.name || 'Volunteer Hero'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#6B6B5B] mt-1 max-w-2xl font-medium">
              Real-time emergency dispatch and AI skill-matched community response network. Stand by for local alerts.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white border border-[#E6E2D3] rounded-2xl p-3 text-center shadow-xs">
              <div className="flex items-center justify-center gap-1 text-[#D48166] text-xs font-bold mb-1">
                <Flame className="w-3.5 h-3.5 fill-[#D48166]" />
                <span>Impact Points</span>
              </div>
              <div className="text-xl font-bold text-[#5A5A40] font-display">
                {currentUser?.impactPoints || 120}
              </div>
            </div>

            <div className="bg-white border border-[#E6E2D3] rounded-2xl p-3 text-center shadow-xs">
              <div className="flex items-center justify-center gap-1 text-[#5A5A40] text-xs font-bold mb-1">
                <Award className="w-3.5 h-3.5" />
                <span>Missions</span>
              </div>
              <div className="text-xl font-bold text-[#2C2C2C] font-display">
                {currentUser?.tasksCompleted || 4}
              </div>
            </div>

            <div className="bg-white border border-[#E6E2D3] rounded-2xl p-3 text-center shadow-xs">
              <div className="flex items-center justify-center gap-1 text-[#5A5A40] text-xs font-bold mb-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Rating</span>
              </div>
              <div className="text-xl font-bold text-[#2C2C2C] font-display">
                ⭐ {currentUser?.rating || 4.9}
              </div>
            </div>

            <div className="bg-white border border-[#E6E2D3] rounded-2xl p-3 text-center shadow-xs">
              <div className="flex items-center justify-center gap-1 text-[#D48166] text-xs font-bold mb-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Nearby SOS</span>
              </div>
              <div className="text-xl font-bold text-[#D48166] font-display">
                {tasks.filter(t => t.urgency === 'sos').length}
              </div>
            </div>
          </div>
        </div>

        {/* Badges Strip */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-[#E6E2D3]">
          <span className="text-xs font-bold text-[#6B6B5B]">Earned Badges:</span>
          {(currentUser?.badges || ['Rapid Responder', 'Life Saver']).map((b, i) => (
            <span key={i} className="text-xs bg-white text-[#5A5A40] font-semibold px-2.5 py-1 rounded-lg border border-[#E6E2D3] flex items-center gap-1 shadow-2xs">
              🎖️ {b}
            </span>
          ))}
        </div>
      </div>

      {/* View Switcher & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#F9F8F3] p-3 rounded-2xl border border-[#E6E2D3]">
        
        {/* Main Tabs */}
        <div className="flex items-center gap-1.5 bg-[#F5F5F0] p-1 rounded-xl border border-[#E6E2D3] w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('map')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'map'
                ? 'bg-[#5A5A40] text-white shadow-sm'
                : 'text-[#6B6B5B] hover:text-[#2C2C2C]'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Interactive Map & Radar</span>
          </button>

          <button
            onClick={() => setActiveTab('ai_feed')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'ai_feed'
                ? 'bg-[#5A5A40] text-white shadow-sm'
                : 'text-[#6B6B5B] hover:text-[#2C2C2C]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Skill-Match Feed</span>
          </button>

          <button
            onClick={() => setActiveTab('certificates')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'certificates'
                ? 'bg-[#5A5A40] text-white shadow-sm'
                : 'text-[#6B6B5B] hover:text-[#2C2C2C]'
            }`}
          >
            <FileBadge className="w-3.5 h-3.5" />
            <span>Honors & Certs ({myCertificates.length})</span>
          </button>
        </div>

        {/* Radius & SOS Filter */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Radius Selector */}
          <div className="flex items-center gap-1 text-xs text-[#2C2C2C] bg-white px-3 py-1.5 rounded-xl border border-[#E6E2D3] shadow-xs">
            <span className="text-[#8C8A7B] font-semibold">Radius:</span>
            {[5, 10, 25, 0].map(r => (
              <button
                key={r}
                onClick={() => setRadiusKm(r)}
                className={`px-2 py-0.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  radiusKm === r
                    ? 'bg-[#5A5A40] text-white'
                    : 'text-[#6B6B5B] hover:text-[#2C2C2C]'
                }`}
              >
                {r === 0 ? 'All' : `${r}km`}
              </button>
            ))}
          </div>

          {/* SOS Only Toggle */}
          <button
            onClick={() => setSosOnly(!sosOnly)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              sosOnly
                ? 'bg-[#D48166] text-white border-[#D48166] shadow-sm'
                : 'bg-white text-[#6B6B5B] border-[#E6E2D3] hover:text-[#D48166]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>SOS Only</span>
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {['all', 'Disaster Relief', 'Medical Aid', 'Food & Water', 'Shelter Support', 'Animal Rescue', 'Logistics'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-xs'
                : 'bg-white text-[#6B6B5B] border-[#E6E2D3] hover:border-[#8C8A7B]'
            }`}
          >
            {cat === 'all' ? 'All Categories' : cat}
          </button>
        ))}
      </div>

      {/* TAB 1: INTERACTIVE MAP VIEW */}
      {activeTab === 'map' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map on Left (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <InteractiveMap
              tasks={filteredTasks}
              volunteers={volunteers}
              userCenter={userCoords}
              radiusKm={radiusKm}
              selectedTaskId={selectedTask?.id}
              onSelectTask={(task) => setSelectedTask(task)}
              onJoinTask={handleDeploy}
            />
          </div>

          {/* Quick List & Selected Details on Right (1 col) */}
          <div className="space-y-4">
            <div className="bg-white border border-[#E6E2D3] rounded-2xl p-4 shadow-sm">
              <h3 className="font-bold text-sm text-[#2C2C2C] font-display flex items-center justify-between mb-3">
                <span>Nearby Needs ({filteredTasks.length})</span>
                <span className="text-[11px] text-[#8C8A7B] font-semibold">Sorted by distance</span>
              </h3>

              <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
                {filteredTasks.length === 0 ? (
                  <div className="text-center py-8 text-[#8C8A7B] text-xs font-medium">
                    No active tasks in selected radius and category.
                  </div>
                ) : (
                  filteredTasks.map((task) => {
                    const dist = calculateDistance(userCoords.lat, userCoords.lng, task.lat, task.lng);
                    const isJoined = task.assignedVolunteers?.includes(currentUser?.id || '');

                    return (
                      <div
                        key={task.id}
                        onClick={() => setSelectedTask(task)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                          selectedTask?.id === task.id
                            ? 'bg-[#F9F8F3] border-[#5A5A40] shadow-sm ring-1 ring-[#5A5A40]/30'
                            : 'bg-[#FDFCF8] border-[#E6E2D3] hover:border-[#8C8A7B]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                            task.urgency === 'sos'
                              ? 'bg-[#D48166]/15 text-[#D48166] border border-[#D48166]/30'
                              : 'bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/20'
                          }`}>
                            {task.urgency === 'sos' ? '🚨 SOS' : task.category}
                          </span>
                          <span className="text-[11px] text-[#5A5A40] font-bold">
                            {dist} km away
                          </span>
                        </div>

                        <h4 className="font-bold text-xs text-[#2C2C2C] line-clamp-1 mb-1">{task.title}</h4>
                        <p className="text-[11px] text-[#6B6B5B] line-clamp-2 mb-2">{task.description}</p>

                        <div className="flex items-center justify-between pt-2 border-t border-[#E6E2D3] text-[11px]">
                          <div className="flex items-center gap-1 text-[#8C8A7B] font-medium">
                            <Users className="w-3 h-3 text-[#5A5A40]" />
                            <span>{task.assignedVolunteers?.length || 0}/{task.volunteersNeeded}</span>
                          </div>

                          {isJoined ? (
                            <span className="text-[11px] text-[#5A5A40] font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Deployed
                            </span>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeploy(task.id);
                              }}
                              disabled={deployingTaskId === task.id}
                              className="px-3 py-1 text-xs font-bold rounded-lg bg-[#D48166] hover:bg-[#C26E53] text-white shadow-xs transition-all cursor-pointer"
                            >
                              {deployingTaskId === task.id ? 'Joining...' : '⚡ Deploy'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AI SKILL-MATCH FEED */}
      {activeTab === 'ai_feed' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold font-display text-[#2C2C2C] flex items-center gap-2">
                <span className="w-2 h-5 bg-[#D48166] rounded-full"></span>
                <span>AI Skill-Matched Emergency Needs</span>
              </h2>
              <p className="text-xs text-[#6B6B5B] font-medium">
                Tasks algorithmically scored against your registered competencies, credentials, and real-time location.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#5A5A40] bg-white px-3 py-1.5 rounded-xl border border-[#E6E2D3] shadow-xs">
              {filteredTasks.length} Match Opportunities
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTasks.map((task) => {
              const dist = calculateDistance(userCoords.lat, userCoords.lng, task.lat, task.lng);
              const match = getAiSkillMatch(task);
              const isJoined = task.assignedVolunteers?.includes(currentUser?.id || '');

              return (
                <div 
                  key={task.id}
                  className="bg-white border border-[#E6E2D3] hover:border-[#5A5A40] rounded-2xl p-5 shadow-xs transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Top Row: Match Score & Urgency */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-[#5A5A40]/10 text-[#5A5A40] font-extrabold text-xs flex items-center justify-center border border-[#5A5A40]/20">
                          {match.score}%
                        </div>
                        <div>
                          <p className="text-[10px] text-[#8C8A7B] uppercase font-bold tracking-wider">AI Match Score</p>
                          <p className="text-xs font-bold text-[#5A5A40]">High Suitability</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                          task.urgency === 'sos'
                            ? 'bg-[#D48166]/15 text-[#D48166] border border-[#D48166]/30'
                            : 'bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/20'
                        }`}>
                          {task.urgency === 'sos' ? '🚨 SOS Urgent' : task.category}
                        </span>
                      </div>
                    </div>

                    <h3 className="font-bold text-base text-[#2C2C2C] mb-1.5 leading-snug">{task.title}</h3>
                    <p className="text-xs text-[#6B6B5B] mb-3 leading-relaxed">{task.description}</p>

                    {/* NGO & Location Info */}
                    <div className="space-y-1.5 text-xs text-[#6B6B5B] mb-3 bg-[#F9F8F3] p-3 rounded-xl border border-[#E6E2D3]">
                      <div className="flex items-center justify-between">
                        <span>🏛️ Posted by: <b className="text-[#2C2C2C]">{task.ngoName}</b></span>
                        <span className="text-[#5A5A40] font-bold">📍 {dist} km away</span>
                      </div>
                      <div>
                        <span>📍 {task.address}</span>
                      </div>
                      {task.estimatedDuration && (
                        <div>
                          <span>⏱️ Duration: <b className="text-[#2C2C2C]">{task.estimatedDuration}</b></span>
                        </div>
                      )}
                    </div>

                    {/* Required Skills Chips with Match highlight */}
                    <div className="mb-4">
                      <p className="text-[11px] font-bold text-[#8C8A7B] mb-1.5">Required Skills:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {task.requiredSkills.map((skill) => {
                          const isMatched = match.matchedSkills.includes(skill);
                          return (
                            <span
                              key={skill}
                              className={`text-[11px] px-2.5 py-0.5 rounded-lg border font-semibold flex items-center gap-1 ${
                                isMatched
                                  ? 'bg-[#5A5A40]/10 text-[#5A5A40] border-[#5A5A40]/30'
                                  : 'bg-[#F5F5F0] text-[#6B6B5B] border-[#E6E2D3]'
                              }`}
                            >
                              {isMatched && <CheckCircle2 className="w-3 h-3 text-[#5A5A40]" />}
                              {skill}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Safety Notice if present */}
                    {task.safetyGuidelines && task.safetyGuidelines.length > 0 && (
                      <div className="text-[11px] text-[#B85D43] bg-[#D48166]/10 p-2.5 rounded-xl border border-[#D48166]/20 mb-4 font-medium">
                        ⚠️ <b>Safety Notice:</b> {task.safetyGuidelines[0]}
                      </div>
                    )}
                  </div>

                  {/* Deploy Action */}
                  <div className="pt-3 border-t border-[#E6E2D3] flex items-center justify-between">
                    <div className="text-xs text-[#6B6B5B] font-medium">
                      Volunteers: <b className="text-[#2C2C2C]">{task.assignedVolunteers?.length || 0}/{task.volunteersNeeded}</b>
                    </div>

                    {isJoined ? (
                      <span className="px-4 py-2 rounded-xl bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/30 text-xs font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Deployed On-Site
                      </span>
                    ) : (
                      <button
                        onClick={() => handleDeploy(task.id)}
                        disabled={deployingTaskId === task.id}
                        className="px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer bg-[#D48166] hover:bg-[#C26E53] text-white"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{deployingTaskId === task.id ? 'Deploying...' : 'Deploy / Offer Help'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: MY IMPACT BADGES & CERTIFICATES */}
      {activeTab === 'certificates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold font-display text-[#2C2C2C] flex items-center gap-2">
                <span className="w-2 h-5 bg-[#5A5A40] rounded-full"></span>
                <span>My Official Impact Honors & Certificates</span>
              </h2>
              <p className="text-xs text-[#6B6B5B] font-medium">
                AI-authenticated citations of service generated by partner NGOs for completed humanitarian and civic deployments.
              </p>
            </div>
          </div>

          {myCertificates.length === 0 ? (
            <div className="bg-white border border-[#E6E2D3] rounded-2xl p-12 text-center shadow-xs">
              <Award className="w-12 h-12 text-[#8C8A7B] mx-auto mb-3" />
              <h3 className="font-bold text-[#2C2C2C] text-base">No Certificates Issued Yet</h3>
              <p className="text-xs text-[#6B6B5B] mt-1 max-w-md mx-auto font-medium">
                Join and complete emergency relief tasks on the map. Once verified by the organizing NGO, your official AI-crafted certificate and badge will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myCertificates.map((cert) => (
                <div
                  key={cert.id}
                  className="bg-[#FDFCF8] border border-[#E6E2D3] rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-[#D48166] flex items-center gap-1">
                        🏆 Badge: {cert.badgeEarned}
                      </span>
                      <span className="text-[11px] text-[#8C8A7B] font-medium">
                        {new Date(cert.issuedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-[#2C2C2C] mb-1">{cert.taskTitle}</h3>
                    <p className="text-xs text-[#6B6B5B] font-medium mb-3">Issued by: <b className="text-[#5A5A40]">{cert.ngoName}</b> • {cert.hoursContributed} Hours Served</p>
                    <p className="text-xs text-[#6B6B5B] italic mb-4 line-clamp-3">"{cert.aiSummary}"</p>
                  </div>

                  <button
                    onClick={() => onOpenCertificate(cert)}
                    className="w-full py-2 bg-[#5A5A40] hover:bg-[#464632] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    <span>View & Download Certificate</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
