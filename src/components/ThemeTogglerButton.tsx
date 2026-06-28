import { motion, AnimatePresence } from 'motion/react';
import { Sun, Moon } from 'lucide-react';
import { GameSettings } from '../core/types';
import { RippleButton } from './ui/RippleButton';

interface Props {
  theme: 'light' | 'dark';
  onChange: (theme: 'light' | 'dark') => void;
}

export function ThemeTogglerButton({ theme, onChange }: Props) {
  const isLight = theme === 'light';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed top-4 left-4 sm:top-6 sm:left-6 z-[60]"
    >
      <RippleButton
        onClick={() => onChange(isLight ? 'dark' : 'light')}
        rippleColor={isLight ? "bg-black/10" : "bg-white/10"}
        className={`p-3 rounded-full backdrop-blur-md shadow-lg border transition-colors ${
          isLight 
            ? 'bg-white/70 hover:bg-white/90 text-zinc-600 hover:text-zinc-900 border-white/50' 
            : 'bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-white border-zinc-800'
        }`}
        title="Toggle Theme"
      >
        <div className="relative w-5 h-5 flex items-center justify-center">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={theme}
              initial={{ y: 20, opacity: 0, rotate: -90 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              exit={{ y: -20, opacity: 0, rotate: 90 }}
              transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 20 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              {isLight ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </motion.div>
          </AnimatePresence>
        </div>
      </RippleButton>
    </motion.div>
  );
}
