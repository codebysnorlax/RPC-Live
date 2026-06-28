import { useState, useEffect } from 'react';
import { GameSettings } from '../core/types';
import { X, Minus, Plus, Twitter, Linkedin, Mail, Github, Instagram, BookOpen, Maximize2, Minimize2, Download } from 'lucide-react';
import ElasticSlider from './ui/ElasticSlider';
import { motion, AnimatePresence } from 'motion/react';
import { SplittingText } from './ui/SplittingText';

interface Props {
  settings: GameSettings;
  onChange: (settings: Partial<GameSettings>) => void;
  onClose: () => void;
  canInstall?: boolean;
  onInstall?: () => void;
}

export function ControlPanel({ settings, onChange, onClose, canInstall, onInstall }: Props) {
  const isLight = settings.theme === 'light';

  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const tabs = [
    { id: 'physics', label: 'Phy' },
    { id: 'gameplay', label: 'Game' },
    { id: 'visuals', label: 'Vis' },
    { id: 'audio', label: 'Aud' },
    { id: 'info', label: 'Info' },
  ] as const;

  type TabId = typeof tabs[number]['id'];
  const [activeTab, setActiveTab] = useState<TabId>('physics');

  return (
    <div 
      className="w-[calc(100vw-32px)] sm:w-[360px] h-[72vh] sm:h-[580px] max-h-[85vh] flex flex-col rounded-3xl shadow-lg overflow-hidden transition-all duration-300 bg-black/10 backdrop-blur-sm border border-white/20"
    >
      <div className="p-4 pb-2 flex justify-between items-center border-b border-white/10">
        <div className="flex items-center gap-4">
          <h2 className="text-sm font-black tracking-widest uppercase pl-2 text-white">Settings</h2>
          <button 
            onClick={() => {
              const event = new CustomEvent('reset-simulation');
              window.dispatchEvent(event);
              onClose();
            }}
            className="cursor-pointer px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all shadow-sm bg-red-500/20 hover:bg-red-500/30 text-red-100 border border-red-500/30"
          >
            Reset
          </button>
        </div>
        <button onClick={onClose} className="cursor-pointer p-1.5 rounded-full transition-colors text-white/70 hover:text-white hover:bg-white/10">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 py-2">
        <div className="p-1 rounded-full flex gap-1 bg-black/20 border border-white/10">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="cursor-pointer relative flex-1 py-1.5 text-[10px] sm:text-xs font-black uppercase tracking-widest transition-colors duration-200 outline-none select-none rounded-full"
              >
                {isActive && (
                  <motion.div
                    layoutId="activeControlTab"
                    className="absolute inset-0 rounded-full shadow-sm bg-white/20 border border-white/10"
                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                  />
                )}
                <span className={`relative z-10 block text-center transition-colors duration-200 ${
                  isActive 
                    ? 'text-white'
                    : 'text-white/50 hover:text-white/80'
                }`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-thin">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="space-y-5"
          >
            {activeTab === 'physics' && (
              <>
                <Slider isLight={isLight} label="Simulation Speed" description="Overall speed multiplier" value={settings.timeScale} min={0.1} max={5} step={0.1} onChange={v => onChange({ timeScale: v })} />
                <Slider isLight={isLight} label="Entity Size" description="Physical radius" value={settings.size} min={10} max={32} step={1} onChange={v => onChange({ size: v })} />
                <Slider isLight={isLight} label="Bounciness" description="Wall impact momentum bounce" value={settings.restitution} min={0} max={2} step={0.1} onChange={v => onChange({ restitution: v })} />
                <Slider isLight={isLight} label="Friction" description="Surface friction factor" value={settings.friction} min={0} max={1} step={0.05} onChange={v => onChange({ friction: v })} />
                <Slider isLight={isLight} label="Gravity" description="Vertical pull force vector" value={settings.gravity} min={-2} max={2} step={0.1} onChange={v => onChange({ gravity: v })} />
              </>
            )}

            {activeTab === 'gameplay' && (
              <>
                <Toggle isLight={isLight} label="Enable Conversions" description="Species convert defeated targets" checked={settings.enableConversions} onChange={v => onChange({ enableConversions: v })} />
                <Toggle isLight={isLight} label="Combo Chains" description="Explosive conversion blast rings" checked={settings.comboChains} onChange={v => onChange({ comboChains: v })} />
                <Slider isLight={isLight} label="Delay (ms)" description="Combat cooldown between matches" value={settings.conversionDelay} min={0} max={1000} step={10} onChange={v => onChange({ conversionDelay: v })} />
                <Slider isLight={isLight} label="Mutation (%)" description="Respawn mutation chance factor" value={settings.mutationChance} min={0} max={100} step={1} onChange={v => onChange({ mutationChance: v })} />
                <Slider isLight={isLight} label="Vortex Pull" description="Central black-hole force pull strength" value={settings.vortexPull} min={0} max={5} step={0.5} onChange={v => onChange({ vortexPull: v })} />
                <Toggle isLight={isLight} label="Boundary Wrap" description="Wrap around screen edges instead of bounce" checked={settings.boundaryWrap} onChange={v => onChange({ boundaryWrap: v })} />
              </>
            )}

            {activeTab === 'visuals' && (
              <>
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest block text-white/70">Theme</span>
                  <div className="flex gap-2">
                    {(['dark', 'light'] as const).map(t => (
                      <button
                        key={t}
                        onClick={() => onChange({ theme: t })}
                        className={`cursor-pointer flex-1 py-1.5 text-xs font-bold uppercase tracking-widest rounded-lg transition-colors ${
                          settings.theme === t 
                            ? 'bg-white/20 text-white'
                            : 'bg-black/20 text-white/70 hover:bg-black/40 hover:text-white'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fullscreen toggle */}
                <div className="flex justify-between items-center cursor-pointer group" onClick={toggleFullscreen}>
                  <div className="flex flex-col gap-1 max-w-[70%]">
                    <span className="text-xs font-bold uppercase tracking-wider transition-colors text-white">
                      Fullscreen
                    </span>
                    <span className="text-[11px] font-medium leading-relaxed text-white/70">
                      {isFullscreen ? 'Press Esc or toggle to exit' : 'Expand to fill the entire display'}
                    </span>
                  </div>
                  <div className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${isFullscreen ? 'bg-white/40' : 'bg-white/10'}`}>
                    <div className={`absolute top-1 w-3 h-3 rounded-full transition-transform ${isFullscreen ? 'translate-x-6' : 'translate-x-1'} bg-white`} />
                  </div>
                </div>

                <Toggle isLight={isLight} label="Collision Rings" description="Impact rings on collision hits" checked={settings.showCollisionEffects} onChange={v => onChange({ showCollisionEffects: v })} />
                <Toggle isLight={isLight} label="Trails" description="Tail drag behind fast units" checked={settings.showTrails} onChange={v => onChange({ showTrails: v })} />
                {settings.showTrails && (
                  <Slider isLight={isLight} label="Trail Length" description="Opacity persistence" value={settings.trailLength} min={0} max={0.99} step={0.01} onChange={v => onChange({ trailLength: v })} />
                )}
                <Toggle isLight={isLight} label="Neural Net Lines" description="Join same species with aesthetic link lines" checked={settings.showNetwork} onChange={v => onChange({ showNetwork: v })} />
              </>
            )}

            {activeTab === 'audio' && (
              <>
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest block text-white/70">Sound Theme</span>
                  <div className="flex gap-2">
                    {(['arcade', 'smooth', 'calm'] as const).map(t => (
                      <button
                        key={t}
                        onClick={() => onChange({ soundTheme: t })}
                        className={`cursor-pointer flex-1 py-1.5 text-xs font-bold uppercase tracking-widest rounded-lg transition-colors ${
                          settings.soundTheme === t 
                            ? 'bg-white/20 text-white'
                            : 'bg-black/20 text-white/70 hover:bg-black/40 hover:text-white'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <Toggle isLight={isLight} label="Master Audio" description="Control sound effects for collisions and gameplay events" checked={settings.soundEnabled} onChange={v => onChange({ soundEnabled: v })} />
                {settings.soundEnabled && (
                  <Slider isLight={isLight} label="Master Volume" description="Global audio volume level" value={settings.soundVolume} min={0} max={1} step={0.05} onChange={v => onChange({ soundVolume: v })} />
                )}
              </>
            )}

            {activeTab === 'info' && (
              <div className="flex flex-col items-center justify-center pt-2 pb-2 space-y-4">
                <div className="flex flex-col items-center gap-2">
                  <img src="https://github.com/codebysnorlax.png" alt="codebysnorlax" className={`w-14 h-14 rounded-full border-2 shadow-lg ${isLight ? 'border-zinc-200' : 'border-zinc-800'}`} />
                  <div className="text-center">
                    <h3 className="text-sm font-black tracking-widest uppercase text-white">Ravi Ranjan Sharma</h3>
                    <p className="text-[10px] uppercase font-bold tracking-wider text-white/70">@codebysnorlax</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <a href="https://x.com/codebysnorlax" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full transition-colors text-white/70 hover:text-white hover:bg-white/10">
                    <Twitter className="w-4 h-4" />
                  </a>
                  <a href="https://linkedin.com/in/codebysnorlax" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full transition-colors text-white/70 hover:text-white hover:bg-white/10">
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a href="mailto:codebysnorlax@gmail.com" className="p-2 rounded-full transition-colors text-white/70 hover:text-white hover:bg-white/10">
                    <Mail className="w-4 h-4" />
                  </a>
                  <a href="https://github.com/codebysnorlax" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full transition-colors text-white/70 hover:text-white hover:bg-white/10">
                    <Github className="w-4 h-4" />
                  </a>
                  <a href="https://instagram.com/nr_snorlax" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full transition-colors text-white/70 hover:text-white hover:bg-white/10">
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a href="https://codebysnorlax.hashnode.dev/learning-journey" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full transition-colors text-white/70 hover:text-white hover:bg-white/10">
                    <BookOpen className="w-4 h-4" />
                  </a>
                </div>
                
                <div className="text-center text-[10.5px] leading-[1.6] max-w-[320px] px-2 text-white/80">
                  <SplittingText 
                    text="I'm a tech enthusiast who loves turning ideas into code—sometimes to solve real-world problems, and sometimes just because building things is fun. I'm passionate about creating innovative projects, exploring new technologies, and continuously learning along the way. Linux is my daily driver, and I enjoy experimenting with open-source tools, automating tasks, and diving into anything that sparks my curiosity. Whether it's a practical application, a random weekend project, or an idea that simply sounds cool, I'm always excited to build, break, learn, and improve." 
                    type="words" 
                    delay={0}
                    stagger={0.02}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                  />
                </div>

                {canInstall && (
                  <button 
                    onClick={onInstall}
                    className="mt-4 flex items-center gap-2 px-6 py-2.5 rounded-full font-bold uppercase tracking-widest text-xs transition-all shadow-lg bg-green-500 hover:bg-green-400 text-green-950"
                  >
                    <Download className="w-4 h-4" />
                    Install App
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Slider({ label, description, value, min, max, step, onChange, isLight }: { label: string, description?: string, value: number, min: number, max: number, step: number, onChange: (v: number) => void, isLight?: boolean }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-1">
        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
          <span className="text-white/90">{label}</span>
          <span className="font-mono text-white">{value.toFixed(step < 1 ? 2 : 0)}</span>
        </div>
        {description && <span className="text-[11px] font-medium leading-relaxed text-white/70">{description}</span>}
      </div>
      <div className="pt-2">
        <ElasticSlider
          defaultValue={value}
          startingValue={min}
          maxValue={max}
          isStepped={true}
          stepSize={step}
          leftIcon={<Minus className="w-3 h-3 text-white/50" />}
          rightIcon={<Plus className="w-3 h-3 text-white/50" />}
          onChange={onChange}
          isLight={isLight}
        />
      </div>
    </div>
  );
}

function Toggle({ label, description, checked, onChange, isLight }: { label: string, description?: string, checked: boolean, onChange: (v: boolean) => void, isLight?: boolean }) {
  return (
    <div className="flex justify-between items-center cursor-pointer group" onClick={() => onChange(!checked)}>
      <div className="flex flex-col gap-1 max-w-[70%]">
        <span className="text-xs font-bold uppercase tracking-wider transition-colors text-white">{label}</span>
        {description && <span className="text-[11px] font-medium leading-relaxed text-white/70">{description}</span>}
      </div>
      <div className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${checked ? 'bg-white/40' : 'bg-white/10'}`}>
        <div className={`absolute top-1 w-3 h-3 rounded-full transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'} bg-white`} />
      </div>
    </div>
  );
}
