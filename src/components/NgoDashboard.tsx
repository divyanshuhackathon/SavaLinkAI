import React, { useState } from 'react';
import { 
  Building2, 
  ShieldCheck, 
  Sparkles, 
  Plus, 
  Users, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Award, 
  Search, 
  ExternalLink,
  Loader2,
  AlertCircle,
  FileCheck,
  Send,
  Globe2
} from 'lucide-react';
import { TaskAlert, UserProfile, NgoProfile, VolunteerMatch } from '../types';

interface NgoDashboardProps {
  currentUser: UserProfile | null;
  tasks: TaskAlert[];
  volunteers: UserProfile[];
  onOpenPostModal: () => void;
  onCompleteTaskAndIssueCert: (task: TaskAlert) => Promise<void>;
  userCoords: { lat: number; lng: number };
}

export const NgoDashboard: React.FC<NgoDashboardProps> = ({
  currentUser,
  tasks,
  volunteers,
  onOpenPostModal,
  onCompleteTaskAndIssueCert,
  userCoords
}) => {
  // NGO Verification state
  const [isVerifyingNgo, setIsVerifyingNgo] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    status: string;
    rawAnalysis: string;
    sources: { title: string; uri: string }[];
  } | null>(null);

  // AI Matchmaker Drawer state
  const [activeMatchingTask, setActiveMatchingTask] = useState<TaskAlert | null>(null);
  const [isLoadingMatches, setIsLoadingMatches] = useState(false);
  const [matches, setMatches] = useState<any[]>([]);
  const [matchAiOverview, setMatchAiOverview] = useState<string>('');

  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);

  // NGO verification via Google Search Grounding
  const handleVerifyWithSearch = async () => {
    setIsVerifyingNgo(true);
    try {
      const res = await fetch('/api/gemini/verify-ngo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ngoName: currentUser?.name || 'Goonj Humanitarian Response',
          darpanId: 'KA/2019/0224190',
          location: currentUser?.location || 'Bengaluru, India'
        })
      });

      if (!res.ok) throw new Error('Verification request failed');
      const data = await res.json();
      setVerificationResult({
        status: data.verificationStatus,
        rawAnalysis: data.rawAnalysis,
        sources: data.sources || []
      });
    } catch (err) {
      console.error('NGO Verification error:', err);
    } finally {
      setIsVerifyingNgo(false);
    }
  };

  // Run AI Matchmaking on a task
  const handleRunMatchmaking = async (task: TaskAlert) => {
    setActiveMatchingTask(task);
    setIsLoadingMatches(true);
    setMatches([]);
    setMatchAiOverview('');

    try {
      const res = await fetch('/api/gemini/matchmake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task,
          volunteers
        })
      });

      if (!res.ok) throw new Error('Matchmaking failed');
      const data = await res.json();
      setMatches(data.matches || []);
      setMatchAiOverview(data.aiOverview || '');
    } catch (err) {
      console.error('Matchmaking error:', err);
    } finally {
      setIsLoadingMatches(false);
    }
  };

  const handleCompleteTask = async (task: TaskAlert) => {
    setCompletingTaskId(task.id);
    try {
      await onCompleteTaskAndIssueCert(task);
    } finally {
      setCompletingTaskId(null);
    }
  };

  const myNgoTasks = tasks;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* NGO Command Center Header */}
      <div className="bg-[#F9F8F3] border border-[#E6E2D3] rounded-3xl p-6 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#5A5A40]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/20 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                Verified NGO Organization Hub
              </span>
              <span className="text-xs text-[#8C8A7B] font-medium">NGO Darpan ID: <b>KA/2019/0224190</b></span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-[#2C2C2C] tracking-tight">
              {currentUser?.name || 'Goonj Humanitarian Response'}
            </h1>
            <p className="text-xs sm:text-sm text-[#6B6B5B] mt-1 max-w-2xl font-medium">
              Post real-time crisis needs, dispatch SOS emergency tasks, and leverage Gemini AI to match with nearby skilled volunteers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleVerifyWithSearch}
              disabled={isVerifyingNgo}
              className="px-4 py-2.5 bg-white hover:bg-[#F5F5F0] text-[#2C2C2C] text-xs font-bold rounded-xl border border-[#E6E2D3] flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              {isVerifyingNgo ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#5A5A40]" />
                  <span>Searching Google Records...</span>
                </>
              ) : (
                <>
                  <Globe2 className="w-4 h-4 text-[#5A5A40]" />
                  <span>Verify with Google Search Data</span>
                </>
              )}
            </button>

            <button
              onClick={onOpenPostModal}
              className="px-5 py-2.5 bg-[#D48166] hover:bg-[#C26E53] text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Post Need / SOS (AI Assist)</span>
            </button>
          </div>
        </div>

        {/* Verification Result Card if triggered */}
        {verificationResult && (
          <div className="mt-4 pt-4 border-t border-[#E6E2D3] bg-white p-4 rounded-2xl border border-[#E6E2D3] shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#5A5A40]" />
                <span className="text-xs font-bold text-[#2C2C2C] uppercase tracking-wider">
                  Google Search Grounded NGO Trust Audit
                </span>
              </div>
              <span className="text-[11px] bg-[#5A5A40]/10 text-[#5A5A40] px-2.5 py-0.5 rounded-full font-bold border border-[#5A5A40]/20">
                Verified Trust Record
              </span>
            </div>

            <p className="text-xs text-[#6B6B5B] leading-relaxed whitespace-pre-line mb-3 font-medium">
              {verificationResult.rawAnalysis}
            </p>

            {verificationResult.sources.length > 0 && (
              <div>
                <span className="text-[11px] font-bold text-[#8C8A7B]">Grounding Citations & Official Sources:</span>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {verificationResult.sources.map((s, idx) => (
                    <a
                      key={idx}
                      href={s.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] bg-[#F5F5F0] hover:bg-[#EBE9E1] text-[#5A5A40] font-semibold px-2.5 py-1 rounded-lg border border-[#E6E2D3] flex items-center gap-1 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>{s.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Posted Needs & Tasks List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold font-display text-[#2C2C2C]">Active Needs & Field Missions</h2>
            <p className="text-xs text-[#6B6B5B] font-medium">Monitor deployments, find matching volunteers, or close missions with verified certificates.</p>
          </div>
          <span className="text-xs text-[#5A5A40] font-semibold bg-white px-3 py-1.5 rounded-xl border border-[#E6E2D3] shadow-xs">
            {myNgoTasks.length} Active Posts
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {myNgoTasks.map((task) => (
            <div 
              key={task.id}
              className="bg-white border border-[#E6E2D3] hover:border-[#5A5A40] rounded-2xl p-5 shadow-xs transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                      task.urgency === 'sos'
                        ? 'bg-[#D48166]/15 text-[#D48166] border border-[#D48166]/30'
                        : 'bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/20'
                    }`}>
                      {task.urgency === 'sos' ? '🚨 SOS Urgent' : task.category}
                    </span>

                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[#F5F5F0] text-[#2C2C2C] border border-[#E6E2D3]">
                      Status: {task.status.toUpperCase()}
                    </span>

                    <span className="text-xs text-[#8C8A7B] font-medium">
                      📍 {task.address}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-[#2C2C2C]">{task.title}</h3>
                  <p className="text-xs text-[#6B6B5B] leading-relaxed font-medium">{task.description}</p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {task.requiredSkills.map((s) => (
                      <span key={s} className="text-[11px] bg-[#F5F5F0] text-[#5A5A40] font-semibold px-2.5 py-0.5 rounded-lg border border-[#E6E2D3]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right Actions for NGO */}
                <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
                  <button
                    onClick={() => handleRunMatchmaking(task)}
                    className="px-4 py-2 bg-[#5A5A40] hover:bg-[#464632] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#D48166]" />
                    <span>Find Volunteers (AI Match)</span>
                  </button>

                  <button
                    onClick={() => handleCompleteTask(task)}
                    disabled={completingTaskId === task.id}
                    className="px-4 py-2 bg-white hover:bg-[#F5F5F0] text-[#D48166] text-xs font-bold rounded-xl border border-[#D48166]/40 flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  >
                    {completingTaskId === task.id ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Generating Award...</span>
                      </>
                    ) : (
                      <>
                        <Award className="w-3.5 h-3.5" />
                        <span>Complete & Award Cert</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Volunteers Roster on this task */}
              <div className="mt-4 pt-3 border-t border-[#E6E2D3] flex items-center justify-between text-xs text-[#6B6B5B]">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#5A5A40]" />
                  <span>Assigned Volunteers: <b className="text-[#2C2C2C]">{task.assignedVolunteers?.length || 0}</b> of {task.volunteersNeeded} needed</span>
                </div>
                <span className="text-[11px] text-[#8C8A7B] font-medium">
                  Posted: {new Date(task.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI MATCHMAKING MODAL / DRAWER */}
      {activeMatchingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white border border-[#E6E2D3] w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden my-8">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#E6E2D3] bg-[#F9F8F3] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#5A5A40]/10 text-[#5A5A40] flex items-center justify-center border border-[#5A5A40]/20">
                  <Sparkles className="w-4 h-4 text-[#5A5A40]" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#2C2C2C] font-display">AI Smart Matchmaker</h3>
                  <p className="text-xs text-[#6B6B5B] font-medium">Target: {activeMatchingTask.title}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveMatchingTask(null)}
                className="p-1.5 text-[#8C8A7B] hover:text-[#2C2C2C] rounded-lg transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {isLoadingMatches ? (
                <div className="py-16 text-center space-y-3">
                  <Loader2 className="w-10 h-10 text-[#5A5A40] animate-spin mx-auto" />
                  <p className="text-sm font-bold text-[#2C2C2C]">Analyzing volunteer skills, distance & availability...</p>
                  <p className="text-xs text-[#6B6B5B] font-medium">Gemini intelligence is calculating optimal response ranking</p>
                </div>
              ) : (
                <>
                  {matchAiOverview && (
                    <div className="bg-[#FDFCF8] border border-[#E6E2D3] p-4 rounded-2xl text-xs text-[#2C2C2C] leading-relaxed font-medium">
                      💡 <b className="text-[#5A5A40]">AI Strategic Dispatch Summary:</b> {matchAiOverview}
                    </div>
                  )}

                  <div className="space-y-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-[#8C8A7B]">
                      Ranked Volunteer Candidates ({matches.length})
                    </h4>

                    {matches.map((m, idx) => {
                      const vol = volunteers.find(v => v.id === m.volunteerId);
                      if (!vol) return null;

                      return (
                        <div
                          key={idx}
                          className="bg-[#FDFCF8] border border-[#E6E2D3] hover:border-[#5A5A40] p-4 rounded-2xl space-y-3 shadow-2xs"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-[#5A5A40] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                                {vol.name.charAt(0)}
                              </div>
                              <div>
                                <h5 className="font-bold text-sm text-[#2C2C2C] flex items-center gap-2">
                                  <span>{vol.name}</span>
                                  <span className="text-xs font-semibold text-[#D48166]">⭐ {vol.rating}</span>
                                </h5>
                                <p className="text-xs text-[#6B6B5B] font-medium">{vol.location} • {vol.tasksCompleted} Missions Completed</p>
                              </div>
                            </div>

                            <div className="text-right">
                              <span className="text-lg font-extrabold text-[#5A5A40] font-display">
                                {m.matchScore}%
                              </span>
                              <p className="text-[10px] text-[#8C8A7B] uppercase font-bold">Match Score</p>
                            </div>
                          </div>

                          {/* Rationale & Action */}
                          <p className="text-xs text-[#6B6B5B] bg-[#F5F5F0] p-3 rounded-xl border border-[#E6E2D3] leading-relaxed font-medium">
                            🤖 <b className="text-[#2C2C2C]">AI Analysis:</b> {m.rationale}
                          </p>

                          <div className="flex items-center justify-between pt-1">
                            <span className="text-xs font-bold text-[#D48166]">
                              ⚡ Recommendation: {m.recommendedAction}
                            </span>

                            <button
                              onClick={() => {
                                alert(`SOS Deployment Dispatch Notification sent to ${vol.name}!`);
                              }}
                              className="px-3.5 py-1.5 bg-[#D48166] hover:bg-[#C26E53] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-1"
                            >
                              <Send className="w-3 h-3" />
                              <span>Dispatch Alert</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
