import { Music, Gamepad2, Layers } from 'lucide-react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <main className="min-h-screen w-full relative overflow-hidden flex flex-col items-center bg-[radial-gradient(circle_at_50%_0%,#1a1a2e_0%,#0a0a0d_100%)]">
      {/* Decorative Scanlines */}
      <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.03]" 
           style={{ backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 4px, 3px 100%' }} />
      
      {/* Decorative Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-pink/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-cyan/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header Bar */}
      <header className="w-full h-16 border-b border-white/5 backdrop-blur-md flex items-center justify-between px-8 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-neon-pink rounded flex items-center justify-center shadow-[0_0_15px_rgba(255,0,255,0.4)]">
            <Layers size={18} className="text-white" />
          </div>
          <h1 className="font-display font-bold text-xl tracking-[0.2em] uppercase bg-gradient-to-r from-neon-pink to-neon-cyan bg-clip-text text-transparent">
            NEON SYNTH console
          </h1>
        </div>
        
        <div className="flex items-center gap-6 font-mono text-xs uppercase tracking-widest text-neutral-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse shadow-[0_0_8px_#39ff14]" />
            System Live
          </div>
          <div className="hidden md:block">u-id: ais_2026_x</div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 w-full max-w-[1400px] mx-auto p-4 md:p-8 flex flex-col lg:grid lg:grid-cols-[1fr_400px] gap-8 items-start relative z-30 overflow-y-auto">
        
        {/* Game Section (Center) */}
        <section className="w-full flex flex-col gap-6">
          <div className="flex items-center gap-4 border-b border-white/10 pb-4">
            <div className="p-2 bg-neon-cyan/10 rounded text-neon-cyan neon-border-cyan border">
              <Gamepad2 size={24} />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg uppercase tracking-wider text-white">Hyper-Snake Engine</h2>
              <p className="font-mono text-[10px] text-neutral-500 uppercase tracking-widest">Version 4.0 // High Performance Mode</p>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center bg-black/20 rounded-3xl p-4 min-h-[500px]">
             <SnakeGame />
          </div>
        </section>

        {/* Music Section (Sidebar) */}
        <aside className="w-full lg:sticky lg:top-8 flex flex-col gap-6">
          <div className="flex items-center gap-4 border-b border-white/10 pb-4">
            <div className="p-2 bg-neon-pink/10 rounded text-neon-pink neon-border-pink border">
              <Music size={24} />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg uppercase tracking-wider text-white">Synthwave Deck</h2>
              <p className="font-mono text-[10px] text-neutral-500 uppercase tracking-widest">3 AI-Generated Master Tracks</p>
            </div>
          </div>
          <div className="h-[500px]">
            <MusicPlayer />
          </div>
          
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="font-mono text-xs font-bold text-neutral-400 uppercase tracking-widest">Operation Guide</h3>
            <ul className="space-y-3">
              {[
                { label: 'Movement', keys: 'WASD / Arrows' },
                { label: 'Pause/Start', keys: 'Spacebar' },
                { label: 'Volume', keys: 'Dynamic Mix' }
              ].map((item, i) => (
                <li key={i} className="flex justify-between items-center text-[11px] font-mono">
                  <span className="text-neutral-500 uppercase">{item.label}</span>
                  <span className="text-neon-cyan">{item.keys}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
        
      </div>

      <footer className="w-full py-4 px-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 z-40 bg-black/40">
        <div className="text-[10px] font-mono text-neutral-600 uppercase tracking-[0.3em]">
          © 2026 AI Studio Build // Experimental Division
        </div>
        <div className="flex gap-4">
          <div className="text-[10px] font-mono text-neutral-600 uppercase tracking-[0.3em] flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-neon-pink rounded-full" /> Signal: Optimal
          </div>
          <div className="text-[10px] font-mono text-neutral-600 uppercase tracking-[0.3em] flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-neon-cyan rounded-full" /> Latency: 4ms
          </div>
        </div>
      </footer>
    </main>
  );
}

