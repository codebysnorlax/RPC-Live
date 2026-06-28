import { motion, AnimatePresence, HTMLMotionProps } from 'motion/react';
import React, { useState, MouseEvent } from 'react';

export interface RippleButtonProps extends HTMLMotionProps<"button"> {
  rippleColor?: string;
}

export function RippleButton({
  children,
  className = "",
  onClick,
  rippleColor = "bg-white/30",
  ...props
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number; size: number }[]>([]);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const size = Math.max(rect.width, rect.height);
    setRipples((prev) => [...prev, { x, y, id: Date.now(), size }]);
    onClick?.(e);
  };

  return (
    <motion.button
      className={`relative overflow-hidden cursor-pointer ${className}`}
      onClick={handleClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2 h-full w-full pointer-events-none">
        {children}
      </span>
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.id}
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale: 2.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            onAnimationComplete={() => {
              setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
            }}
            className={`absolute rounded-full pointer-events-none z-0 ${rippleColor}`}
            style={{
              left: ripple.x,
              top: ripple.y,
              width: ripple.size,
              height: ripple.size,
              marginLeft: -ripple.size / 2,
              marginTop: -ripple.size / 2,
            }}
          />
        ))}
      </AnimatePresence>
    </motion.button>
  );
}
