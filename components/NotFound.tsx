"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Glitch } from "./Glitch";
import { CategoryChips } from "./CategoryChips";

export function NotFound({ onCategorySelect }: { onCategorySelect: (cat: string) => void }) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  
  return (
    <div 
      className="relative flex flex-col items-center justify-center min-h-[60vh] overflow-hidden w-full"
      style={{ background: "radial-gradient(ellipse at center, #0a0000 0%, #050505 100%)" }}
    >
      {/* Background Giant Text */}
      <motion.div
        className="absolute font-display text-[180px] text-[#0f0000] whitespace-nowrap select-none pointer-events-none z-0"
        animate={{ rotate: [-8, -12, -8] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        ACCESS DENIED
      </motion.div>

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <Glitch text="NO RECORDS FOUND" className="font-display text-[64px] text-[#8B0000] mb-6" />
        
        <div className="font-mono text-[11px] text-[#333] leading-[2.2] text-left max-w-[500px] mb-12">
          <p>THIS SUBJECT DOES NOT APPEAR IN ANY KNOWN CRIMINAL DATABASE</p>
          <p>— NAME MAY BE MISSPELLED OR DOES NOT EXIST IN RECORDS</p>
          <p>— ACTIVE CASES ARE NOT INDEXED IN THIS SYSTEM</p>
        </div>

        {/* Suggestion Chips */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="w-full"
        >
          <CategoryChips 
            onSelect={onCategorySelect} 
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
          />
        </motion.div>
      </div>

      {/* Red X Stamp Overlay */}
      <svg className="absolute w-[400px] h-[400px] pointer-events-none z-20 opacity-20" viewBox="0 0 100 100">
        <motion.line
          x1="20" y1="20" x2="80" y2="80"
          stroke="#8B0000" strokeWidth="8" strokeLinecap="square"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        />
        <motion.line
          x1="80" y1="20" x2="20" y2="80"
          stroke="#8B0000" strokeWidth="8" strokeLinecap="square"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.3, delay: 0.2, ease: "easeOut" }}
        />
      </svg>
    </div>
  );
}
