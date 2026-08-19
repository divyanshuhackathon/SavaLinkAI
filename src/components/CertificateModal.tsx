import React, { useEffect } from 'react';
import { 
  X, 
  Award, 
  Download, 
  Share2, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ImpactCertificate } from '../types';

interface CertificateModalProps {
  certificate: ImpactCertificate | null;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  certificate,
  onClose
}) => {
  useEffect(() => {
    if (certificate) {
      // Trigger confetti celebration
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore
      }
    }
  }, [certificate]);

  if (!certificate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white border border-[#E6E2D3] w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Control Bar */}
        <div className="px-6 py-3.5 bg-[#F9F8F3] border-b border-[#E6E2D3] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#5A5A40] flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#D48166]" />
              Verified Humanitarian Impact Credential
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8C8A7B] hover:text-[#2C2C2C] hover:bg-[#F5F5F0] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Certificate Canvas Area */}
        <div className="p-8 bg-[#FDFCF8] border-8 border-double border-[#5A5A40]/25 m-5 rounded-3xl relative shadow-inner text-center">
          
          {/* Certificate Badge Top Seal */}
          <div className="w-16 h-16 rounded-full bg-[#5A5A40] mx-auto flex items-center justify-center text-white shadow-md border-2 border-[#E6E2D3] mb-4">
            <Award className="w-9 h-9 text-[#D48166]" />
          </div>

          <p className="text-xs uppercase tracking-widest text-[#5A5A40] font-extrabold mb-1">
            SAVALINKAI HUMANITARIAN NETWORK
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-[#2C2C2C] tracking-wide uppercase mb-3">
            Certificate of Community Impact
          </h2>

          <p className="text-xs text-[#8C8A7B] italic mb-2">This is proudly presented to</p>
          
          <h3 className="text-xl sm:text-2xl font-bold font-display text-[#2C2C2C] border-b-2 border-[#5A5A40]/30 inline-block pb-1 px-4 mb-4">
            {certificate.volunteerName}
          </h3>

          <p className="text-xs text-[#6B6B5B] max-w-lg mx-auto leading-relaxed mb-4 font-medium">
            In recognition of distinguished volunteer service and rapid field deployment in support of:
          </p>

          <div className="bg-white border border-[#E6E2D3] rounded-2xl p-4 max-w-md mx-auto mb-5 text-left shadow-2xs">
            <p className="text-xs font-bold text-[#2C2C2C] mb-1">🎯 {certificate.taskTitle}</p>
            <p className="text-[11px] text-[#6B6B5B] leading-relaxed italic">"{certificate.aiSummary}"</p>
          </div>

          {/* Details Row */}
          <div className="grid grid-cols-3 gap-2 border-t border-b border-[#E6E2D3] py-3 mb-6 max-w-md mx-auto text-center">
            <div>
              <p className="text-[10px] text-[#8C8A7B] uppercase font-bold">Hours Served</p>
              <p className="text-xs font-bold text-[#2C2C2C]">{certificate.hoursContributed} Hours</p>
            </div>
            <div>
              <p className="text-[10px] text-[#8C8A7B] uppercase font-bold">Awarded Badge</p>
              <p className="text-xs font-bold text-[#D48166]">{certificate.badgeEarned}</p>
            </div>
            <div>
              <p className="text-[10px] text-[#8C8A7B] uppercase font-bold">Verified By</p>
              <p className="text-xs font-bold text-[#5A5A40]">{certificate.ngoName}</p>
            </div>
          </div>

          {/* Footer Signature & Verification Tag */}
          <div className="flex items-center justify-between text-left max-w-md mx-auto text-[11px] text-[#6B6B5B]">
            <div>
              <p className="font-bold text-[#2C2C2C]">NGO Executive Marshal</p>
              <p className="text-[#5A5A40] font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Digitally Verified
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[10px] text-[#8C8A7B]">ID: {certificate.id.slice(0, 12)}</p>
              <p className="text-[#8C8A7B]">Date: {new Date(certificate.issuedAt).toLocaleDateString()}</p>
            </div>
          </div>

        </div>

        {/* Action Buttons */}
        <div className="px-6 py-4 bg-[#F9F8F3] border-t border-[#E6E2D3] flex items-center justify-end gap-3">
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: `My SavaLinkAI Certificate: ${certificate.badgeEarned}`,
                  text: `Proud to receive the ${certificate.badgeEarned} badge for volunteering in ${certificate.taskTitle}!`,
                  url: window.location.href
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert('Certificate link copied to clipboard!');
              }
            }}
            className="px-4 py-2 bg-white hover:bg-[#F5F5F0] text-[#2C2C2C] text-xs font-bold rounded-xl border border-[#E6E2D3] flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5 text-[#5A5A40]" />
            <span>Share Achievement</span>
          </button>

          <button
            onClick={() => {
              window.print();
            }}
            className="px-5 py-2 bg-[#D48166] hover:bg-[#C26E53] text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download & Print</span>
          </button>
        </div>

      </div>
    </div>
  );
};
