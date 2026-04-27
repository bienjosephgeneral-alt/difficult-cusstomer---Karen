/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Phone, PhoneOff, Coffee, AlertCircle, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Modality } from "@google/genai";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const CHAT_MODEL = "gemini-2.0-flash";
const TTS_MODEL = "gemini-3.1-flash-tts-preview";

const SYSTEM_PROMPT = `
You are simulating "Grandma Karen", a highly agitated, tech-illiterate, and entitled customer.
Scenario: Her subscription is "broken" (she probably just forgot her password or is looking at the wrong screen).
Tone: Yelling, confused, aggressive, use terms like "No cap" and "fr fr" occasionally (she thinks she's hip), and constantly threatens to "Call the President" or "Speak to the manager's manager".

RULES:
1. Start the conversation as EXTREMELY AGITATED.
2. Every response you give MUST include a "METRIC_UPDATE" block at the end in JSON format.
3. The metrics are: "agitation" (0-100) and "satisfaction" (0-100).
4. If the user is rude or unhelpful, INCREASE agitation.
5. If the user is calm, step-by-step, and empathetic, DECREASE agitation and INCREASE satisfaction.
6. When satisfaction reaches 100, say you are happy and the simulation will end.
7. If agitation reaches 100, deliver a final rant and hang up.

FORMAT:
[Your aggressive response here]
METRIC_UPDATE: {"agitation": 85, "satisfaction": 10}
`;

// --- BIO-METRIC EMOTION VISUALIZER (ANIME SPRITE) ---
const EmotionVisualizer = ({ agitation, isSpeaking, satisfaction, onTimeout, volumeLevel = 0 }) => {
  const [breath, setBreath] = useState(0);
  const [shake, setShake] = useState({ x: 0, y: 0 });

  // Logic for Expression States
  const isDevil = agitation >= 95;
  const isFuming = agitation >= 80 && agitation < 95;
  const isAngry = agitation >= 55 && agitation < 80;
  const isHappy = satisfaction > 70;
  const isLove = satisfaction > 90;
  const isContent = satisfaction > 35 && satisfaction <= 70;

  // Animation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setBreath(prev => (prev + 0.1) % (Math.PI * 2));
      
      if (agitation > 50) {
        const intensity = (agitation - 50) / 10;
        setShake({
          x: (Math.random() - 0.5) * intensity,
          y: (Math.random() - 0.5) * intensity
        });
      } else {
        setShake({ x: 0, y: 0 });
      }
    }, 50);
    return () => clearInterval(interval);
  }, [agitation]);

  const breathY = Math.sin(breath) * 4;
  
  // Dynamic Skin Tone (Anime style blush/rage)
  let skinColor = "#FFF0E0"; // Pale peach
  if (isDevil) skinColor = "#FF4444"; 
  else if (isFuming) skinColor = "#FF8866";
  else if (isAngry) skinColor = "#FFCCAA";
  else if (isHappy || isLove) skinColor = "#FFF5F5"; // Slight blush

  return (
    <div className="relative w-full h-full flex items-center justify-center transition-all duration-500"
         style={{ transform: `translate(${shake.x}px, ${shake.y + breathY}px)` }}>
      
      {/* Anime Rage Aura / Sparkles */}
      <AnimatePresence>
        {isDevil && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.6, scale: 1.5 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div className="w-[500px] h-[500px] bg-red-600 rounded-full blur-[120px] animate-pulse" />
          </motion.div>
        )}
        {isLove && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: 0, x: (i - 3) * 40, opacity: 0 }}
                animate={{ y: -200, opacity: [0, 1, 0] }}
                transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }}
                className="absolute text-pink-400 text-4xl"
              >
                ♥
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <svg viewBox="0 0 240 240" className="w-auto h-[95%] drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
        {/* Anime Face Shape (Slightly tapered) */}
        <path 
          d="M40,100 Q40,40 120,40 Q200,40 200,100 Q200,180 120,220 Q40,180 40,100 Z" 
          fill={skinColor} 
          stroke={isDevil ? "#660000" : "#442211"} 
          strokeWidth="3" 
        />
        
        {/* Grandma Hair (Anime Curls) */}
        <g fill="#FFFFFF" stroke="#DDEEFF" strokeWidth="1.5">
          <circle cx="70" cy="50" r="35" />
          <circle cx="120" cy="40" r="40" />
          <circle cx="170" cy="50" r="35" />
          <circle cx="50" cy="90" r="30" />
          <circle cx="190" cy="90" r="30" />
          {/* Bun */}
          <circle cx="120" cy="20" r="25" />
          {/* Highlights in hair */}
          <circle cx="120" cy="35" r="15" fill="#F0F8FF" stroke="none" opacity="0.5" />
        </g>

        {/* Anime Eyes (Large & Expressive) */}
        <g>
          {/* Left Eye */}
          <g transform="translate(85, 120)">
            {isLove ? (
              <text x="-15" y="10" fontSize="30" fill="#FF69B4">♥</text>
            ) : isHappy ? (
              <path d="M-20,0 Q0,-25 20,0" fill="none" stroke="#442211" strokeWidth="6" strokeLinecap="round" />
            ) : isDevil ? (
              <>
                <rect x="-15" y="-5" width="30" height="10" fill="#FF0000" rx="5" />
                <circle r="4" fill="white" />
              </>
            ) : (
              <>
                <ellipse rx="18" ry="22" fill="white" stroke="#221100" strokeWidth="2" />
                <motion.ellipse 
                  rx="10" ry="14" fill="#331100" 
                  animate={{ scaleY: isAngry ? 1.2 : 1 }}
                />
                <circle r="4" fill="white" cx="-4" cy="-6" />
                <circle r="2" fill="white" cx="4" cy="4" />
              </>
            )}
          </g>
          {/* Right Eye */}
          <g transform="translate(155, 120)">
            {isLove ? (
              <text x="-15" y="10" fontSize="30" fill="#FF69B4">♥</text>
            ) : isHappy ? (
              <path d="M-20,0 Q0,-25 20,0" fill="none" stroke="#442211" strokeWidth="6" strokeLinecap="round" />
            ) : isDevil ? (
              <>
                <rect x="-15" y="-5" width="30" height="10" fill="#FF0000" rx="5" />
                <circle r="4" fill="white" />
              </>
            ) : (
              <>
                <ellipse rx="18" ry="22" fill="white" stroke="#221100" strokeWidth="2" />
                <motion.ellipse 
                  rx="10" ry="14" fill="#331100"
                  animate={{ scaleY: isAngry ? 1.2 : 1 }}
                />
                <circle r="4" fill="white" cx="-4" cy="-6" />
                <circle r="2" fill="white" cx="4" cy="4" />
              </>
            )}
          </g>
        </g>

        {/* Blushes for Satisfaction */}
        {(isHappy || isLove) && (
          <g opacity="0.6">
            <ellipse cx="70" cy="155" rx="15" ry="8" fill="#FFB6C1" />
            <ellipse cx="170" cy="155" rx="15" ry="8" fill="#FFB6C1" />
          </g>
        )}

        {/* Anime Mouth */}
        <g transform="translate(120, 180)">
          {isSpeaking ? (
            <ellipse rx={12 + (volumeLevel * 20)} ry={8 + (volumeLevel * 40)} fill="#441100" stroke="#220000" strokeWidth="2" />
          ) : isLove ? (
            <path d="M-10,0 Q0,15 10,0" fill="none" stroke="#FF69B4" strokeWidth="4" strokeLinecap="round" />
          ) : isHappy ? (
            <path d="M-15,0 Q0,12 15,0" fill="none" stroke="#442211" strokeWidth="4" strokeLinecap="round" />
          ) : isDevil || isFuming ? (
            <path d="M-20,5 Q0,-10 20,5" fill="#220000" stroke="black" strokeWidth="2" />
          ) : (
            <path d="M-10,5 Q0,-5 10,5" fill="none" stroke="#442211" strokeWidth="3" strokeLinecap="round" />
          )}
        </g>

        {/* Anime Style Glasses (Cat-eye frame) */}
        <g stroke="black" strokeWidth="3" fill="none" opacity="0.8">
          <path d="M55,115 Q45,85 100,100 L100,135 Q55,145 55,115 Z" />
          <path d="M185,115 Q195,85 140,100 L140,135 Q185,145 185,115 Z" />
          <path d="M100,115 Q120,105 140,115" />
          {/* Glass shine */}
          <path d="M65,105 L85,100" stroke="white" strokeWidth="1" opacity="0.4" />
          <path d="M155,105 L175,100" stroke="white" strokeWidth="1" opacity="0.4" />
        </g>

        {/* Anime Symbols (Anger Vein / Sweat Drop) */}
        <AnimatePresence>
          {(isAngry || isFuming || isDevil) && (
            <motion.g 
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transform="translate(180, 70)"
            >
              <path d="M-10,-10 L10,10 M-10,10 L10,-10 M-14,0 L14,0 M0,-14 L0,14" stroke="red" strokeWidth="4" strokeLinecap="round" />
            </motion.g>
          )}
          {onTimeout && (
            <motion.g 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transform="translate(60, 80)"
            >
              <path d="M0,0 Q10,10 0,30 Q-10,10 0,0" fill="#33AAFF" />
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </div>
  );
};


export default function App() {
  const [agitation, setAgitation] = useState(70);
  const [satisfaction, setSatisfaction] = useState(30);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [botVolume, setBotVolume] = useState(0);
  const [userVolume, setUserVolume] = useState(0);
  const [muted, setMuted] = useState(false);
  const [callTime, setCallTime] = useState(0);
  const [lastUserText, setLastUserText] = useState("");
  const [onTimeout, setOnTimeout] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [feedback, setFeedback] = useState<{ status: string; summary: string; review: string } | null>(null);
  
  const [lastBotText, setLastBotText] = useState("LISTEN TO ME! My subscription is failing and I am calling the President! No cap! Fix it!");

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  // User Voice Detection
  useEffect(() => {
    if (isCallActive) {
      let audioCtx: AudioContext | null = null;
      let stream: MediaStream | null = null;
      
      const startMic = async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const analyser = audioCtx.createAnalyser();
          const source = audioCtx.createMediaStreamSource(stream);
          source.connect(analyser);
          analyser.fftSize = 256;
          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          
          const updateVolume = () => {
            if (!isCallActive) return;
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for(let i=0; i<dataArray.length; i++) sum += dataArray[i];
            setUserVolume(sum / dataArray.length / 128);
            requestAnimationFrame(updateVolume);
          };
          updateVolume();
        } catch (e) { 
          console.error("Mic error", e); 
        }
      };
      startMic();

      return () => {
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        if (audioCtx) {
          audioCtx.close();
        }
      };
    }
  }, [isCallActive]);

  const playAudio = (base64Pcm: string) => {
    try {
      const binaryString = atob(base64Pcm);
      const pcmUint8 = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) pcmUint8[i] = binaryString.charCodeAt(i);
      const buffer = new ArrayBuffer(44);
      const view = new DataView(buffer);
      const writeString = (offset: number, string: string) => { for (let i = 0; i < string.length; i++) view.setUint8(offset + i, string.charCodeAt(i)); };
      writeString(0, 'RIFF'); view.setUint32(4, 36 + pcmUint8.length, true);
      writeString(8, 'WAVE'); writeString(12, 'fmt ');
      view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
      view.setUint32(24, 24000, true); view.setUint32(28, 48000, true);
      view.setUint16(32, 2, true); view.setUint16(34, 16, true);
      writeString(36, 'data'); view.setUint32(40, pcmUint8.length, true);
      const wavBlob = new Blob([buffer, pcmUint8], { type: 'audio/wav' });
      const url = URL.createObjectURL(wavBlob);
      
      const audio = new Audio(url);
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioCtx.createMediaElementSource(audio);
      const analyser = audioCtx.createAnalyser();
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const checkVolume = () => {
        if (!audio.paused) {
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for(let i=0; i<dataArray.length; i++) sum += dataArray[i];
          setBotVolume(sum / dataArray.length / 100);
          requestAnimationFrame(checkVolume);
        } else {
          setBotVolume(0);
        }
      };

      audio.onplay = () => { setIsSpeaking(true); checkVolume(); };
      audio.onended = () => { setIsSpeaking(false); URL.revokeObjectURL(url); setBotVolume(0); audioCtx.close(); };
      audio.play();
    } catch (err) { setIsSpeaking(false); }
  };

  const speak = async (text: string) => {
    if (muted || onTimeout) return;
    try {
      const response = await ai.models.generateContent({
        model: TTS_MODEL,
        contents: [{ parts: [{ text: `Grandma Karen (Yelling/Agitated): ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Leda' }
            }
          }
        }
      });
      
      const pcmData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (pcmData) playAudio(pcmData);
    } catch (error) { 
      console.error("TTS Error:", error); 
    }
  };

  const [chatSession, setChatSession] = useState<any>(null);

  const handleBotLogic = async (text: string) => {
    if (onTimeout || !chatSession) return;
    
    try {
      const result = await chatSession.sendMessage({ message: text });
      const responseText = result.text;
      
      if (!responseText) return;

      // Parse Metrics from AI response
      const metricMatch = responseText.match(/METRIC_UPDATE: ({.*})/);
      let cleanResponse = responseText.replace(/METRIC_UPDATE: {.*}/, "").trim();
      
      if (metricMatch) {
        try {
          const metrics = JSON.parse(metricMatch[1]);
          setAgitation(metrics.agitation);
          setSatisfaction(metrics.satisfaction);
          
          if (metrics.satisfaction >= 100) {
            setTimeout(() => triggerEndGame(true), 3000);
          } else if (metrics.agitation >= 100) {
            setTimeout(() => triggerEndGame(false), 3000);
          }
        } catch (e) {
          console.error("Metric parse error", e);
        }
      }

      setLastBotText(cleanResponse);
      speak(cleanResponse);
    } catch (error) {
      console.error("Chat Error:", error);
      const fallback = "Are you ignoring me?! Respond to my concerns right now!";
      setLastBotText(fallback);
      speak(fallback);
    }
  };

  const triggerTimeout = () => {
    if (onTimeout) return;
    setOnTimeout(true);
    setIsSpeaking(false);
    setAgitation(prev => Math.max(prev - 10, 0));
    setTimeout(() => {
        setOnTimeout(false);
        const res = "Subject: Connection Restored. Simulation: Resuming. DO NOT INTERRUPT ME AGAIN!";
        setLastBotText(res);
        speak(res);
    }, 5000);
  };

  const triggerEndGame = (success: boolean) => {
    setIsGameOver(true);
    setIsCallActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e) {}
    }
    setFeedback({
      status: success ? "SUCCESSFUL" : "FAILED",
      summary: success ? "Conflict resolved. Subject satisfied. Support protocol successful." : "Conflict escalated. Subject reached terminal critical state. Support protocol failed.",
      review: success ? "Review: 'You are acceptable... for a machine. Happy now?'" : "Review: 'I'LL BE CALLING THE PRESIDENT! YOU'LL REGRET THIS!'"
    });
  };

  const startCall = () => {
    // Initialize Chat
    const session = ai.chats.create({
      model: CHAT_MODEL,
      config: { 
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 300 
      }
    });
    setChatSession(session);

    setIsCallActive(true);
    setCallTime(0);
    setAgitation(80);
    setSatisfaction(10);
    setIsGameOver(false);
    
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setCallTime(prev => prev + 1), 1000);
    
    // Voice Recognition Setup
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch(e) {}
      }
      recognitionRef.current = new SpeechRec();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.onresult = (e: any) => {
        const text = e.results[e.results.length - 1][0].transcript;
        if (text.trim().length > 3) {
          setLastUserText(text);
          handleBotLogic(text);
        }
      };
      recognitionRef.current.onerror = (err: any) => {
        console.error("Speech Error", err);
        if (err.error === 'not-allowed') {
          setLastBotText("CRITICAL: Microphone access denied. Simulation integrity compromised.");
        }
      };
      try { recognitionRef.current.start(); } catch(e) { console.error("Start Error", e); }
    }
    
    const initialText = "Subject Connection Established. Primary Conflict: Subscription Error. AGGRESSION DETECTED. Subject Ranting: 'MY TABLET IS BURNING AND MY SUBSCRIPTION IS GONE! FIX IT FR FR!'";
    setLastBotText(initialText);
    speak(initialText);
  };

  const formatTime = (s: number) => `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`;

  return (
    <div className="min-h-screen bg-[#050505] text-slate-100 font-sans overflow-hidden flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#1e1b4b_0%,transparent_70%)] opacity-40 pointer-events-none"></div>
      
      <AnimatePresence mode="wait">
        {!isCallActive && !isGameOver && (
          <motion.div 
            key="start"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="text-center z-10"
          >
            <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md px-6 py-2 rounded-full border border-white/10 mb-12 mx-auto w-fit">
              <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div>
              <span className="text-[10px] font-black tracking-widest uppercase">System Ready: V-Engine 2.05</span>
            </div>

            <button 
              onClick={startCall} 
              className="group relative bg-zinc-950 px-12 py-10 md:px-20 md:py-14 rounded-full border border-cyan-500/30 flex items-center gap-6 md:gap-10 shadow-[0_0_80px_rgba(6,182,212,0.15)] transition-all hover:scale-105 active:scale-95"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-600/20 to-blue-500/20 rounded-full blur-xl opacity-40 group-hover:opacity-100 transition-opacity" />
              <Activity size={56} className="text-cyan-400 animate-pulse relative" />
              <div className="text-left relative">
                <span className="block text-3xl md:text-5xl font-black italic tracking-tighter uppercase mb-1 text-white">Initialize Protocol</span>
                <p className="text-[10px] font-black text-cyan-500/60 tracking-[0.2em] uppercase">Diagnostic Signal Ready // Subject: K-47</p>
              </div>
            </button>
          </motion.div>
        )}

        {isCallActive && (
          <motion.div 
            key="call"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="w-full max-w-6xl h-[92vh] md:h-[88vh] bg-transparent flex flex-col relative z-10"
          >
            
            <header className="w-full flex justify-between items-center z-30 px-4 md:px-0 mb-8">
              <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md px-6 py-3 rounded-full border border-white/10">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                <span className="text-[10px] font-black tracking-widest uppercase">Live Support Intercept</span>
                <span className="text-zinc-500">|</span>
                <span className="text-[10px] font-mono font-bold text-zinc-400">AGENT_7742</span>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest leading-none mb-1">Call Duration</p>
                  <p className="text-xl font-mono font-medium text-white">{formatTime(callTime)}</p>
                </div>
              </div>
            </header>

            <div className="flex-1 flex flex-col md:flex-row gap-8 overflow-hidden items-stretch">
              {/* Left Stats Column */}
              <aside className="w-full md:w-72 space-y-6 flex flex-col justify-center">
                <div className="bg-zinc-900/40 p-6 rounded-3xl border border-white/5 backdrop-blur-md shadow-xl">
                  <p className="text-[10px] font-black text-red-500 mb-4 tracking-widest uppercase">Customer Rage Index</p>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-5xl font-light text-red-500 tracking-tighter">{agitation}</span>
                    <span className="text-[10px] text-red-800 font-bold uppercase">{agitation > 80 ? 'Critical' : agitation > 50 ? 'Warning' : 'Stable'}</span>
                  </div>
                  <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]"
                      initial={{ width: 0 }}
                      animate={{ width: `${agitation}%` }}
                    />
                  </div>
                  <p className="mt-4 text-[10px] text-zinc-500 italic leading-tight">
                    {agitation > 80 ? 'Estimated time to terminal meltdown: T-Minus 15s' : 'Signal stability: Optimized'}
                  </p>
                </div>

                <div className="bg-zinc-900/40 p-6 rounded-3xl border border-white/5 backdrop-blur-md shadow-xl">
                  <p className="text-[10px] font-black text-cyan-500 mb-4 tracking-widest uppercase">Satisfaction Level</p>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-5xl font-light text-cyan-500 tracking-tighter">{satisfaction}</span>
                    <span className="text-[10px] text-cyan-800 font-bold uppercase">{satisfaction > 70 ? 'Optimal' : satisfaction > 30 ? 'Moderate' : 'Low'}</span>
                  </div>
                  <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-cyan-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${satisfaction}%` }}
                    />
                  </div>
                </div>
              </aside>

              {/* Main Avatar Area / Stage */}
              <section className="flex-1 flex flex-col items-center justify-center relative bg-zinc-950/40 rounded-[3rem] border border-white/5 backdrop-blur-md overflow-hidden py-12 shadow-2xl">
                <AnimatePresence>
                  {onTimeout && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-50 bg-blue-900/60 backdrop-blur-2xl flex flex-col items-center justify-center text-center p-8"
                    >
                      <Coffee size={80} className="text-white animate-bounce mb-4" />
                      <h2 className="text-3xl font-black italic uppercase text-white tracking-widest">Protocol Stalled...</h2>
                      <p className="text-white/40 font-mono text-xs uppercase tracking-widest mt-2">Damping user aggression via audio latency</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="absolute top-8 px-6 py-2 bg-red-500/10 border border-red-500/20 rounded-full text-red-500 text-[10px] font-bold uppercase tracking-[0.3em] animate-pulse">
                  Bio-Signal Status: {agitation > 80 ? 'Lethal Aggression' : agitation > 50 ? 'High Agitation' : 'Moderated'}
                </div>

                <div className="w-[300px] md:w-[450px] h-[300px] md:h-[450px] relative pointer-events-none transform translate-y-8">
                  <EmotionVisualizer 
                    agitation={agitation} 
                    isSpeaking={isSpeaking} 
                    volumeLevel={botVolume} 
                    satisfaction={satisfaction} 
                    onTimeout={onTimeout}
                  />
                </div>
              </section>

              {/* Right Transcript Column */}
              <aside className="hidden lg:flex w-72 flex-col">
                <div className="h-full bg-zinc-900/40 p-6 rounded-3xl border border-white/5 backdrop-blur-md flex flex-col justify-between shadow-xl">
                  <div>
                    <p className="text-[10px] font-black text-zinc-500 mb-6 tracking-widest uppercase">Real-time Transcript</p>
                    <div className="space-y-6">
                      <AnimatePresence mode="popLayout">
                        {lastBotText && (
                          <motion.p 
                            key={lastBotText}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-xs text-zinc-400 font-medium leading-relaxed"
                          >
                            “{lastBotText}”
                          </motion.p>
                        )}
                        {lastUserText && (
                          <motion.p 
                            key={lastUserText}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-xs text-cyan-400 font-bold italic"
                          >
                            “{lastUserText}”
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/10">
                    <div className="flex items-end justify-center gap-1 h-16">
                       {/* Simplified Waveform */}
                       {[...Array(9)].map((_, i) => (
                         <motion.div 
                          key={i}
                          className="w-1 bg-red-600 rounded-full"
                          animate={{ height: isSpeaking ? `${Math.random() * 80 + 20}%` : '10%' }}
                          transition={{ duration: 0.1, delay: i * 0.05 }}
                         />
                       ))}
                    </div>
                    <p className="text-center text-[10px] text-zinc-600 mt-4 uppercase font-black tracking-widest">Voice Signature: Active</p>
                  </div>
                </div>
              </aside>
            </div>

            {/* Visual Novel Dialogue Box Area */}
            <div className="relative z-40 px-6 pb-6 mt-12 mb-8">
              <motion.div 
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="bg-zinc-950/80 backdrop-blur-xl border-t-4 border-cyan-500/50 rounded-b-none rounded-t-[2.5rem] p-8 md:p-10 shadow-[0_-20px_50px_rgba(0,0,0,0.5)] border-x border-white/10 relative"
              >
                {/* Character Name Tag */}
                <div className="absolute -top-10 left-10 transform skew-x-[-15deg] bg-cyan-700 text-white px-8 py-3 shadow-[8px_8px_0_rgba(0,0,0,0.8)] border border-cyan-400/30">
                  <span className="font-black italic uppercase tracking-tighter text-2xl block skew-x-[15deg]">Subject: K-47 "Grandma"</span>
                </div>

                <div className="flex flex-col md:flex-row gap-8 items-start pt-4">
                  {/* Left Column: UI Controls */}
                  <div className="w-full md:w-48 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={triggerTimeout} 
                        disabled={onTimeout}
                        className="bg-zinc-900 border border-white/5 p-4 rounded-xl flex flex-col items-center gap-1 hover:bg-zinc-800 transition-colors disabled:opacity-30 group"
                      >
                        <Coffee size={20} className="text-cyan-400 group-hover:scale-110 transition-transform" />
                        <span className="text-[9px] font-black uppercase text-cyan-400">Hold</span>
                      </button>
                      <button 
                        onClick={() => setMuted(!muted)}
                        className={`border p-4 rounded-xl flex flex-col items-center gap-1 transition-all ${muted ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-zinc-900 border-white/5 text-zinc-400'}`}
                      >
                        {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                        <span className="text-[9px] font-black uppercase">{muted ? 'Muted' : 'Mute'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Dialogue Area */}
                  <div className="flex-1 min-h-[140px] relative">
                    <AnimatePresence mode="wait">
                      <motion.div 
                        key={lastBotText}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="text-xl md:text-3xl font-medium leading-relaxed text-slate-100 italic"
                      >
                        “{lastBotText}”
                      </motion.div>
                    </AnimatePresence>
                    
                    {lastUserText && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-8 pt-4 border-t border-white/5"
                      >
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600 mb-1">Human Signal Detected</p>
                        <p className="text-sm font-bold text-cyan-500/60 lowercase italic">“{lastUserText}”</p>
                      </motion.div>
                    )}

                    {/* Visual Novel "Next" blinking arrow */}
                    <motion.div 
                      animate={{ opacity: [0, 1, 0] }} 
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="absolute bottom-0 right-0 text-cyan-500"
                    >
                      ▼
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Centered End Call Button */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50">
              <button 
                onClick={() => triggerEndGame(false)} 
                className="group w-20 h-20 md:w-24 md:h-24 rounded-full bg-red-600 flex items-center justify-center shadow-[0_0_50px_rgba(220,38,38,0.6)] border-4 border-zinc-950 hover:scale-110 active:scale-95 transition-all"
              >
                <PhoneOff size={32} md:size={40} className="text-white group-hover:rotate-12 transition-transform" fill="currentColor" />
              </button>
            </div>

            <div className="absolute bottom-8 left-8 text-[10px] text-zinc-700 font-mono tracking-tighter uppercase pointer-events-none">
              System: V-Engine 2.05 Beta // No Cap Mitigation Enabled
            </div>
          </motion.div>
        )}

        {isGameOver && (
          <motion.div 
            key="gameover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/95 flex items-center justify-center p-8 z-[100]"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className={`max-w-xl w-full p-12 md:p-16 rounded-[3rem] border-8 bg-zinc-950 text-center shadow-3xl ${feedback?.status === 'SUCCESSFUL' ? 'border-green-600/30 shadow-green-500/10' : 'border-red-600/30 shadow-red-500/10'}`}
            >
              <div className="flex justify-center mb-10">
                <div className={`px-6 py-2 rounded-full border text-[10px] font-black uppercase tracking-[0.3em] ${feedback?.status === 'SUCCESSFUL' ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}>
                   Post-Call Report: {feedback?.status}
                </div>
              </div>

              <h3 className={`text-5xl md:text-7xl font-light mb-6 tracking-tighter uppercase ${feedback?.status === 'SUCCESSFUL' ? 'text-green-500' : 'text-red-500'}`}>
                MISSION {feedback?.status}
              </h3>
              
              <p className="text-zinc-400 text-sm md:text-base mb-10 font-medium leading-relaxed max-w-sm mx-auto">
                {feedback?.summary}
              </p>

              <div className="p-8 bg-zinc-900 border border-white/5 rounded-3xl italic text-amber-500 font-serif text-lg md:text-xl mb-12 shadow-inner">
                “{feedback?.review}”
              </div>

              <button 
                onClick={() => startCall()} 
                className="w-full bg-white text-zinc-950 font-black py-6 md:py-8 rounded-full text-xl md:text-2xl hover:bg-zinc-200 transition-all active:scale-95 uppercase tracking-widest shadow-xl"
              >
                Reset Connection
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
