import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Music, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Track } from '../types';

const MOCK_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Cyber Drift',
    artist: 'AI Synth Ensemble',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://picsum.photos/seed/cyber/200/200'
  },
  {
    id: '2',
    title: 'Neon Horizon',
    artist: 'Digital Dreamer',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://picsum.photos/seed/neon/200/200'
  },
  {
    id: '3',
    title: 'Pulse of Tomorrow',
    artist: 'Neural Beats',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://picsum.photos/seed/pulse/200/200'
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = MOCK_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.warn('Audio play failed:', e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % MOCK_TRACKS.length);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + MOCK_TRACKS.length) % MOCK_TRACKS.length);
  };

  const onTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const onEnded = () => {
    handleNext();
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 glass-panel rounded-3xl overflow-hidden relative">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnded}
      />
      
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-neon-pink/10 to-neon-cyan/10 pointer-events-none" />

      <div className="relative z-10 w-full flex flex-col items-center gap-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTrack.id}
            initial={{ opacity: 0, scale: 0.9, rotate: -5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.1, rotate: 5 }}
            className="relative w-48 h-48 rounded-2xl overflow-hidden shadow-2xl neon-border-cyan group"
          >
            <img 
              src={currentTrack.cover} 
              alt={currentTrack.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
            {isPlaying && (
              <div className="absolute bottom-2 right-2 flex gap-1 items-end h-8">
                {[1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ height: ['20%', '100%', '30%', '80%', '20%'] }}
                    transition={{ duration: 0.6 + i * 0.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-1 bg-neon-cyan"
                  />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="text-center space-y-1">
          <h2 className="text-2xl font-display font-bold text-white tracking-wider neon-text-cyan">
            {currentTrack.title}
          </h2>
          <p className="text-neutral-400 font-mono text-sm uppercase tracking-widest flex items-center justify-center gap-2">
            <Music size={14} className="text-neon-pink" />
            {currentTrack.artist}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden relative">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-neon-cyan neon-border-cyan shadow-sm"
            style={{ width: `${progress}%` }}
            transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
          />
        </div>

        <div className="flex items-center gap-8">
          <button 
            onClick={handlePrev}
            className="p-3 text-neutral-400 hover:text-white transition-colors hover:scale-110 active:scale-95"
          >
            <SkipBack size={28} />
          </button>
          
          <button 
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-neon-pink flex items-center justify-center text-white neon-border-pink hover:scale-110 active:scale-95 transition-transform"
          >
            {isPlaying ? <Pause size={32} /> : <Play size={32} fill="currentColor" className="ml-1" />}
          </button>

          <button 
            onClick={handleNext}
            className="p-3 text-neutral-400 hover:text-white transition-colors hover:scale-110 active:scale-95"
          >
            <SkipForward size={28} />
          </button>
        </div>

        <div className="flex items-center gap-4 text-neutral-500 w-full pt-4">
          <Volume2 size={16} />
          <div className="flex-1 h-1 bg-neutral-800 rounded-full overflow-hidden">
            <div className="w-2/3 h-full bg-neutral-400" />
          </div>
        </div>
      </div>
    </div>
  );
}
