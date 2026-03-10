"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface GlitchProps {
  text: string;
  className?: string;
  as?: React.ElementType;
  style?: React.CSSProperties;
}

export function Glitch({ text, className = "", as: Component = "span", style }: GlitchProps) {
  const [glitchTrigger, setGlitchTrigger] = useState(0);

  useEffect(() => {
    // Randomly trigger a glitch between 3 and 8 seconds
    const triggerGlitch = () => {
      const waitTime = Math.random() * 5000 + 3000;
      setTimeout(() => {
        setGlitchTrigger((prev) => prev + 1);
        triggerGlitch();
      }, waitTime);
    };

    triggerGlitch();
  }, []);

  const topGlitchVariants = {
    glitch: {
      x: [-3, 3, -2, 2, -1, 0],
      opacity: [1, 1, 1, 1, 1, 0],
      transition: { duration: 0.1, ease: "linear" as const },
    },
    static: { x: 2, opacity: 0 },
  };

  const bottomGlitchVariants = {
    glitch: {
      x: [3, -3, 2, -2, 1, 0],
      opacity: [1, 1, 1, 1, 1, 0],
      transition: { duration: 0.1, ease: "linear" as const },
    },
    static: { x: -2, opacity: 0 },
  };

  return (
    <Component className={`relative inline-block ${className}`} style={style}>
      {/* Base Layer */}
      <span className="relative z-10">{text}</span>

      {/* Top Red Glitch Layer */}
      <motion.span
        key={`top-${glitchTrigger}`}
        className="absolute top-0 left-0 z-20 text-[#FF0000]"
        style={{
          clipPath: "polygon(0 0, 100% 0, 100% 33%, 0 33%)",
        }}
        variants={topGlitchVariants}
        initial="static"
        animate="glitch"
        aria-hidden="true"
      >
        {text}
      </motion.span>

      {/* Bottom Blue Glitch Layer */}
      <motion.span
        key={`bottom-${glitchTrigger}`}
        className="absolute top-0 left-0 z-0 text-[#0000FF] opacity-30"
        style={{
          clipPath: "polygon(0 66%, 100% 66%, 100% 100%, 0 100%)",
        }}
        variants={bottomGlitchVariants}
        initial="static"
        animate="glitch"
        aria-hidden="true"
      >
        {text}
      </motion.span>
    </Component>
  );
}
