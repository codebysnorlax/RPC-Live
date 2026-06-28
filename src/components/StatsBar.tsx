import { Stats } from '../core/types';
import { TYPE_COLORS } from '../core/assets';
import { Clock } from 'lucide-react';

const formatTime = (seconds?: number) => {
  if (seconds === undefined) return '00:00';
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

export function StatsBar({ stats, theme }: { stats: Stats, theme: 'light' | 'dark' }) {
  const isLight = theme === 'light';
  return (
    <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-10 flex pointer-events-auto">
      <div className={`${isLight ? 'bg-black/5 border-white/10 shadow-sm' : 'bg-black/20 border-white/5 shadow-md'} text-white backdrop-blur-md border text-xs rounded-full px-3 md:px-4 py-1.5 md:py-2 flex items-center gap-2 md:gap-4`}>
        
        <div className="flex items-center gap-1.5 md:gap-2">
          <span className="w-2 h-2 rounded-full shadow-sm" style={{backgroundColor: TYPE_COLORS.rock}} />
          <span className="font-mono font-semibold drop-shadow-sm">{stats.rock}</span>
        </div>
        
        <div className={`flex items-center gap-1.5 md:gap-2 border-l ${isLight ? 'border-white/20' : 'border-zinc-800'} pl-2 md:pl-4`}>
          <span className="w-2 h-2 rounded-full shadow-sm" style={{backgroundColor: TYPE_COLORS.paper}} />
          <span className="font-mono font-semibold drop-shadow-sm">{stats.paper}</span>
        </div>
        
        <div className={`flex items-center gap-1.5 md:gap-2 border-l ${isLight ? 'border-white/20' : 'border-zinc-800'} pl-2 md:pl-4`}>
          <span className="w-2 h-2 rounded-full shadow-sm" style={{backgroundColor: TYPE_COLORS.scissors}} />
          <span className="font-mono font-semibold drop-shadow-sm">{stats.scissors}</span>
        </div>

        <div className={`hidden md:flex items-center gap-2 border-l ${isLight ? 'border-white/20' : 'border-zinc-800'} pl-4`}>
          <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">Total</span>
          <span className="font-mono font-semibold drop-shadow-sm">{stats.total}</span>
        </div>

        <div className={`flex items-center gap-1.5 md:gap-2 border-l ${isLight ? 'border-white/20' : 'border-zinc-800'} pl-2 md:pl-4`}>
          <Clock className="w-3 h-3 text-white/70" />
          <span className="font-mono font-semibold drop-shadow-sm">{formatTime(stats.duration)}</span>
        </div>
      </div>
    </div>
  );
}
