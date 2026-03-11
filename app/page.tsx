"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Glitch } from "@/components/Glitch";
import { SearchBar } from "@/components/SearchBar";
import { CategoryChips } from "@/components/CategoryChips";
import { triggerStaticBurst } from "@/components/StaticBurst";
import { LoadingState } from "@/components/LoadingState";
import { ProfileView } from "@/components/ProfileView";
import { NotFound } from "@/components/NotFound";
import { fetchWikipedia } from "@/lib/wikipedia";
import { ProfileData } from "@/types/profile";

export default function Home() {
  const [appState, setAppState] = useState<"idle" | "loading" | "profile" | "not-found">("idle");
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const categoryChipsRef = useRef<HTMLDivElement>(null);

  const handleInvestigate = useCallback(async (query: string) => {
    setActiveCategory(null); // Close panel on search
    setSearchQuery(query);
    
    // Smooth transition between searches
    triggerStaticBurst();
    
    setTimeout(async () => {
      setAppState("loading");
      setProfileData(null);
      
      try {
        const wikiData = await fetchWikipedia(query);
        
        const res = await fetch("/api/investigate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            name: query, 
            wikiText: wikiData?.extract || "" 
          })
        });

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          console.error("API Error:", res.status, errorData);
          throw new Error(`API Route Failed: ${res.status} ${JSON.stringify(errorData)}`);
        }
        const json = (await res.json()) as ProfileData;

        // Overlay photo from wiki since AI cannot fetch images
        if (wikiData?.photoUrl) {
          json.photoUrl = wikiData.photoUrl;
        }

        triggerStaticBurst();
        
        setTimeout(() => {
          if (json.found) {
            setProfileData(json);
            setAppState("profile");
          } else {
            setAppState("not-found");
          }
        }, 200);

      } catch (err) {
        console.error(err);
        triggerStaticBurst();
        setTimeout(() => setAppState("not-found"), 200);
      }
    }, 200);
  }, []);

  // Global listeners for Escape and Outside Clicks
  useEffect(() => {
    const handleEvents = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent && e.key === "Escape") {
        setActiveCategory(null);
      }
      if (e instanceof MouseEvent && categoryChipsRef.current && !categoryChipsRef.current.contains(e.target as Node)) {
        setActiveCategory(null);
      }
    };
    
    document.addEventListener("keydown", handleEvents);
    document.addEventListener("mousedown", handleEvents);
    return () => {
      document.removeEventListener("keydown", handleEvents);
      document.removeEventListener("mousedown", handleEvents);
    };
  }, []);

  return (
    <div className="flex flex-col min-h-screen text-white pb-20 overflow-x-hidden">
      
      {/* INITIAL SCANLINE SWEEP */}
      <motion.div
        className="fixed top-0 left-0 w-full h-[2px] bg-red-vivid z-[9999] pointer-events-none"
        initial={{ y: -2, opacity: 1 }}
        animate={{ y: "100vh", opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.3, ease: "linear" }}
      />
      
      <AnimatePresence mode="wait">
        {appState === "loading" && <LoadingState key="loading" />}
      </AnimatePresence>

      {/* HERO SECTION */}
      {appState === "idle" && (
        <section className="relative w-full flex flex-col pt-[18vh] pb-12 items-center justify-center">
          
          {/* Logo Container */}
          <div 
            className="flex flex-col items-center relative z-20 logo-breath"
            style={{ willChange: "transform, opacity" }}
          >
            <div className="flex items-center overflow-hidden pr-2 py-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
              >
                <Glitch text="CRIME" className="font-display tracking-[12px] text-[#FF2200]" style={{ 
                  fontSize: "clamp(56px, 15vw, 160px)", 
                  lineHeight: 1,
                  textShadow: "0 0 40px rgba(255,34,0,0.9), 0 0 80px rgba(255,34,0,0.5)" 
                }} />
              </motion.div>
              
              <motion.span 
                className="font-display text-[#FF2200] tracking-[12px]"
                style={{ 
                  fontSize: "clamp(56px, 15vw, 160px)", 
                  lineHeight: 1, 
                  marginLeft: "10px",
                  textShadow: "0 0 40px rgba(255,34,0,0.9), 0 0 80px rgba(255,34,0,0.5)"
                }}
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 1.3, duration: 0.2, ease: "easeOut" }}
              >
                NET
              </motion.span>
            </div>
            
            {/* Red Underline */}
            <motion.div 
              className="h-[1px] bg-[#8B0000] w-[105%]"
              style={{ originX: 0 }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 1.5, duration: 0.4, ease: "circOut" }}
            />
          </div>

          {/* Tagline */}
          <div className="mt-6 flex overflow-hidden">
            {"THE DARKEST CHAPTERS OF HISTORY".split("").map((char, index) => (
              <motion.span
                key={index}
                className="font-mono text-[11px] tracking-[6px] text-[#4a1010]"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.8 + index * 0.04 }}
              >
                {char === " " ? "\u00A0" : char}
              </motion.span>
            ))}
          </div>

          {/* Skull Row Ticker */}
          <div className="w-full max-w-[100vw] overflow-hidden mt-16 opacity-30 select-none pointer-events-none pb-[1px]" style={{ willChange: "transform, opacity" }}>
            <div 
              className="flex whitespace-nowrap font-mono text-[14px] text-[#1a0000] tracking-[8px] skull-ticker"
            >
              {Array.from({ length: 20 }).map((_, i) => (
                <span key={i}>── ☠ ── ── ── ☠ ── ── ── ☠ ──&nbsp;</span>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="w-full mt-16 px-4">
            <SearchBar 
              onInvestigate={handleInvestigate} 
              externalQuery={searchQuery}
              onQueryChange={setSearchQuery}
              onTypingStart={() => setActiveCategory(null)}
            />
            <motion.div 
              ref={categoryChipsRef}
              className="mt-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.2, duration: 0.8 }}
            >
              <CategoryChips 
                onSelect={handleInvestigate} 
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory}
              />
            </motion.div>
          </div>
          
        </section>
      )}

      {/* RESULT SECTIONS */}
      {appState !== "idle" && appState !== "loading" && (
        <div className="w-full pt-[8vh]">
          <div className="w-full flex justify-center mb-8 px-4">
             <button
               className="flex items-center"
               onClick={() => { triggerStaticBurst(); setTimeout(() => setAppState("idle"), 200) }}
             >
                <Glitch text="CRIME" className="font-display tracking-[4px] text-[#FF2200] text-[24px]" style={{
                  textShadow: "0 0 10px rgba(255,34,0,0.9), 0 0 20px rgba(255,34,0,0.5)" 
                }} />
                <span className="font-display text-[#FF2200] tracking-[4px] text-[24px]" style={{
                  marginLeft: "4px",
                  textShadow: "0 0 10px rgba(255,34,0,0.9), 0 0 20px rgba(255,34,0,0.5)"
                }}>NET</span>
             </button>
          </div>

          <div className="w-full mb-[8vh] flex flex-col items-center px-4">
            <SearchBar 
              onInvestigate={handleInvestigate} 
              externalQuery={searchQuery}
              onQueryChange={setSearchQuery}
              onTypingStart={() => setActiveCategory(null)}
            />
          </div>

          {appState === "profile" && profileData && (
            <ProfileView data={profileData} />
          )}

          {appState === "not-found" && (
            <NotFound onCategorySelect={handleInvestigate} />
          )}
        </div>
      )}
    </div>
  );
}
