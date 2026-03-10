"use client";

import { motion } from "framer-motion";

export function CornerBleeds() {
  const bleedStyle = "fixed w-[300px] h-[300px] pointer-events-none z-[9996] bleed-pulse";
  const baseGradient = "radial-gradient(circle at center, rgba(139,0,0,0.15) 0%, transparent 70%)";

  return (
    <>
      <div
        className={`${bleedStyle} top-[-150px] left-[-150px]`}
        style={{ background: baseGradient, animationDelay: "0s" }}
      />
      <div
        className={`${bleedStyle} top-[-150px] right-[-150px]`}
        style={{ background: baseGradient, animationDelay: "1.5s" }}
      />
      <div
        className={`${bleedStyle} bottom-[-150px] left-[-150px]`}
        style={{ background: baseGradient, animationDelay: "3.0s" }}
      />
      <div
        className={`${bleedStyle} bottom-[-150px] right-[-150px]`}
        style={{ background: baseGradient, animationDelay: "4.5s" }}
      />
    </>
  );
}
