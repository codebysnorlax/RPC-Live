import { motion, HTMLMotionProps } from "motion/react";
import React, { useMemo } from "react";

export interface SplittingTextProps extends HTMLMotionProps<"div"> {
  text: string;
  type?: "chars" | "words" | "lines";
  delay?: number;
  disableAnimation?: boolean;
  stagger?: number;
  initial?: any;
  animate?: any;
  transition?: any;
  inView?: boolean;
  inViewOnce?: boolean;
  inViewMargin?: string;
}

export function SplittingText({
  text,
  type = "chars",
  delay = 0,
  disableAnimation = false,
  stagger,
  initial = { y: 20, opacity: 0 },
  animate = { y: 0, opacity: 1 },
  transition = { duration: 0.5, ease: "easeOut" },
  inView = false,
  inViewOnce = true,
  inViewMargin = "0px",
  className,
  ...props
}: SplittingTextProps) {
  const elements = useMemo(() => {
    if (type === "chars") {
      return text.split("");
    } else if (type === "words") {
      return text.split(" ").flatMap((word, i, arr) => i < arr.length - 1 ? [word, " "] : [word]);
    }
    return [text];
  }, [text, type]);

  const defaultStagger = type === "chars" ? 0.03 : 0.1;
  const actualStagger = stagger ?? defaultStagger;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: actualStagger,
        delayChildren: delay,
      },
    },
  };

  const itemVariants = {
    hidden: initial,
    visible: {
      ...animate,
      transition,
    },
  };

  return (
    <motion.div
      variants={disableAnimation ? undefined : containerVariants}
      initial={disableAnimation ? undefined : "hidden"}
      animate={disableAnimation ? undefined : (inView ? undefined : "visible")}
      whileInView={disableAnimation || !inView ? undefined : "visible"}
      viewport={inView ? { once: inViewOnce, margin: inViewMargin as any } : undefined}
      className={`flex flex-wrap justify-center ${className || ""}`}
      style={{ whiteSpace: type === "words" ? "pre-wrap" : "pre" }}
      {...props}
    >
      {elements.map((el, i) => (
        <motion.span
          key={i}
          variants={disableAnimation ? undefined : itemVariants}
          className="inline-block"
        >
          {el === " " ? "\u00A0" : el}
        </motion.span>
      ))}
    </motion.div>
  );
}
