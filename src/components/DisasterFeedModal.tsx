import React, { useState, useEffect } from 'react';
import { 
  X, 
  Radio, 
  Globe2, 
  AlertTriangle, 
  MapPin, 
  ExternalLink, 
  Loader2, 
  RefreshCw, 
  Hospital, 
  ShieldAlert,
  Search,
  Sparkles
} from 'lucide-react';

interface DisasterFeedModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultLocation: string;
  onCreateResponseTask: (preset: { title: string; category: string; description: string; address: string }) => void;
}

export const DisasterFeedModal: React.FC<DisasterFeedModalProps> = ({
  isOpen,
  onClose,
  defaultLocation,
  onCreateResponseTask
}) => {
  const [cityInput, setCityInput] = useState(defaultLocation || 'Bengaluru');
  const [isLoadingNews, setIsLoadingNews] = useState(false);
  const [newsReport, setNewsReport] = useState<string>('');
  const [newsSources, setNewsSources] = useState<{ title: string; uri: string }[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string>('');

  // Maps Grounding Facilities state
  const [isLoadingFacilities, setIsLoadingFacilities] = useState(false);
  const [facilitiesInfo, setFacilitiesInfo] = useState<string>('');
  const [facilityPlaces, setFacilityPlaces] = useState<{ title: string; uri: string }[]>([]);

  const fetchDisasterNews = async (city: string) => {
    setIsLoadingNews(true);
    try {
      const res = await fetch('/api/gemini/disaster-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cityOrRegion: city })
      });
      const data = await res.json();
      setNewsReport(data.report || 'No severe disaster alerts active in this area.');
      setNewsSources(data.sources || []);
      setFetchedAt(data.fetchedAt || new Date().toISOString());
    } catch (err) {
      console.error('Failed to fetch disaster news:', err);
    } finally {
      setIsLoadingNews(false);
    }
  };

  const fetchEmergencyFacilities = async (city: string) => {
    setIsLoadingFacilities(true);
    try {
      const res = await fetch('/api/gemini/maps-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: city })
      });
      const data = await res.json();
      setFacilitiesInfo(data.information || '');
      setFacilityPlaces(data.places || []);
    } catch (err) {
      console.error('Failed to fetch facilities:', err);
    } finally {
      setIsLoadingFacilities(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchDisasterNews(cityInput);
      fetchEmergencyFacilities(cityInput);
    }
  }, [isOpen]);

  const handleRefresh = () => {
    fetchDisasterNews(cityInput);
    fetchEmergencyFacilities(cityInput);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white border border-[#E6E2D3] w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden my-8 animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 bg-[#F9F8F3] border-b border-[#E6E2D3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#5A5A40]/10 text-[#5A5A40] flex items-center justify-center border border-[#5A5A40]/20">
              <Radio className="w-5 h-5 text-[#D48166]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#2C2C2C] font-display flex items-center gap-2">
                <span>Google Search & Maps Live Disaster Radar</span>
                <span className="text-[10px] bg-[#5A5A40]/10 text-[#5A5A40] px-2 py-0.5 rounded-full border border-[#5A5A40]/20 font-bold">
                  Search Grounded
                </span>
              </h3>
              <p className="text-xs text-[#6B6B5B] font-medium">Real-time emergency bulletins & relief facilities</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8C8A7B] hover:text-[#2C2C2C] hover:bg-[#F5F5F0] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Location Search Bar */}
        <div className="p-4 bg-[#FDFCF8] border-b border-[#E6E2D3] flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#5A5A40] ml-1" />
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Enter city or district (e.g. Bengaluru, Chennai, Mumbai)..."
            className="flex-1 bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3.5 py-2 text-xs text-[#2C2C2C] outline-none font-medium"
          />
          <button
            onClick={handleRefresh}
            disabled={isLoadingNews}
            className="px-4 py-2 bg-[#5A5A40] hover:bg-[#464632] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-xs"
          >
            {isLoadingNews ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            <span>Fetch Radar</span>
          </button>
        </div>

        {/* Content Tabs / Sections */}
        <div className="p-6 space-y-6 max-h-[65vh] overflow-y-auto">
          
          {/* Section 1: Live Disaster News */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs uppercase font-extrabold tracking-wider text-[#D48166] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Live Active Emergency Bulletins</span>
              </h4>
              {fetchedAt && (
                <span className="text-[10px] text-[#8C8A7B] font-medium">
                  Last updated: {new Date(fetchedAt).toLocaleTimeString()}
                </span>
              )}
            </div>

            {isLoadingNews ? (
              <div className="py-8 text-center space-y-2">
                <Loader2 className="w-8 h-8 animate-spin text-[#5A5A40] mx-auto" />
                <p className="text-xs text-[#6B6B5B] font-medium">Grounding latest disaster news via Google Search...</p>
              </div>
            ) : (
              <div className="bg-[#FDFCF8] border border-[#E6E2D3] p-4 rounded-2xl space-y-3 shadow-2xs">
                <p className="text-xs text-[#2C2C2C] leading-relaxed whitespace-pre-line font-medium">
                  {newsReport}
                </p>

                {/* Grounding Sources */}
                {newsSources.length > 0 && (
                  <div className="pt-2 border-t border-[#E6E2D3]">
                    <p className="text-[11px] font-bold text-[#8C8A7B] mb-1.5">Search Grounding Citations:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {newsSources.map((s, idx) => (
                        <a
                          key={idx}
                          href={s.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] bg-[#F5F5F0] hover:bg-[#EBE9E1] text-[#5A5A40] font-semibold px-2 py-1 rounded-lg border border-[#E6E2D3] flex items-center gap-1 transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span className="truncate max-w-[200px]">{s.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section 2: Google Maps Grounded Relief Centers */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-extrabold tracking-wider text-[#5A5A40] flex items-center gap-1.5">
              <Hospital className="w-4 h-4 text-[#5A5A40]" />
              <span>Grounded Emergency Hubs & Community Shelters</span>
            </h4>

            {isLoadingFacilities ? (
              <div className="py-6 text-center space-y-2">
                <Loader2 className="w-6 h-6 animate-spin text-[#5A5A40] mx-auto" />
                <p className="text-xs text-[#6B6B5B] font-medium">Locating response centers via Google Maps...</p>
              </div>
            ) : (
              <div className="bg-[#FDFCF8] border border-[#E6E2D3] p-4 rounded-2xl space-y-3 shadow-2xs">
                <p className="text-xs text-[#2C2C2C] leading-relaxed whitespace-pre-line font-medium">
                  {facilitiesInfo || "Emergency shelters, district disaster management offices, and verified blood banks are operational."}
                </p>

                {facilityPlaces.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E6E2D3]">
                    {facilityPlaces.map((p, idx) => (
                      <a
                        key={idx}
                        href={p.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] bg-white hover:bg-[#F5F5F0] text-[#5A5A40] font-bold px-2.5 py-1 rounded-lg border border-[#E6E2D3] flex items-center gap-1 shadow-2xs"
                      >
                        <MapPin className="w-3 h-3 text-[#D48166]" />
                        <span>{p.title}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Footer Quick Action */}
        <div className="px-6 py-4 bg-[#F9F8F3] border-t border-[#E6E2D3] flex items-center justify-between">
          <p className="text-xs text-[#6B6B5B] font-medium">See an active crisis needing volunteer mobilization?</p>
          <button
            onClick={() => {
              onCreateResponseTask({
                title: `🚨 Emergency Response for ${cityInput}`,
                category: 'Disaster Relief',
                description: `Emergency response deployment based on live disaster bulletin for ${cityInput}. Coordinate food distribution, first aid and evacuation support.`,
                address: cityInput
              });
              onClose();
            }}
            className="px-4 py-2 bg-[#D48166] hover:bg-[#C26E53] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Launch Response Mission</span>
          </button>
        </div>

      </div>
    </div>
  );
};
