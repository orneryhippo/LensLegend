import React, { useEffect, useState, useRef } from 'react';
import { LandmarkInfo } from '../types';

interface ARViewProps {
  image: string; // base64
  landmarkInfo: LandmarkInfo;
  audioBuffer: AudioBuffer | null;
  onReset: () => void;
}

const ARView: React.FC<ARViewProps> = ({ image, landmarkInfo, audioBuffer, onReset }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const [startedAt, setStartedAt] = useState<number>(0);
  const [pausedAt, setPausedAt] = useState<number>(0);

  useEffect(() => {
    // Auto-play on mount
    if (audioBuffer) {
      playAudio();
    }
    return () => stopAudio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioBuffer]);

  const playAudio = () => {
    if (!audioBuffer) return;

    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const ctx = audioContextRef.current;

    // Create a new source each time
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    
    // Calculate start time based on pause
    const offset = pausedAt % audioBuffer.duration;
    source.start(0, offset);
    
    sourceRef.current = source;
    setIsPlaying(true);
    setStartedAt(ctx.currentTime - offset);

    source.onended = () => {
        // If it ended naturally (not stopped by us)
        if (ctx.currentTime - startedAt >= audioBuffer.duration) {
            setIsPlaying(false);
            setPausedAt(0);
        }
    };
  };

  const pauseAudio = () => {
    if (sourceRef.current && audioContextRef.current) {
      sourceRef.current.stop();
      setPausedAt(audioContextRef.current.currentTime - startedAt);
      setIsPlaying(false);
    }
  };

  const stopAudio = () => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
      } catch (e) {
        // Ignore if already stopped
      }
    }
    setIsPlaying(false);
    setPausedAt(0);
  };

  const toggleAudio = () => {
    if (isPlaying) pauseAudio();
    else playAudio();
  };

  return (
    <div className="relative h-screen w-full bg-black overflow-hidden">
      {/* Background Image (The "AR" World) */}
      <img 
        src={`data:image/jpeg;base64,${image}`} 
        alt="Captured Landmark" 
        className="absolute inset-0 w-full h-full object-cover opacity-80"
      />
      
      {/* Top Gradient for readability */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />

      {/* Header */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
        <button 
            onClick={onReset}
            className="bg-black/40 backdrop-blur-md border border-white/20 text-white rounded-full p-2 hover:bg-black/60 transition"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
        </button>
        <span className="text-white/80 font-semibold tracking-wider text-xs uppercase bg-black/40 backdrop-blur px-3 py-1 rounded-full border border-white/10">
          AR Mode
        </span>
      </div>

      {/* Main Info Card (Bottom Sheet Style) */}
      <div className="absolute bottom-0 left-0 w-full z-20">
        <div className="mx-4 mb-6 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl animate-slide-up">
          
          <div className="flex justify-between items-start mb-4">
            <div>
               <h2 className="text-3xl font-bold text-white mb-1 drop-shadow-md">{landmarkInfo.name}</h2>
               <div className="h-1 w-12 bg-blue-500 rounded-full"></div>
            </div>
            
            {/* Audio Control */}
            <button 
                onClick={toggleAudio}
                className="flex items-center justify-center h-12 w-12 rounded-full bg-white text-black shadow-lg hover:scale-105 transition active:scale-95"
            >
                {isPlaying ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                )}
            </button>
          </div>

          <div className="prose prose-invert prose-sm max-h-48 overflow-y-auto pr-2 mb-4">
             <p className="leading-relaxed text-gray-200">
                {landmarkInfo.description}
             </p>
          </div>

          {/* Sources */}
          {landmarkInfo.sources.length > 0 && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-xs text-gray-400 mb-2 font-semibold">SOURCES</p>
              <div className="flex flex-wrap gap-2">
                {landmarkInfo.sources.slice(0, 3).map((source, idx) => (
                    <a 
                        key={idx} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1 rounded-full text-blue-200 truncate max-w-[120px]"
                    >
                        {source.title || new URL(source.uri).hostname}
                    </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ARView;