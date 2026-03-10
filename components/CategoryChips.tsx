"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORY_DATA: Record<string, { icon: string; criminals: string[] }> = {
  "SERIAL KILLERS": {
    icon: "☠",
    criminals: ["Ted Bundy", "Jeffrey Dahmer", "John Wayne Gacy", "Richard Ramirez", "Ed Gein", "Aileen Wuornos"]
  },
  "CARTEL BOSSES": {
    icon: "⚡",
    criminals: ["Pablo Escobar", "El Chapo", "Griselda Blanco", "Miguel Angel Felix Gallardo", "Amado Carrillo Fuentes", "Carlos Lehder"]
  },
  "CULT LEADERS": {
    icon: "✦",
    criminals: ["Charles Manson", "Jim Jones", "David Koresh", "Marshall Applewhite", "Shoko Asahara", "Keith Raniere"]
  },
  "MOB BOSSES": {
    icon: "♦",
    criminals: ["Al Capone", "John Gotti", "Lucky Luciano", "Whitey Bulger", "Bugsy Siegel", "Meyer Lansky"]
  },
  "WAR CRIMINALS": {
    icon: "⚔",
    criminals: ["Pol Pot", "Adolf Eichmann", "Heinrich Himmler", "Ratko Mladic", "Idi Amin", "Joseph Mengele"]
  },
  "MASS MURDERERS": {
    icon: "☣",
    criminals: ["Anders Behring Breivik", "Timothy McVeigh", "Harold Shipman", "Pedro Alonso Lopez", "Luis Garavito", "Samuel Little"]
  },
};

interface CategoryChipsProps {
  onSelect: (category: string) => void;
  activeCategory: string | null;
  setActiveCategory: (cat: string | null) => void;
}

export const CategoryChips = React.memo(function CategoryChips({ onSelect, activeCategory, setActiveCategory }: CategoryChipsProps) {
  const [flashingName, setFlashingName] = useState<string | null>(null);

  const containerVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="w-full max-w-[900px] mx-auto">
      <div className="w-full overflow-x-auto pb-4 md:pb-2 scrollbar-hide" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
        <style dangerouslySetInnerHTML={{__html: `
          ::-webkit-scrollbar { display: none; }
          .scrollbar-hide::-webkit-scrollbar { display: none; }
        `}} />
        <motion.div
          className="flex md:flex-wrap justify-start md:justify-center gap-[10px] min-w-max md:min-w-0 px-4 md:px-0"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          {Object.entries(CATEGORY_DATA).map(([cat, data]) => {
            const isActive = activeCategory === cat;
            return (
              <motion.button
                key={cat}
                variants={itemVariants}
                onClick={() => setActiveCategory(isActive ? null : cat)}
                className={`group relative flex items-center bg-[#0a0000] border font-mono text-[10px] tracking-[3px] uppercase whitespace-nowrap px-[20px] py-[10px] transition-all duration-300 shadow-[0_0_8px_rgba(139,0,0,0.15)]
                  ${isActive 
                    ? 'bg-[#200000] border-[#CC2200] text-[#FF4444] border-b-2 shadow-[0_0_25px_rgba(204,34,0,0.5)]' 
                    : 'border-[#3a0000] text-[#AA2200]'
                  }`}
                whileHover={!isActive ? {
                  backgroundColor: "#1a0000",
                  borderColor: "#8B0000",
                  color: "#FF6644",
                  boxShadow: "0 0 20px rgba(139,0,0,0.4), inset 0 0 10px rgba(139,0,0,0.1)",
                  x: [-2, 2, -1, 1, 0],
                  transition: { duration: 0.3 },
                } : {}}
                whileTap={{ scale: 0.98 }}
              >
                {isActive && <span className="chip-dot" />}
                <span className={`text-[#FF2200] text-[13px] mr-[8px] transition-colors ${isActive ? 'text-[#FF4400]' : 'group-hover:text-[#FF4400]'}`}>
                  {data.icon}
                </span>
                <span className="font-bold">{cat}</span>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      {/* Browse Panel */}
      <AnimatePresence mode="wait">
        {activeCategory && (
          <motion.div
            key={activeCategory}
            initial={{ height: 0, opacity: 0, y: -10 }}
            animate={{ height: "auto", opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="bg-[#0D0000] border border-[#2a0000] p-5 md:p-10 mt-2 mx-4 md:mx-0 shadow-2xl">
              <div className="font-mono text-[9px] tracking-[4px] text-[#3a0000] uppercase mb-4 md:mb-6 flex items-center">
                <span className="w-10 h-[1px] bg-[#1a0000] mr-4" />
                SELECT SUBJECT — [{activeCategory}]
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CATEGORY_DATA[activeCategory].criminals.map((name, idx) => (
                  <button
                    key={name}
                    onClick={() => {
                      setFlashingName(name);
                      setTimeout(() => {
                        onSelect(name);
                        setFlashingName(null);
                      }, 150);
                    }}
                    className={`group relative flex justify-between items-center bg-[#0a0000] border border-[#1a0000] border-l-4 border-l-[#5a0000] p-4 font-mono text-[11px] text-[#666] cursor-crosshair transition-all duration-300 text-left overflow-hidden
                      ${flashingName === name ? 'card-flash' : ''}
                      hover:bg-[#150000] hover:border-l-[#CC2200] hover:text-[#FFFFFF] hover:shadow-[-3px_0_15px_rgba(139,0,0,0.3)]
                    `}
                  >
                    {/* Hover Scanline Sweep */}
                    <div className="scan-line-container">
                      <div className="scan-line" />
                    </div>

                    <span className="relative z-10 font-bold group-hover:drop-shadow-[0_0_8px_rgba(255,68,68,0.4)]">
                      {name.toUpperCase()}
                    </span>
                    
                    <span className="relative z-10 font-mono text-[7px] text-[#1a0000] group-hover:text-[#4a0000]">
                      FILE-00{idx + 1}
                    </span>
                    
                    {/* Left border pulse effect on hover is handled by CSS shadow above */}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
