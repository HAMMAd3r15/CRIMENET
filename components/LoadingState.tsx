"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Glitch } from "./Glitch";

const STEPS = [
  "— QUERYING PUBLIC RECORDS DATABASE...",
  "— CROSS-REFERENCING WIKIPEDIA ARCHIVES...",
  "— COMPILING CRIMINAL CASE FILE...",
  "— GENERATING NARRATIVE PROFILE...",
];

export function LoadingState() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    // Step progression
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev < STEPS.length ? prev + 1 : prev));
    }, 900);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Background noise and flashes
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let id: number;

    const render = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Sparse red dots
      ctx.fillStyle = "rgba(139, 0, 0, 0.4)";
      for (let i = 0; i < 200; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        ctx.fillRect(x, y, 2, 2);
      }
      
      id = requestAnimationFrame(render);
    };
    id = requestAnimationFrame(render);

    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <motion.div 
      className="fixed inset-0 z-[99990] flex flex-col items-center justify-center bg-[#050505]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.1 }} // fast reveal after static burst
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-30" />
      
      {/* 2s Camera flash effect */}
      <motion.div
        className="absolute inset-0 pointer-events-none bg-red-vivid"
        animate={{ opacity: [0, 0.05, 0] }}
        transition={{ duration: 0.08, repeat: Infinity, repeatDelay: 2 }}
      />

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* INVESTIGATING Text */}
        <Glitch 
          text="INVESTIGATING" 
          className="font-display text-[72px] text-red-vivid tracking-[8px] mb-8 drop-shadow-[0_0_15px_rgba(139,0,0,0.8)]" 
        />

        {/* Progress Bar */}
        <div className="relative w-[400px] max-w-[90vw] h-[2px] bg-[#1a0000] mb-8 overflow-hidden">
          <motion.div 
            className="absolute top-0 bottom-0 left-0 w-[40%] bg-[#8B0000]"
            style={{ boxShadow: "0 0 10px rgba(139,0,0,0.8)" }}
            animate={{ x: ["-100%", "350%"] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          />
        </div>

        {/* Steps */}
        <div className="flex flex-col gap-3 font-mono text-[11px] w-[400px] max-w-[90vw]">
          {STEPS.map((step, idx) => {
            const status = idx < activeStep ? "done" : idx === activeStep ? "active" : "waiting";
            
            return (
              <motion.div 
                key={idx}
                className={`transition-colors duration-300 ${
                  status === "done" ? "text-[#8B0000]" : 
                  status === "active" ? "text-[#888888]" : 
                  "text-[#222222]"
                }`}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: status === "active" ? [0.5, 1, 0.5] : 1 }}
                transition={{ duration: 0.5, repeat: status === "active" ? Infinity : 0 }}
              >
                {step}
              </motion.div>
            )
          })}
        </div>
      </div>
    </motion.div>
  );
}
