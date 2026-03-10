"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function Cursor() {
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  
  // Faster, more responsive spring for "default" feel
  const springConfig = { damping: 30, stiffness: 800, mass: 0.5 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => setIsVisible(false);

    const handleInteractiveElements = () => {
      const interactiveElements = document.querySelectorAll(
        'a, button, input, [role="button"], .cursor-pointer'
      );

      interactiveElements.forEach((el) => {
        el.addEventListener("mouseenter", () => setIsHovering(true));
        el.addEventListener("mouseleave", () => setIsHovering(false));
      });

      return () => {
        interactiveElements.forEach((el) => {
          el.removeEventListener("mouseenter", () => setIsHovering(true));
          el.removeEventListener("mouseleave", () => setIsHovering(false));
        });
      };
    };

    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);

    let cleanupInteractive = handleInteractiveElements();
    
    const observer = new MutationObserver(() => {
      cleanupInteractive();
      cleanupInteractive = handleInteractiveElements();
    });
    
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      cleanupInteractive();
      observer.disconnect();
    };
  }, [mouseX, mouseY, isVisible]);

  if (!isVisible) return null;

  return (
    <motion.div
      className="fixed top-0 left-0 pointer-events-none z-[10001]"
      style={{
        x: cursorX,
        y: cursorY,
      }}
    >
      <motion.div
        initial={false}
        animate={{
          scale: isHovering ? 1.1 : 1,
        }}
        transition={{ duration: 0.1 }}
      >
        {isHovering ? (
          // Red Pointer (Hand)
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C10.34 2 9 3.34 9 5V11.27L8.12 11.01C7.31 10.77 6.44 10.96 5.81 11.59L5 12.41L10.59 18C10.96 18.37 11.47 18.59 12 18.59H17.5C18.33 18.59 19 17.92 19 17.09V7.5C19 5.84 17.66 4.5 16 4.5C15.72 4.5 15.46 4.54 15.2 4.61C14.88 3.12 13.57 2 12 2Z" fill="#FF2200"/>
            <path d="M12 2C10.34 2 9 3.34 9 5V11.27L8.12 11.01C7.31 10.77 6.44 10.96 5.81 11.59L5 12.41L10.59 18C10.96 18.37 11.47 18.59 12 18.59H17.5C18.33 18.59 19 17.92 19 17.09V7.5C19 5.84 17.66 4.5 16 4.5C15.72 4.5 15.46 4.54 15.2 4.61C14.88 3.12 13.57 2 12 2Z" stroke="#8B0000" strokeWidth="1"/>
          </svg>
        ) : (
          // Red Default Arrow
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5.5 3.5L5.5 20.5L10.15 15.85L13.15 22.85L16.2 21.55L13.25 14.55L19.5 14.55L5.5 3.5Z" fill="#FF2200" stroke="#8B0000" strokeWidth="1.5" strokeLinejoin="round"/>
          </svg>
        )}
      </motion.div>
    </motion.div>
  );
}
