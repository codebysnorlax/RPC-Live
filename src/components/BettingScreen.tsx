import { useState } from 'react';
import { EntityType } from '../core/types';
import { TYPE_COLORS, SVG_ASSETS } from '../core/assets';
import ElasticSlider from './ui/ElasticSlider';
import { Minus, Plus } from 'lucide-react';
import { SplittingText } from './ui/SplittingText';
import { RippleButton } from './ui/RippleButton';

interface Props {
  onStart: (bet: EntityType | null, initialCounts: { rock: number, paper: number, scissors: number }, speed: number) => void;
  theme: 'light' | 'dark';
}

export function BettingScreen({ onStart, theme }: Props) {
  const isLight = theme === 'light';
  const [selected, setSelected] = useState<EntityType | null>(null);
  const [speed, setSpeed] = useState<number>(0.6); // Default Moderate
  const [counts, setCounts] = useState(() => {
    if (typeof window !== 'undefined') {
      const area = window.innerWidth * window.innerHeight;
      // Smart scaling: roughly 1 entity per 40,000 pixels of area, clamped between 8 and 35 per type.
      const val = Math.max(8, Math.min(35, Math.floor(area / 40000)));
      return { rock: val, paper: val, scissors: val };
    }
    return { rock: 30, paper: 30, scissors: 30 };
  });

  const handleStart = () => {
    onStart(selected, counts, speed);
  };

  return (
    <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto py-12 px-4 backdrop-blur-md pointer-events-auto betting-content ${isLight ? 'bg-[#0f5132]/40' : 'bg-[#0a0a0a]/90'}`}>
      <div className="mb-8 md:mb-12 text-center flex flex-col items-center">
        <div className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter mb-2 md:mb-4 text-zinc-100 uppercase overflow-hidden">
          <SplittingText text="Place Your Bet" />
        </div>
        <div className="text-xs sm:text-sm tracking-widest uppercase text-zinc-400 overflow-hidden">
          <SplittingText text="Who will dominate the equilibrium?" type="words" delay={0.3} />
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-6 sm:gap-8 md:gap-12 mb-8 md:mb-16">
        {(['rock', 'paper', 'scissors'] as EntityType[]).map((type) => {
          const isSelected = selected === type;
          const color = TYPE_COLORS[type];
          return (
            <RippleButton
              key={type}
              onClick={() => setSelected(type)}
              rippleColor={isLight ? "bg-black/10" : "bg-white/10"}
              className={`relative group flex items-center justify-center rounded-full transition-all duration-300 border outline-none
                w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32
                ${isSelected 
                  ? 'border-white/80 bg-white/20 shadow-2xl' 
                  : isLight 
                    ? 'border-white/40 bg-white/20 hover:bg-white/30 shadow-[0_8px_32px_rgba(0,0,0,0.05)]' 
                    : 'border-white/10 bg-white/5 hover:bg-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.15)]'
                }
              `}
              style={{
                borderColor: isSelected ? color : undefined,
                boxShadow: isSelected ? `0 0 35px ${color}88, inset 0 0 15px ${color}44` : undefined,
              }}
              whileHover={isSelected ? { scale: 1.1 } : { scale: 1.05 }}
              whileTap={isSelected ? { scale: 1.05 } : { scale: 0.98 }}
              animate={isSelected ? { scale: 1.1 } : { scale: 1 }}
            >
              <div 
                className="w-11 h-11 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center transition-transform duration-300 group-hover:rotate-12 [&>svg]:w-full [&>svg]:h-full"
                dangerouslySetInnerHTML={{ __html: SVG_ASSETS[type] }}
              />
            </RippleButton>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-6 mb-12 w-full max-w-md px-6">
        <div className="w-full flex justify-between items-center gap-4 text-xs font-bold uppercase tracking-widest text-white drop-shadow-md">
          <span>Population: {counts.rock + counts.paper + counts.scissors}</span>
        </div>
        <div className="w-full pt-2">
          <ElasticSlider
            defaultValue={counts.rock}
            startingValue={5}
            maxValue={60}
            isStepped={true}
            stepSize={1}
            leftIcon={<Minus className={`w-4 h-4 ${isLight ? 'text-white/70' : 'text-zinc-500'}`} />}
            rightIcon={<Plus className={`w-4 h-4 ${isLight ? 'text-white/70' : 'text-zinc-500'}`} />}
            onChange={(val) => setCounts({ rock: val, paper: val, scissors: val })}
            isLight={isLight}
          />
        </div>
        
        <div className="w-full flex flex-col gap-3 mt-4">
          <span className="text-xs font-bold uppercase tracking-widest text-white drop-shadow-md text-center">Simulation Speed</span>
          <div className="flex gap-2">
            {[
              { label: 'Slow', value: 0.2 },
              { label: 'Moderate', value: 0.6 },
              { label: 'Fast', value: 1.2 }
            ].map((option) => (
              <button
                key={option.label}
                onClick={() => setSpeed(option.value)}
                className={`cursor-pointer flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-colors border ${
                  speed === option.value 
                    ? 'border-white bg-white/20 text-white shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
                    : isLight 
                      ? 'border-white/40 bg-white/10 text-white hover:bg-white/30' 
                      : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <RippleButton
        onClick={handleStart}
        rippleColor={isLight ? "bg-black/10" : "bg-white/10"}
        className={`px-12 py-4 rounded-full font-black tracking-widest uppercase text-sm hover:scale-[1.02] active:scale-[0.98] transition-colors overflow-hidden
          ${isLight 
            ? 'bg-white text-zinc-900 shadow-[0_8px_32px_rgba(0,0,0,0.08)] border border-zinc-200 hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)] hover:border-zinc-300' 
            : 'bg-zinc-100 text-zinc-950 shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:shadow-[0_0_60px_rgba(255,255,255,0.2)] hover:bg-white'}
        `}
      >
        <SplittingText text="START SIMULATION" type="words" delay={0.1} />
      </RippleButton>
    </div>
  );
}
