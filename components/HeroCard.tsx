"use client";

import React, { useState } from "react";
import { motion, Variants } from "framer-motion";
import { Glitch } from "./Glitch";
import { ProfileData } from "@/types/profile";

interface HeroCardProps {
  data: ProfileData;
}

export const HeroCard = React.memo(function HeroCard({ data }: HeroCardProps) {
  const [photoLoaded, setPhotoLoaded] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  const projectorVariants: Variants = {
    hidden: { opacity: 0 },
    show: { 
      opacity: [0, 0.3, 0, 0.7, 0.4, 1],
      transition: { duration: 0.6, ease: "linear" }
    }
  };

  const photoVariants: Variants = {
    hidden: { x: -40 },
    show: { x: 0, transition: { duration: 0.4, ease: "easeOut", delay: 0.6 } }
  };

  const nameVariants: Variants = {
    hidden: { y: -30, opacity: 0 },
    show: { 
      y: 0, 
      opacity: 1, 
      transition: { type: "spring", stiffness: 300, damping: 20, delay: 0.8 } 
    }
  };

  const staggerVariants: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08, delayChildren: 1.0 } }
  };

  const tagVariants: Variants = {
    hidden: { opacity: 0, scale: 0.9 },
    show: { opacity: 1, scale: 1 }
  };

  const parseVictims = (v: string) => {
    if (!v) return "";
    const match = v.match(/(\d+)/);
    if (match) return match[1];
    if (v.length > 20) return v.substring(0, 30) + "...";
    return v;
  };

  const getVictimFontSize = (v: string) => {
    const text = parseVictims(v);
    if (text.length <= 2) return "72px";
    if (text.length <= 5) return "42px";
    if (text.length <= 15) return "24px";
    return "16px";
  };

  return (
    <motion.div 
      className="relative w-full max-w-[1000px] mx-auto min-h-[320px] rounded-sm overflow-hidden flex flex-col md:flex-row shadow-[0_0_60px_rgba(139,0,0,0.2)]"
      style={{
        border: "1px solid #1a0000",
        background: "linear-gradient(135deg, #0C0000 0%, #080808 100%)",
        willChange: "transform, opacity"
      }}
      variants={projectorVariants}
      initial="hidden"
      animate="show"
    >
      {/* Blurred background photo */}
      <div 
        className="hero-bg" 
        style={{ 
          backgroundImage: data.photoUrl ? `url(${data.photoUrl})` : 'none',
          opacity: photoLoaded ? 0.15 : 0.08 
        }} 
      />

      {/* Photo Column */}
      <motion.div 
        className="relative z-10 w-full md:w-[280px] h-[320px] md:h-auto shrink-0 border-b md:border-b-0 md:border-r border-[#8B0000] overflow-hidden"
        variants={photoVariants}
      >
        {/* Skull Placeholder */}
        <div 
          className="photo-placeholder"
          style={{ display: photoLoaded && !photoError ? 'none' : 'flex' }}
        >
          <svg className="w-16 h-16 opacity-10 mb-2" viewBox="0 0 24 24" fill="#8B0000">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.87-3.13-7-7-7zm-1 18H9v-1h2v1zm4 0h-2v-1h2v1zM9.5 9.5c-.83 0-1.5-.67-1.5-1.5S8.67 6.5 9.5 6.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm5 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
          </svg>
          <span className="font-mono text-[9px] text-[#1a0000] tracking-[2px]">
            {photoError ? "LINK SEVERED" : "NO IMAGE ON FILE"}
          </span>
        </div>

        {/* Actual Photo */}
        {data.photoUrl && !photoError && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={data.photoUrl}
            alt={data.name}
            className="criminal-photo"
            style={{ opacity: photoLoaded ? 1 : 0 }}
            onLoad={() => setPhotoLoaded(true)}
            onError={() => setPhotoError(true)}
          />
        )}

        <div className="photo-vignette" />
        <div className="photo-overlay" />
      </motion.div>

      {/* Info Column */}
      <div className="relative z-10 flex-1 p-6 md:p-10 lg:pr-64 flex flex-col justify-center overflow-hidden">
        {/* Top case file tag */}
        <div className="inline-block border border-[#1a0000] px-3 py-1 mb-6 self-start bg-[rgba(0,0,0,0.4)]">
          <span className="font-mono text-[9px] text-[#2a0000] tracking-[4px]">CASE FILE // CLASSIFIED</span>
        </div>

        {/* Name */}
        <motion.div variants={nameVariants} className="mb-4">
          <Glitch 
            as="h1"
            text={data.name.toUpperCase()} 
            className="font-display text-white drop-shadow-[0_0_40px_rgba(139,0,0,0.5)]" 
            style={{ fontSize: "clamp(42px, 7vw, 80px)", lineHeight: 1 }}
          />
        </motion.div>

        {/* Metadata Row */}
        <motion.div 
          className="flex flex-wrap gap-2 mb-8"
          variants={staggerVariants}
        >
          {data.born && (
             <motion.div variants={tagVariants} className="bg-[#0a0000] border border-[#1a0000] px-3 py-1 font-mono text-[9px] text-[#5a0000]">
               BORN: <strong className="text-[#8B0000]">{data.born}</strong>
             </motion.div>
          )}
          {data.died && data.died !== "Unknown" && (
             <motion.div variants={tagVariants} className="bg-[#0a0000] border border-[#1a0000] px-3 py-1 font-mono text-[9px] text-[#5a0000]">
               DIED: <strong className="text-[#8B0000]">{data.died}</strong>
             </motion.div>
          )}
          {data.nationality && (
             <motion.div variants={tagVariants} className="bg-[#0a0000] border border-[#1a0000] px-3 py-1 font-mono text-[9px] text-[#5a0000]">
               NATIONALITY: <strong className="text-[#8B0000]">{data.nationality.toUpperCase()}</strong>
             </motion.div>
          )}
        </motion.div>

        {/* Classification Badge */}
        <div 
          className="bg-[#8B0000] text-white font-mono text-[10px] tracking-[3px] uppercase px-4 py-[6px] self-start badge-glow"
        >
          {data.classification}
        </div>
      </div>

      {/* Victim Count Badge - Positioned top right with extra clearance */}
      {data.victims && data.victims !== "Unknown" && data.victims !== "0" && (
        <motion.div
          className="hidden lg:flex absolute top-8 right-8 flex-col items-center justify-center bg-[rgba(5,0,0,0.95)] border-2 border-[#8B0000] px-8 py-5 z-30 shadow-[0_0_40px_rgba(139,0,0,0.4)] max-w-[240px]"
          initial={{ scale: 0, rotate: 15 }}
          animate={{ scale: 1, rotate: -5 }}
          transition={{ type: "spring", stiffness: 400, damping: 15, delay: 1.4 }}
        >
          <span 
            className="font-display text-red-vivid leading-none drop-shadow-[0_0_15px_rgba(255,34,0,0.6)] text-center"
            style={{ fontSize: getVictimFontSize(data.victims) }}
          >
            {parseVictims(data.victims)}
          </span>
          <span className="font-mono text-[9px] tracking-[2px] text-[#555] mt-3 uppercase text-center font-bold">CONFIRMED VICTIMS</span>
        </motion.div>
      )}
    </motion.div>
  );
});
