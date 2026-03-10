"use client";

import { useEffect, useRef, useState } from "react";

export function StaticBurst() {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const handleBurst = () => {
      setIsActive(true);
      setTimeout(() => setIsActive(false), 400); // 400ms duration
    };

    window.addEventListener("STATIC_BURST", handleBurst);
    return () => window.removeEventListener("STATIC_BURST", handleBurst);
  }, []);



  return (
    <>
      {isActive && (
        <div
          className="fixed inset-0 z-[99999] pointer-events-none"
          style={{ animation: "burstFade 0.4s linear forwards", willChange: "opacity" }}
        >
          <div className="w-full h-full static-burst-bg opacity-40 mix-blend-screen" />
          
          {/* Sweeping red line */}
          <div
            className="absolute left-0 w-full h-[5px] bg-red-vivid mix-blend-screen"
            style={{ 
              boxShadow: "0 0 20px rgba(255, 34, 0, 0.8)",
              animation: "sweepLine 0.4s linear forwards",
              willChange: "transform"
            }}
          />
        </div>
      )}
    </>
  );
}

export const triggerStaticBurst = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("STATIC_BURST"));
  }
};
