import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  MapPin, 
  ShieldAlert, 
  Clock, 
  Users, 
  CheckCircle2, 
  AlertTriangle,
  Send,
  Loader2,
  Plus
} from 'lucide-react';
import { TaskAlert, UserProfile } from '../types';

interface TaskPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostTask: (task: Omit<TaskAlert, 'id' | 'createdAt' | 'assignedVolunteers' | 'status'>) => Promise<void>;
  currentUser: UserProfile | null;
  defaultCoords: { lat: number; lng: number };
}

export const TaskPostModal: React.FC<TaskPostModalProps> = ({
  isOpen,
  onClose,
  onPostTask,
  currentUser,
  defaultCoords
}) => {
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Disaster Relief');
  const [urgency, setUrgency] = useState<'normal' | 'sos'>('normal');
  const [description, setDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>(['First Aid', 'Logistics']);
  const [skillInput, setSkillInput] = useState('');
  const [volunteersNeeded, setVolunteersNeeded] = useState<number>(5);
  const [address, setAddress] = useState('Bengaluru, Karnataka');
  const [lat, setLat] = useState<number>(defaultCoords.lat);
  const [lng, setLng] = useState<number>(defaultCoords.lng);
  const [contactPhone, setContactPhone] = useState(currentUser?.phone || '+91 80 4123 9999');
  const [estimatedDuration, setEstimatedDuration] = useState('4 Hours');
  const [safetyGuidelines, setSafetyGuidelines] = useState<string[]>([
    'Wear protective footwear and gloves',
    'Follow designated emergency marshals'
  ]);
  const [guidelineInput, setGuidelineInput] = useState('');

  if (!isOpen) return null;

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setIsGeneratingAi(true);
    try {
      const res = await fetch('/api/gemini/generate-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPrompt: aiPrompt,
          ngoName: currentUser?.name || 'Community Impact NGO',
          defaultLocation: address
        })
      });

      if (!res.ok) throw new Error('AI Generation failed');
      const data = await res.json();

      if (data.title) setTitle(data.title);
      if (data.category) setCategory(data.category);
      if (data.description) setDescription(data.description);
      if (data.urgency) setUrgency(data.urgency);
      if (data.volunteersNeeded) setVolunteersNeeded(data.volunteersNeeded);
      if (data.requiredSkills) setRequiredSkills(data.requiredSkills);
      if (data.estimatedDuration) setEstimatedDuration(data.estimatedDuration);
      if (data.safetyGuidelines) setSafetyGuidelines(data.safetyGuidelines);
    } catch (err) {
      console.error('Error generating task with AI:', err);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleAddSkill = () => {
    if (skillInput.trim() && !requiredSkills.includes(skillInput.trim())) {
      setRequiredSkills([...requiredSkills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setRequiredSkills(requiredSkills.filter(s => s !== skill));
  };

  const handleAddGuideline = () => {
    if (guidelineInput.trim()) {
      setSafetyGuidelines([...safetyGuidelines, guidelineInput.trim()]);
      setGuidelineInput('');
    }
  };

  const handleRemoveGuideline = (index: number) => {
    setSafetyGuidelines(safetyGuidelines.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;
    setIsSubmitting(true);
    try {
      await onPostTask({
        title,
        category,
        description,
        urgency,
        requiredSkills,
        volunteersNeeded: Number(volunteersNeeded) || 1,
        address,
        lat,
        lng,
        ngoId: currentUser?.id || 'ngo_admin_anon',
        ngoName: currentUser?.name || 'Community Relief Partner',
        contactPhone,
        estimatedDuration,
        safetyGuidelines
      });
      onClose();
    } catch (err) {
      console.error('Failed to submit task:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white border border-[#E6E2D3] w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E2D3] bg-[#F9F8F3]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#5A5A40]/10 text-[#5A5A40] flex items-center justify-center border border-[#5A5A40]/20">
              <Sparkles className="w-4 h-4 text-[#5A5A40]" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-[#2C2C2C] font-display">Post Volunteer Need & SOS Alert</h3>
              <p className="text-xs text-[#6B6B5B] font-medium">Broadcast to nearby verified volunteers instantly</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-[#8C8A7B] hover:text-[#2C2C2C] hover:bg-[#F5F5F0] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Quick Fill Section */}
        <div className="p-6 bg-[#FDFCF8] border-b border-[#E6E2D3]">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-[#5A5A40] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D48166]" />
              <span>AI Auto-Formulation Prompt</span>
            </label>
            <span className="text-[11px] text-[#8C8A7B] font-medium">Type raw notes & let Gemini structure it</span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. Need 8 volunteers for food packet packing and rescue boats at Hebbal overflow"
              className="flex-1 bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3.5 py-2.5 text-xs text-[#2C2C2C] placeholder-[#8C8A7B] outline-none transition-all"
            />
            <button
              type="button"
              onClick={handleAiGenerate}
              disabled={isGeneratingAi || !aiPrompt.trim()}
              className="px-4 py-2.5 bg-[#5A5A40] hover:bg-[#464632] disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs transition-all cursor-pointer shrink-0"
            >
              {isGeneratingAi ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Structuring...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Generate</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          
          {/* Urgency Selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setUrgency('normal')}
              className={`p-3.5 rounded-2xl border flex items-center gap-2.5 transition-all text-left cursor-pointer ${
                urgency === 'normal'
                  ? 'bg-[#5A5A40]/10 border-[#5A5A40] text-[#5A5A40] shadow-xs'
                  : 'bg-white border-[#E6E2D3] text-[#6B6B5B] hover:border-[#8C8A7B]'
              }`}
            >
              <div className="w-8 h-8 rounded-xl bg-white border border-[#E6E2D3] flex items-center justify-center font-bold text-xs shadow-2xs">
                🤝
              </div>
              <div>
                <p className="text-xs font-bold text-[#2C2C2C]">Normal Community Need</p>
                <p className="text-[10px] text-[#8C8A7B] font-medium">Scheduled volunteering drive</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setUrgency('sos')}
              className={`p-3.5 rounded-2xl border flex items-center gap-2.5 transition-all text-left cursor-pointer ${
                urgency === 'sos'
                  ? 'bg-[#D48166]/10 border-[#D48166] text-[#D48166] shadow-xs ring-1 ring-[#D48166]/30'
                  : 'bg-white border-[#E6E2D3] text-[#6B6B5B] hover:border-[#8C8A7B]'
              }`}
            >
              <div className="w-8 h-8 rounded-xl bg-white border border-[#E6E2D3] flex items-center justify-center font-bold text-xs shadow-2xs">
                🚨
              </div>
              <div>
                <p className="text-xs font-bold text-[#D48166]">Urgent SOS Emergency</p>
                <p className="text-[10px] text-[#8C8A7B] font-medium">Immediate priority alert</p>
              </div>
            </button>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-[#2C2C2C] mb-1">
              Task / Alert Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. 🚨 Emergency Flood Relief Ration Distribution"
              className="w-full bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3.5 py-2.5 text-xs text-[#2C2C2C] placeholder-[#8C8A7B] outline-none transition-all"
            />
          </div>

          {/* Category & Volunteers Needed */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#2C2C2C] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3 py-2.5 text-xs text-[#2C2C2C] outline-none transition-all"
              >
                <option value="Disaster Relief">Disaster Relief</option>
                <option value="Medical Aid">Medical Aid</option>
                <option value="Food & Water">Food & Water</option>
                <option value="Shelter Support">Shelter Support</option>
                <option value="Animal Rescue">Animal Rescue</option>
                <option value="Logistics">Logistics & Transport</option>
                <option value="Elder Care">Elder & Disability Care</option>
                <option value="Community Cleanup">Community Cleanup</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2C2C2C] mb-1">
                Volunteers Needed
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={volunteersNeeded}
                onChange={(e) => setVolunteersNeeded(Number(e.target.value))}
                className="w-full bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3.5 py-2.5 text-xs text-[#2C2C2C] outline-none transition-all"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-[#2C2C2C] mb-1">
              Detailed Operational Briefing *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder="Explain the situation, tasks to execute, assembly point, and what items to bring..."
              className="w-full bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl p-3 text-xs text-[#2C2C2C] placeholder-[#8C8A7B] outline-none transition-all font-medium"
            />
          </div>

          {/* Location & Coordinates */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#2C2C2C] mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#5A5A40]" />
                <span>Location Address / Landmark</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Indiranagar Relief Camp, 100ft Road"
                className="w-full bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3 py-2 text-xs text-[#2C2C2C] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2C2C2C] mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#D48166]" />
                <span>Est. Duration</span>
              </label>
              <input
                type="text"
                value={estimatedDuration}
                onChange={(e) => setEstimatedDuration(e.target.value)}
                placeholder="e.g. 4 Hours"
                className="w-full bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3 py-2 text-xs text-[#2C2C2C] outline-none"
              />
            </div>
          </div>

          {/* Required Skills Tagging */}
          <div>
            <label className="block text-xs font-bold text-[#2C2C2C] mb-1">
              Required Skills / Tags
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {requiredSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 bg-[#F5F5F0] text-[#5A5A40] text-xs font-semibold px-2.5 py-1 rounded-lg border border-[#E6E2D3]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="hover:text-[#D48166] ml-1 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add skill tag (e.g. First Aid, 4x4 Driving, CPR)..."
                className="flex-1 bg-white border border-[#E6E2D3] rounded-xl px-3 py-1.5 text-xs text-[#2C2C2C] outline-none"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-3.5 py-1.5 bg-[#F5F5F0] hover:bg-[#EBE9E1] text-[#2C2C2C] text-xs font-bold rounded-xl border border-[#E6E2D3] cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Safety Protocols */}
          <div>
            <label className="block text-xs font-bold text-[#2C2C2C] mb-1 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-[#D48166]" />
              <span>Safety Protocols & Guidelines</span>
            </label>
            <ul className="space-y-1 mb-2">
              {safetyGuidelines.map((guide, idx) => (
                <li key={idx} className="flex items-center justify-between text-xs text-[#6B6B5B] bg-[#F9F8F3] px-3 py-1.5 rounded-lg border border-[#E6E2D3] font-medium">
                  <span>• {guide}</span>
                  <button type="button" onClick={() => handleRemoveGuideline(idx)} className="text-[#8C8A7B] hover:text-[#D48166] text-xs cursor-pointer">
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <input
                type="text"
                value={guidelineInput}
                onChange={(e) => setGuidelineInput(e.target.value)}
                placeholder="Add safety instruction..."
                className="flex-1 bg-white border border-[#E6E2D3] rounded-xl px-3 py-1.5 text-xs text-[#2C2C2C] outline-none"
              />
              <button
                type="button"
                onClick={handleAddGuideline}
                className="px-3.5 py-1.5 bg-[#F5F5F0] hover:bg-[#EBE9E1] text-[#2C2C2C] text-xs font-bold rounded-xl border border-[#E6E2D3] cursor-pointer"
              >
                Add Rule
              </button>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E6E2D3]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-[#8C8A7B] hover:text-[#2C2C2C] rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title || !description}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer ${
                urgency === 'sos'
                  ? 'bg-[#D48166] hover:bg-[#C26E53] text-white'
                  : 'bg-[#5A5A40] hover:bg-[#464632] text-white'
              } disabled:opacity-50`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{urgency === 'sos' ? 'Broadcast SOS Emergency' : 'Post Volunteer Need'}</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
