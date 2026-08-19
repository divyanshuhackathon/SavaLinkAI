import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Mic, 
  MicOff, 
  Sparkles, 
  ShieldAlert, 
  MapPin, 
  Users, 
  CheckCircle2,
  Loader2,
  Volume2,
  Bot
} from 'lucide-react';
import { ChatMessage, TaskAlert, UserProfile } from '../types';

interface ChatbotWidgetProps {
  currentUser: UserProfile | null;
  onPublishDraftAlert: (draft: Partial<TaskAlert>) => Promise<void>;
  userLocation: string;
}

export const ChatbotWidget: React.FC<ChatbotWidgetProps> = ({
  currentUser,
  onPublishDraftAlert,
  userLocation
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'assistant',
      text: '👋 Hello! I am SavaLinkAI Emergency & Civic Intake Assistant. Are you reporting a local crisis/emergency, or would you like to request volunteers for an initiative?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [quickReplies, setQuickReplies] = useState<string[]>([
    '🚨 Report Flood / Waterlogging',
    '🩺 Medical Emergency / Ambulance Needed',
    '🍲 Need Food Packets for 50 People',
    '🐾 Stranded Animals Rescue'
  ]);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Send message to Gemini chat coordinator
  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/gemini/chat-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map(m => ({ sender: m.sender, text: m.text })),
          userLocation
        })
      });

      if (!res.ok) throw new Error('Chat failed');
      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: `msg_${Date.now() + 1}`,
        sender: 'assistant',
        text: data.replyText || 'Understood. Let me help you formulate this alert.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        draftAlert: data.draftAlert || undefined
      };

      setMessages(prev => [...prev, assistantMsg]);
      if (data.suggestedQuickReplies && data.suggestedQuickReplies.length > 0) {
        setQuickReplies(data.suggestedQuickReplies);
      }
    } catch (err) {
      console.error('Chat processing error:', err);
      setMessages(prev => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          sender: 'assistant',
          text: 'I encountered an issue connecting to the intake server. Please try describing the location and emergency again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Start Voice Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Data = (reader.result as string).split(',')[1];
          // Transcribe via Gemini
          try {
            setIsLoading(true);
            const res = await fetch('/api/gemini/transcribe-audio', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64: base64Data,
                mimeType: 'audio/webm'
              })
            });
            const data = await res.json();
            if (data.transcription) {
              handleSendMessage(`[Voice Report]: ${data.transcription}`);
            }
          } catch (err) {
            console.error('Voice transcribe error:', err);
          } finally {
            setIsLoading(false);
          }
        };

        // Stop all audio tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Microphone access denied:', err);
      alert('Microphone access is required for voice reporting.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Approve & Publish Draft Alert
  const [publishingDraftId, setPublishingDraftId] = useState<string | null>(null);
  const handleApproveDraft = async (draft: Partial<TaskAlert>, msgId: string) => {
    setPublishingDraftId(msgId);
    try {
      await onPublishDraftAlert(draft);
      setMessages(prev => [
        ...prev,
        {
          id: `msg_pub_${Date.now()}`,
          sender: 'assistant',
          text: `✅ **Success!** Your emergency alert "${draft.title}" has been published to the SavaLinkAI Live Radar Map. Nearby volunteers have been notified.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err) {
      console.error('Failed to publish draft alert:', err);
    } finally {
      setPublishingDraftId(null);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="relative group flex items-center gap-2.5 px-4 py-3.5 bg-[#D48166] hover:bg-[#C26E53] text-white font-bold rounded-2xl shadow-xl border border-[#D48166]/50 transition-all hover:scale-105 cursor-pointer"
        >
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D48166] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#D48166]"></span>
          </span>

          <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-xs font-bold tracking-wide">Report Incident (AI / Voice)</span>
        </button>
      )}

      {/* Expanded Chat Dialog */}
      {isOpen && (
        <div className="bg-white border border-[#E6E2D3] w-[92vw] sm:w-[420px] h-[580px] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200">
          
          {/* Chat Header */}
          <div className="px-4 py-3.5 bg-[#F9F8F3] border-b border-[#E6E2D3] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#5A5A40] flex items-center justify-center text-white font-bold shadow-xs">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#2C2C2C] flex items-center gap-1.5 font-display">
                  <span>SavaLink AI Coordinator</span>
                  <span className="w-2 h-2 rounded-full bg-[#5A5A40]"></span>
                </h3>
                <p className="text-[11px] text-[#6B6B5B] font-medium">Voice & Text Crisis Intake</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1 text-[#8C8A7B] hover:text-[#2C2C2C] hover:bg-[#F5F5F0] rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Message Thread */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FDFCF8]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#5A5A40] text-white rounded-tr-none shadow-xs'
                      : 'bg-white text-[#2C2C2C] rounded-tl-none border border-[#E6E2D3] shadow-2xs font-medium'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {/* Draft Alert Card if generated by Gemini */}
                  {msg.draftAlert && (
                    <div className="mt-3 p-3.5 bg-[#FDFCF8] rounded-2xl border border-[#E6E2D3] space-y-2 text-[#2C2C2C]">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-md ${
                          msg.draftAlert.urgency === 'sos'
                            ? 'bg-[#D48166]/10 text-[#D48166] border border-[#D48166]/20'
                            : 'bg-[#5A5A40]/10 text-[#5A5A40] border border-[#5A5A40]/20'
                        }`}>
                          {msg.draftAlert.urgency === 'sos' ? '🚨 SOS Alert' : msg.draftAlert.category}
                        </span>
                        <span className="text-[10px] text-[#5A5A40] font-bold">AI Formulated Draft</span>
                      </div>

                      <h4 className="font-bold text-xs text-[#2C2C2C]">{msg.draftAlert.title}</h4>
                      <p className="text-[11px] text-[#6B6B5B] line-clamp-2">{msg.draftAlert.description}</p>
                      
                      <div className="text-[10px] text-[#6B6B5B]">
                        📍 <b>Location:</b> {msg.draftAlert.address || userLocation}
                      </div>

                      <div className="text-[10px] text-[#6B6B5B]">
                        👥 <b>Volunteers Needed:</b> {msg.draftAlert.volunteersNeeded} • Skills: {msg.draftAlert.requiredSkills?.join(', ')}
                      </div>

                      <button
                        onClick={() => handleApproveDraft(msg.draftAlert!, msg.id)}
                        disabled={publishingDraftId === msg.id}
                        className="w-full mt-2 py-2 bg-[#D48166] hover:bg-[#C26E53] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {publishingDraftId === msg.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Publishing to Map...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>🚀 Approve & Broadcast to Map</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <span className="text-[9px] text-[#8C8A7B] mt-1 px-1 font-medium">{msg.timestamp}</span>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-[#6B6B5B] bg-white p-2.5 rounded-2xl border border-[#E6E2D3] w-fit shadow-2xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5A5A40]" />
                <span className="font-medium">SavaLink AI is thinking...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Reply Chips */}
          <div className="px-3 py-2 bg-[#F9F8F3] border-t border-[#E6E2D3] flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {quickReplies.map((qr, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(qr)}
                className="text-[10px] whitespace-nowrap bg-white hover:bg-[#EBE9E1] text-[#5A5A40] font-semibold px-2.5 py-1 rounded-lg border border-[#E6E2D3] transition-colors shrink-0 cursor-pointer shadow-2xs"
              >
                {qr}
              </button>
            ))}
          </div>

          {/* Chat Input & Voice Trigger */}
          <div className="p-3 bg-[#F9F8F3] border-t border-[#E6E2D3] flex items-center gap-2">
            
            {/* Voice Input Button */}
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isRecording
                  ? 'bg-red-600 text-white border-red-500 animate-pulse ring-2 ring-red-400'
                  : 'bg-white text-[#5A5A40] border-[#E6E2D3] hover:bg-[#F5F5F0]'
              }`}
              title={isRecording ? 'Click to stop and transcribe' : 'Hold or click to record voice report'}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={isRecording ? 'Listening... Speak your emergency' : 'Type or speak issue details...'}
              className="flex-1 bg-white border border-[#E6E2D3] focus:border-[#5A5A40] rounded-xl px-3 py-2 text-xs text-[#2C2C2C] placeholder-[#8C8A7B] outline-none transition-all font-medium"
            />

            <button
              type="button"
              onClick={() => handleSendMessage()}
              disabled={!inputText.trim() || isLoading}
              className="p-2.5 bg-[#5A5A40] hover:bg-[#464632] disabled:opacity-40 text-white rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}
    </div>
  );
};
