"use client";

import { motion } from "framer-motion";
import React from "react";

interface SectionCardProps {
  title: string;
  fileNumber: string;
  content: string;
  watermark: string;
  borderColor: string;
  delay?: number;
}

const CALLOUT_KEYWORDS = /\b(sentenced|convicted|arrested|killed|victims?|18\d{2}|19\d{2}|20\d{2})\b/i;

export const SectionCard = React.memo(function SectionCard({ title, fileNumber, content, watermark, borderColor, delay = 0 }: SectionCardProps) {
  
  // Parse paragraphs and special callouts
  const paragraphs = content.split('\n').filter(p => p.trim() !== '');

  const renderParagraph = (text: string, isFirst: boolean) => {
    // Check if sentence needs to be a callout
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    
    return (
      <div className="mb-4">
        {sentences.map((sentence, idx) => {
          const isCallout = CALLOUT_KEYWORDS.test(sentence);
          
          if (isCallout) {
            return (
              <span key={idx} className="block my-3 ml-5 pl-5 border-l-2 border-[#8B0000] text-[#FF6644] font-mono text-[12px] tracking-[0.5px]">
                {sentence.trim()}
              </span>
            );
          }

          // Handle drop cap for the very first letter of the first paragraph
          if (isFirst && idx === 0 && sentence.length > 0) {
            const firstLetter = sentence.charAt(0);
            const rest = sentence.slice(1);
            return (
              <span key={idx}>
                <span className="font-display text-[58px] float-left leading-[0.8] mr-[10px] mt-[4px] text-[#8B0000]">
                  {firstLetter}
                </span>
                {rest}
              </span>
            );
          }

          return <span key={idx}>{sentence.trim()} </span>;
        })}
      </div>
    );
  };

  return (
    <motion.div
      className="group relative w-full max-w-[1000px] mx-auto bg-[#0C0C0C] border-b border-[#0f0f0f] mb-[3px] overflow-hidden shadow-[-4px_0_24px_rgba(139,0,0,0.15),0_4px_40px_rgba(0,0,0,0.5)] transition-colors duration-300"
      style={{ borderLeft: `4px solid ${borderColor}`, willChange: "transform, opacity" }}
      whileHover={{ 
        backgroundColor: "#0f0000",
        borderLeftColor: "#FF2200",
        boxShadow: "-8px 0 30px rgba(255,34,0,0.2), 0 8px 50px rgba(0,0,0,0.6)"
      }}
      initial={{ opacity: 0, x: -20, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, delay }}
    >
      {/* Header Bar */}
      <div className="w-full bg-gradient-to-r from-[#1A0000] to-transparent px-7 py-3.5 border-b border-[#150000] flex justify-between items-center transition-colors">
        <div className="flex items-center gap-3">
          <svg className="w-[22px] h-[22px] text-[#8B0000]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 2l5 5h-5V4zM6 20V4h5v7h7v9H6z"/>
          </svg>
          <span className="font-heading font-bold text-[11px] tracking-[5px] uppercase text-[#FF4444] group-hover:text-[#FF6644] transition-colors">
            {title}
          </span>
        </div>
        <span className="font-mono text-[9px] text-[#1a0000]">{fileNumber}</span>
      </div>

      {/* Watermark */}
      <motion.div 
        className="absolute right-4 top-1/2 -translate-y-1/2 origin-right -rotate-90 pointer-events-none font-mono text-[9px] tracking-[5px] text-[#0f0000]"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 0.4 }}
        transition={{ duration: 0.3 }}
      >
        {watermark}
      </motion.div>

      {/* Body Text */}
      <div className="relative z-10 p-7 md:px-8 py-7 font-body text-[15.5px] leading-[2.0] text-[#AAAAAA]">
        {paragraphs.map((p, i) => (
          <React.Fragment key={i}>
            {renderParagraph(p, i === 0)}
          </React.Fragment>
        ))}
      </div>
    </motion.div>
  );
});
