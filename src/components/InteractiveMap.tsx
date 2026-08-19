import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { TaskAlert, UserProfile } from '../types';
import { MapPin, Navigation, ShieldAlert, Sparkles, Users } from 'lucide-react';

interface InteractiveMapProps {
  tasks: TaskAlert[];
  volunteers: UserProfile[];
  userCenter: { lat: number; lng: number };
  radiusKm: number;
  selectedTaskId?: string | null;
  onSelectTask: (task: TaskAlert) => void;
  onJoinTask: (taskId: string) => void;
  onMapClickCoordinates?: (coords: { lat: number; lng: number }) => void;
  isPinPickMode?: boolean;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  tasks,
  volunteers,
  userCenter,
  radiusKm,
  selectedTaskId,
  onSelectTask,
  onJoinTask,
  onMapClickCoordinates,
  isPinPickMode = false
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [userCenter.lat, userCenter.lng],
        zoom: 13,
        zoomControl: true
      });

      // CartoDB Dark Matter tile layer for dark aesthetic
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://carto.com/">CartoDB</a> OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;

      map.on('click', (e: L.LeafletMouseEvent) => {
        if (onMapClickCoordinates) {
          onMapClickCoordinates({ lat: e.latlng.lat, lng: e.latlng.lng });
        }
      });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Center and Radius Circle
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // Center map if needed
    if (radiusCircleRef.current) {
      map.removeLayer(radiusCircleRef.current);
    }

    if (radiusKm > 0) {
      radiusCircleRef.current = L.circle([userCenter.lat, userCenter.lng], {
        radius: radiusKm * 1000,
        color: '#5A5A40',
        fillColor: '#5A5A40',
        fillOpacity: 0.06,
        weight: 1.5,
        dashArray: '4, 8'
      }).addTo(map);
    }
  }, [userCenter, radiusKm]);

  // Update Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    layer.clearLayers();

    // 1. User Position Marker
    const userIcon = L.divIcon({
      className: 'custom-user-icon',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="absolute w-8 h-8 bg-[#5A5A40]/30 rounded-full animate-ping"></div>
          <div class="w-6 h-6 bg-[#5A5A40] border-2 border-white rounded-full flex items-center justify-center shadow-lg text-white text-[10px] font-bold">
            📍
          </div>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    L.marker([userCenter.lat, userCenter.lng], { icon: userIcon })
      .bindPopup(`
        <div class="p-2 text-[#2C2C2C]">
          <p class="font-bold text-xs text-[#5A5A40]">Your Current Base</p>
          <p class="text-[11px] text-[#6B6B5B]">Searching within ${radiusKm} km radius</p>
        </div>
      `)
      .addTo(layer);

    // 2. Task / SOS Alert Markers
    tasks.forEach((task) => {
      const isSOS = task.urgency === 'sos';
      const isSelected = selectedTaskId === task.id;

      const markerHtml = `
        <div class="relative cursor-pointer transition-transform hover:scale-110">
          ${isSOS ? '<div class="absolute -inset-1.5 bg-[#D48166]/40 rounded-full animate-ping"></div>' : ''}
          <div class="w-8 h-8 ${
            isSOS 
              ? 'bg-[#D48166] border-2 border-white shadow-md text-white' 
              : 'bg-[#5A5A40] border-2 border-white shadow-md text-white'
          } ${isSelected ? 'ring-3 ring-[#D48166]' : ''} rounded-full flex items-center justify-center text-xs font-bold">
            ${isSOS ? '🚨' : '🤝'}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        className: 'custom-task-icon',
        html: markerHtml,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker([task.lat, task.lng], { icon: customIcon }).addTo(layer);

      const popupContent = document.createElement('div');
      popupContent.className = 'p-3 max-w-xs text-[#2C2C2C] bg-white rounded-2xl';
      popupContent.innerHTML = `
        <div class="flex items-center gap-1.5 mb-1.5">
          <span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
            isSOS ? 'bg-[#D48166]/15 text-[#D48166] border border-[#D48166]/30' : 'bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/20'
          }">
            ${isSOS ? 'SOS Urgent' : task.category}
          </span>
          <span class="text-[10px] text-[#8C8A7B] font-semibold ml-auto uppercase">${task.status}</span>
        </div>
        <h4 class="font-bold text-sm text-[#2C2C2C] mb-1 leading-tight">${task.title}</h4>
        <p class="text-xs text-[#6B6B5B] mb-2 line-clamp-2">${task.description}</p>
        <div class="text-[11px] text-[#8C8A7B] mb-2 font-medium">
          📍 ${task.address}
        </div>
        <div class="flex flex-wrap gap-1 mb-3">
          ${task.requiredSkills.map(s => `<span class="text-[10px] bg-[#F5F5F0] text-[#5A5A40] font-semibold px-2 py-0.5 rounded-md border border-[#E6E2D3]">${s}</span>`).join('')}
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-[#E6E2D3]">
          <span class="text-[11px] text-[#6B6B5B]">Volunteers: <b class="text-[#2C2C2C]">${task.assignedVolunteers?.length || 0}/${task.volunteersNeeded}</b></span>
          <button id="btn-deploy-${task.id}" class="px-3 py-1 text-xs font-bold rounded-lg bg-[#D48166] hover:bg-[#C26E53] text-white shadow-xs transition-all cursor-pointer">
            Deploy / Help
          </button>
        </div>
      `;

      marker.bindPopup(popupContent);

      marker.on('popupopen', () => {
        onSelectTask(task);
        const deployBtn = document.getElementById(`btn-deploy-${task.id}`);
        if (deployBtn) {
          deployBtn.onclick = (e) => {
            e.stopPropagation();
            onJoinTask(task.id);
          };
        }
      });
    });

    // 3. Volunteer Hub Markers
    volunteers.forEach((vol) => {
      const volIcon = L.divIcon({
        className: 'custom-vol-icon',
        html: `
          <div class="w-6 h-6 bg-[#6B6B5B] border-2 border-white rounded-full flex items-center justify-center text-white text-[10px] shadow-sm">
            👤
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      L.marker([vol.lat, vol.lng], { icon: volIcon })
        .bindPopup(`
          <div class="p-2 text-[#2C2C2C]">
            <p class="font-bold text-xs text-[#2C2C2C]">${vol.name}</p>
            <p class="text-[11px] text-[#D48166] font-semibold">⭐ ${vol.rating} Rating • ${vol.impactPoints} Pts</p>
            <p class="text-[10px] text-[#6B6B5B] mt-1 font-medium">Skills: ${vol.skills.slice(0, 3).join(', ')}</p>
          </div>
        `)
        .addTo(layer);
    });

  }, [tasks, volunteers, selectedTaskId, userCenter, radiusKm]);

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden border border-[#E6E2D3] shadow-md bg-[#EBE9E1]">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Map Overlay Badge */}
      <div className="absolute top-4 left-4 z-[400] bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-[#E6E2D3] text-xs shadow-lg flex items-center gap-2 text-[#2C2C2C]">
        <div className="flex items-center gap-1.5 text-[#5A5A40] font-bold">
          <Navigation className="w-3.5 h-3.5" />
          <span>Live Proximity Radar</span>
        </div>
        <span className="text-[#8C8A7B]">•</span>
        <span className="text-[#6B6B5B] font-medium">{tasks.length} Active Tasks</span>
        <span className="text-[#8C8A7B]">•</span>
        <span className="text-[#D48166] font-bold">{tasks.filter(t => t.urgency === 'sos').length} SOS</span>
      </div>

      {/* Pin Drop Notice if mode enabled */}
      {isPinPickMode && (
        <div className="absolute top-4 right-4 z-[400] bg-[#D48166] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-lg flex items-center gap-2 animate-bounce">
          <MapPin className="w-4 h-4" />
          <span>Click anywhere on the map to set incident coordinates</span>
        </div>
      )}

      {/* Legend at bottom right */}
      <div className="absolute bottom-4 right-4 z-[400] bg-white/95 backdrop-blur-md p-3 rounded-xl border border-[#E6E2D3] text-[11px] shadow-lg flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full bg-[#D48166] flex items-center justify-center text-[8px] text-white font-bold">!</span>
          <span className="text-[#2C2C2C] font-medium">SOS Emergency</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full bg-[#5A5A40] flex items-center justify-center text-[8px] text-white font-bold">🤝</span>
          <span className="text-[#2C2C2C] font-medium">Community Need</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full bg-[#6B6B5B] flex items-center justify-center text-[8px] text-white font-bold">👤</span>
          <span className="text-[#2C2C2C] font-medium">Active Volunteer</span>
        </div>
      </div>
    </div>
  );
};
