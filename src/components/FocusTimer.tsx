import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, 
  Coffee, Flame, Zap, CheckCircle2, Music, TreePine
} from 'lucide-react';

interface FocusTimerProps {
  onSessionComplete: (type: 'work' | 'break' | 'long_break') => void;
}

type Mode = 'work' | 'break' | 'long_break';

const MODE_CONFIG = {
  work: { label: 'Концентрація', minutes: 25, color: 'text-orange-500', bg: 'bg-orange-50/50', border: 'border-orange-100', accent: 'bg-orange-500' },
  break: { label: 'Коротка перерва', minutes: 5, color: 'text-emerald-500', bg: 'bg-emerald-50/50', border: 'border-emerald-100', accent: 'bg-emerald-500' },
  long_break: { label: 'Тривала перерва', minutes: 15, color: 'text-indigo-500', bg: 'bg-indigo-50/50', border: 'border-indigo-100', accent: 'bg-indigo-500' }
};

export default function FocusTimer({ onSessionComplete }: FocusTimerProps) {
  const [mode, setMode] = useState<Mode>('work');
  const [timeLeft, setTimeLeft] = useState(MODE_CONFIG.work.minutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [ambientType, setAmbientType] = useState<'off' | 'alpha' | 'brown'>('off');

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Audio synthesizer refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioNodesRef = useRef<{
    osc1?: OscillatorNode;
    osc2?: OscillatorNode;
    gainNode?: GainNode;
    noiseNode?: AudioWorkletNode | ScriptProcessorNode;
    noiseGain?: GainNode;
  }>({});

  useEffect(() => {
    setTimeLeft(MODE_CONFIG[mode].minutes * 60);
    setIsActive(false);
  }, [mode]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  // Handle updates to synthezised noise if ambientType or soundEnabled changes
  useEffect(() => {
    if (soundEnabled && isActive) {
      startAmbientSynth();
    } else {
      stopAmbientSynth();
    }
  }, [ambientType, soundEnabled, isActive]);

  const handleTimerComplete = () => {
    setIsActive(false);
    triggerCompletionChime();
    onSessionComplete(mode);
    
    // Switch mode automatically
    if (mode === 'work') {
      setMode('break');
    } else {
      setMode('work');
    }
  };

  const toggleTimer = () => {
    // In many browsers, AudioContext can only start on user gesture
    if (soundEnabled && !audioCtxRef.current) {
      initAudio();
    }
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(MODE_CONFIG[mode].minutes * 60);
    stopAmbientSynth();
  };

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const triggerCompletionChime = () => {
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Play a beautiful synthetic electronic bell chime (major chord)
      const playTone = (freq: number, delay: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        
        gainNode.gain.setValueAtTime(0, ctx.currentTime + delay);
        gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + delay + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration);
      };

      // Play major arpeggio C-E-G-C
      playTone(261.63, 0, 1.5); // C4
      playTone(329.63, 0.15, 1.5); // E4
      playTone(392.00, 0.3, 1.5); // G4
      playTone(523.25, 0.45, 2.0); // C5
    } catch (e) {
      console.error('synth error', e);
    }
  };

  const startAmbientSynth = () => {
    try {
      if (ambientType === 'off') {
        stopAmbientSynth();
        return;
      }

      initAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Stop any existing session
      stopAmbientSynth();

      if (ambientType === 'alpha') {
        // Binaural Alpha waves: left ear gets 150Hz, right ear gets 158Hz (8Hz difference)
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const splitter = ctx.createChannelMerger(2);
        const gainNode = ctx.createGain();

        osc1.frequency.value = 150;
        osc2.frequency.value = 158;

        gainNode.gain.setValueAtTime(0.06, ctx.currentTime);

        osc1.connect(splitter, 0, 0);
        osc2.connect(splitter, 0, 1);
        splitter.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc1.start();
        osc2.start();

        audioNodesRef.current.osc1 = osc1;
        audioNodesRef.current.osc2 = osc2;
        audioNodesRef.current.gainNode = gainNode;
      } else if (ambientType === 'brown') {
        // Synthesis of relaxing brown noise via ScriptProcessor
        const bufferSize = 4096;
        let lastOut = 0.0;
        const noiseNode = ctx.createScriptProcessor(bufferSize, 1, 1);
        
        noiseNode.onaudioprocess = (e) => {
          const output = e.outputBuffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            // Brownian noise integration formula
            output[i] = (lastOut + (0.02 * white)) / 1.02;
            lastOut = output[i];
            output[i] *= 3.5; // Gain compensation
          }
        };

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.04, ctx.currentTime);

        noiseNode.connect(noiseGain);
        noiseGain.connect(ctx.destination);

        audioNodesRef.current.noiseNode = noiseNode;
        audioNodesRef.current.noiseGain = noiseGain;
      }
    } catch (e) {
      console.error(e);
    }
  };

  const stopAmbientSynth = () => {
    try {
      const { osc1, osc2, gainNode, noiseNode, noiseGain } = audioNodesRef.current;
      if (osc1) { osc1.stop(); osc1.disconnect(); }
      if (osc2) { osc2.stop(); osc2.disconnect(); }
      if (gainNode) { gainNode.disconnect(); }

      if (noiseNode) { noiseNode.disconnect(); }
      if (noiseGain) { noiseGain.disconnect(); }

      audioNodesRef.current = {};
    } catch (e) {
      console.error(e);
    }
  };

  // Convert seconds to readable format
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const activeConfig = MODE_CONFIG[mode];
  const maxSeconds = activeConfig.minutes * 60;
  const progressRatio = timeLeft / maxSeconds;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      
      {/* Visual countdown workspace card */}
      <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col items-center justify-center text-center">
        
        {/* Toggle Mode selection tab pills */}
        <div className="flex border border-slate-150 p-1 rounded-2xl bg-slate-50/50 mb-8 sm:mb-12 max-w-sm w-full">
          {(Object.keys(MODE_CONFIG) as Mode[]).map((m) => {
            const cfg = MODE_CONFIG[m];
            return (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 text-xs py-2 rounded-xl font-bold transition-all ${
                  mode === m 
                    ? `${cfg.accent} text-white shadow-md` 
                    : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50 cursor-pointer'
                }`}
              >
                {cfg.label}
              </button>
            );
          })}
        </div>

        {/* Circular Ring Timer */}
        <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
          
          {/* Radial ring */}
          <svg className="absolute w-full h-full -rotate-90">
            <circle
              cx="50%"
              cy="50%"
              r="44%"
              className="stroke-slate-100 fill-none"
              strokeWidth="10"
            />
            <motion.circle
              cx="50%"
              cy="50%"
              r="44%"
              className={`fill-none stroke-current ${activeConfig.color}`}
              strokeWidth="10"
              strokeDasharray="276"
              strokeLinecap="round"
              initial={{ strokeDashoffset: 0 }}
              animate={{ strokeDashoffset: 276 * (1 - progressRatio) }}
              transition={{ ease: "easeInOut" }}
            />
          </svg>

          {/* Inner content */}
          <div className="z-10 space-y-1">
            <div className="text-4xl sm:text-5xl font-extrabold font-mono tracking-wider text-slate-800">
              {formatTime(timeLeft)}
            </div>
            <p className="text-xs font-semibold text-slate-400 tracking-wide uppercase">
              {activeConfig.label}
            </p>
            {isActive && (
              <motion.div 
                animate={{ scale: [1, 1.15, 1] }} 
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="inline-block mt-1"
              >
                <span className="w-2 h-2 rounded-full bg-orange-500 inline-block"></span>
              </motion.div>
            )}
          </div>
        </div>

        {/* Play/Pause Control Board */}
        <div className="flex items-center gap-4 mt-8 sm:mt-10">
          <button
            onClick={resetTimer}
            className="p-3 border border-slate-200 hover:bg-slate-50 rounded-xl transition-all cursor-pointer text-slate-500 hover:text-slate-800"
            title="Перезапустити"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={toggleTimer}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-white transition-all shadow-md shadow-orange-100 hover:shadow-orange-200 cursor-pointer ${
              isActive ? 'bg-slate-700 hover:bg-slate-800' : 'bg-orange-500 hover:bg-orange-600'
            }`}
          >
            {isActive ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current pl-1" />}
          </button>

          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              initAudio();
            }}
            className={`p-3 border rounded-xl transition-all cursor-pointer ${
              soundEnabled 
                ? 'bg-amber-50 border-amber-200 text-amber-600' 
                : 'border-slate-200 hover:bg-slate-50 text-slate-500'
            }`}
            title={soundEnabled ? "Вимкнути звуковий зворотний зв’язок" : "Увімкнути звук"}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Therapy sound control deck card */}
      <div className="lg:col-span-5 bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-950 rounded-2xl p-6 sm:p-8 shadow-md text-white flex flex-col justify-between">
        
        <div className="space-y-5">
          <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-300 bg-indigo-500/20 py-1.5 px-3 rounded-full border border-indigo-500/10">
            НАТУРАЛЬНИЙ СИНТЕЗАТОР ШУМІВ
          </span>

          <div className="space-y-2">
            <h3 className="font-bold text-lg sm:text-xl flex items-center gap-2">
              <Music className="w-5 h-5 text-indigo-400" /> Терапія звуком
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Унікальний генератор, що в реальному часі створює заспокійливі хвилі прямо у вашому браузері. Це допомагає приглушити шум навколо та зосередитися на роботі.
            </p>
          </div>

          <div className="space-y-3 pt-3">
            <button
              type="button"
              onClick={() => {
                setSoundEnabled(true);
                setAmbientType('off');
              }}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all text-left cursor-pointer ${
                ambientType === 'off' 
                  ? 'bg-indigo-500/10 border-indigo-500 text-white font-bold' 
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <VolumeX className="w-4.5 h-4.5 text-slate-400" />
                <div>
                  <div className="text-xs font-semibold">Без фонового шуму</div>
                  <div className="text-[10px] text-slate-400 font-medium">Стандартний таймер тиші</div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSoundEnabled(true);
                setAmbientType('alpha');
              }}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all text-left cursor-pointer ${
                ambientType === 'alpha' 
                  ? 'bg-indigo-500/20 border-teal-400 text-white font-bold' 
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Zap className="w-4.5 h-4.5 text-teal-400 animate-pulse" />
                <div>
                  <div className="text-xs font-semibold">Альфа-хвилі концентрації (8 Гц)</div>
                  <div className="text-[10px] text-teal-300 font-medium">Стимулюють глибоке навчання та спокій</div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSoundEnabled(true);
                setAmbientType('brown');
              }}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all text-left cursor-pointer ${
                ambientType === 'brown' 
                  ? 'bg-indigo-500/20 border-orange-400 text-white font-bold' 
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <TreePine className="w-4.5 h-4.5 text-orange-400 animate-bounce" />
                <div>
                  <div className="text-xs font-semibold">Глибокий Броунівський Шум</div>
                  <div className="text-[10px] text-orange-300 font-medium font-sans">Регенерований ефект водоспаду</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 text-[10px] text-slate-400 flex items-center gap-2">
          <Sparkles className="w-4.5 h-4.5 text-amber-500" />
          <span>Порада: щоб активувати звуки, переконайтеся, що гучність вашого пристрою та іконка мікрофону/звуку активовані!</span>
        </div>

      </div>

    </div>
  );
}
