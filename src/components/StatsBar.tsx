import { Stats } from '../lib/types';
import { TYPE_COLORS } from '../lib/assets';

export function StatsBar({ stats, theme }: { stats: Stats, theme: 'light' | 'dark' }) {
  const isLight = theme === 'light';
  return (
    <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-10 flex pointer-events-auto">
      <div className={`${isLight ? 'bg-black/20 border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.1)] text-white' : 'bg-zinc-900/90 border-zinc-800/50 shadow-2xl text-white'} backdrop-blur-xl border text-xs rounded-full px-3 md:px-4 py-1.5 md:py-2 flex items-center gap-2 md:gap-4`}>
        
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
          <span className={`text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-white/80' : 'text-zinc-400'}`}>Total</span>
          <span className="font-mono font-semibold drop-shadow-sm">{stats.total}</span>
        </div>
      </div>
    </div>
  );
}
