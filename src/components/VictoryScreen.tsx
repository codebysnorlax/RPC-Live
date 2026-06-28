import { useEffect, useRef } from 'react';
import { EntityType } from '../core/types';
import { TYPE_COLORS, SVG_ASSETS } from '../core/assets';
import gsap from 'gsap';
import { SplittingText } from './ui/SplittingText';
import { RippleButton } from './ui/RippleButton';

interface Props {
  winner: EntityType | null;
  bet: EntityType | null;
  duration?: number;
  onRestart: () => void;
  theme: 'light' | 'dark';
}

const formatTime = (seconds?: number) => {
  if (seconds === undefined) return '00:00';
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

const CROWN_SVG = `
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/>
</svg>
`;

export function VictoryScreen({ winner, bet, duration, onRestart, theme }: Props) {
  const isLight = theme === 'light';
  const containerRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const entityRef = useRef<HTMLDivElement>(null);
  const textContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (winner && containerRef.current && iconRef.current && entityRef.current && textContainerRef.current) {
      const tl = gsap.timeline();
      
      tl.fromTo(containerRef.current, 
        { opacity: 0, backdropFilter: 'blur(0px)' },
        { opacity: 1, backdropFilter: 'blur(8px)', duration: 0.8, ease: 'power2.out' }
      )
      .fromTo(entityRef.current,
        { scale: 0, rotation: 180 },
        { scale: 1, rotation: 0, duration: 1, ease: 'elastic.out(1, 0.5)' },
        "-=0.6"
      )
      .fromTo(iconRef.current,
        { scale: 0, rotation: -45, y: 50 },
        { scale: 1, rotation: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.5)' },
        "-=0.6"
      )
      .fromTo(textContainerRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' },
        "-=0.6"
      );
    }
  }, [winner]);

  if (!winner) return null;
  
  const color = TYPE_COLORS[winner];
  const name = winner.toUpperCase();
  const wonBet = bet === winner;

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 z-40 flex flex-col overflow-y-auto pointer-events-auto transition-colors"
      style={{
        background: isLight 
          ? 'radial-gradient(circle at center, transparent 15%, rgba(15,81,50,0.6) 60%)' 
          : 'radial-gradient(circle at center, transparent 15%, rgba(0,0,0,0.6) 60%)'
      }}
    >
      
      <div className="flex-1 flex flex-col items-center justify-center p-4 min-h-[300px]">
        <div className="relative flex flex-col items-center justify-center">
          <div ref={iconRef} className="absolute -top-16 md:-top-24 w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 text-yellow-500 drop-shadow-[0_0_20px_rgba(234,179,8,0.5)] [&>svg]:w-full [&>svg]:h-full">
            <div dangerouslySetInnerHTML={{ __html: CROWN_SVG }} className="w-full h-full" />
          </div>
          <div 
            ref={entityRef}
            className="w-40 h-40 sm:w-48 sm:h-48 md:w-80 md:h-80 drop-shadow-2xl [&>svg]:w-full [&>svg]:h-full"
            style={{ color }}
            dangerouslySetInnerHTML={{ __html: SVG_ASSETS[winner] }}
          />
        </div>
      </div>

      <div ref={textContainerRef} className="flex flex-col items-center gap-6 sm:gap-8 text-center px-4 pb-8 sm:pb-12 z-20 shrink-0">
        {bet && (
          <div className="text-2xl md:text-4xl font-black tracking-widest uppercase flex flex-col items-center gap-4">
            <div className="text-sm md:text-base tracking-[0.3em] font-bold text-zinc-300 overflow-hidden">
              <SplittingText text="YOUR BET" type="words" />
            </div>
            <div className={`overflow-hidden ${wonBet ? "text-green-500 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" : "text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]"}`}>
              <SplittingText text={wonBet ? "VICTORY" : "DEFEATED"} delay={0.2} />
            </div>
          </div>
        )}

        {duration !== undefined && (
          <div className="text-xs md:text-sm font-bold tracking-[0.2em] text-white/50 uppercase mt-2">
            Time Taken: {formatTime(duration)}
          </div>
        )}

        <RippleButton 
          onClick={onRestart}
          rippleColor={isLight ? "bg-black/10" : "bg-white/10"}
          className={`mt-4 px-10 py-4 rounded-full text-sm font-bold tracking-widest transition-colors border shadow-xl hover:shadow-2xl overflow-hidden
            ${isLight 
              ? 'bg-white text-zinc-900 border-zinc-200 hover:border-zinc-300' 
              : 'bg-zinc-900 text-white border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800'
            }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" fillRule="evenodd"></path></svg>
          <SplittingText text="PLAY AGAIN" type="words" delay={0.4} />
        </RippleButton>
      </div>

    </div>
  );
}
