"use client";

import { motion } from "framer-motion";

const drips = [
  { x: "12%", height: 40, speed: 0.6, width: 4 },
  { x: "28%", height: 65, speed: 1.1, width: 6 },
  { x: "45%", height: 35, speed: 0.5, width: 3 },
  { x: "58%", height: 80, speed: 1.2, width: 5 },
  { x: "74%", height: 50, speed: 0.8, width: 4 },
  { x: "88%", height: 75, speed: 0.9, width: 7 },
  { x: "95%", height: 25, speed: 0.4, width: 3 },
];

export function BloodDrip({ className = "" }: { className?: string }) {
  return (
    <div className={`relative w-full h-[100px] pointer-events-none ${className}`}>
      <svg className="absolute inset-0 w-full h-full overflow-visible">
        <defs>
          <filter id="bloodGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <g filter="url(#bloodGlow)">
          <line x1="0" y1="2" x2="100%" y2="2" stroke="#8B0000" strokeWidth="4" />
          
          {drips.map((drip, i) => (
            <g key={i}>
              <motion.line
                x1={drip.x}
                y1="2"
                x2={drip.x}
                stroke="#8B0000"
                strokeWidth={drip.width}
                strokeLinecap="round"
                initial={{ y2: 2 }}
                whileInView={{ y2: 2 + drip.height }}
                viewport={{ once: true }}
                transition={{ duration: drip.speed, delay: i * 0.2, ease: "easeOut" }}
              />
              <motion.circle
                cx={drip.x}
                r={drip.width / 1.2}
                fill="#8B0000"
                initial={{ cy: 2 + drip.height, scale: 1, opacity: 1 }}
                whileInView={{ 
                  cy: [2 + drip.height, 2 + drip.height + 40], 
                  scale: [1, 0], 
                  opacity: [1, 0] 
                }}
                viewport={{ once: false }}
                transition={{
                  duration: 0.6,
                  delay: i * 0.2 + drip.speed,
                  repeat: Infinity,
                  repeatDelay: 1.5 + (i * 0.2),
                  ease: "easeIn"
                }}
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
