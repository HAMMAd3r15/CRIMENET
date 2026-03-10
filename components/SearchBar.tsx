"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { criminals } from "@/lib/criminals";

interface SearchBarProps {
  onInvestigate: (name: string) => void;
  externalQuery?: string;
  onQueryChange?: (val: string) => void;
  onTypingStart?: () => void;
}

export function SearchBar({ onInvestigate, externalQuery, onQueryChange, onTypingStart }: SearchBarProps) {
  const [internalQuery, setInternalQuery] = useState("");
  const query = externalQuery !== undefined ? externalQuery : internalQuery;
  const setQuery = (val: string) => {
    if (onQueryChange) onQueryChange(val);
    else setInternalQuery(val);
  };

  const [isFocused, setIsFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    return query.trim() === "" 
      ? [] 
      : criminals.filter(c => c.name.toLowerCase().includes(query.toLowerCase())).slice(0, 8);
  }, [query]);

  const showDropdown = isFocused && filtered.length > 0;

  useEffect(() => {
    setSelectedIndex(-1);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node) && 
          inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown && e.key === "Enter" && query.trim()) {
      onInvestigate(query.trim());
      return;
    }
    
    if (!showDropdown) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 < 0 ? filtered.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < filtered.length) {
        setQuery(filtered[selectedIndex].name);
        setIsFocused(false);
        onInvestigate(filtered[selectedIndex].name);
      } else if (query.trim()) {
         onInvestigate(query.trim());
         setIsFocused(false);
      }
    } else if (e.key === "Escape") {
      setIsFocused(false);
    }
  };

  const highlightMatch = (text: string) => {
     if (!query) return <span>{text}</span>;
     const parts = text.split(new RegExp(`(${query})`, 'gi'));
     return (
       <span>
         {parts.map((part, i) => 
           part.toLowerCase() === query.toLowerCase() ? (
             <span key={i} className="text-[#FF4444] font-bold">{part}</span>
           ) : (
             <span key={i}>{part}</span>
           )
         )}
       </span>
     );
  };

  return (
    <div className="relative w-full max-w-[860px] mx-auto z-50 search-bar-wrap" style={{ willChange: "transform, opacity" }}>
      {/* Input Container */}
      <motion.div 
        className={`relative flex items-center bg-[#080808] border h-[64px] transition-colors duration-300 ${isFocused ? 'border-[#8B0000]' : 'border-[#3a0000]'}`}
        style={{
          boxShadow: isFocused ? "0 0 0 1px #8B0000, 0 0 40px rgba(139,0,0,0.25)" : "none"
        }}
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 2.0 }}
      >
        {/* Animated Border Line on Load */}
        <motion.div 
          className="absolute top-0 left-0 h-[1px] bg-[#8B0000]"
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: 0.6, delay: 2.0, ease: "easeInOut" }}
        />

        {/* Left Icon */}
        <div className="pl-6 pr-4 text-[18px] text-[#8B0000] font-mono leading-none flex items-center justify-center">
          ⊕
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (onTypingStart) onTypingStart();
          }}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="ENTER SUBJECT NAME..."
          className="flex-1 bg-transparent border-none outline-none text-white font-mono text-[14px] tracking-[2px] placeholder:text-[#222] placeholder:tracking-[3px]"
          style={{ caretColor: "#FF2200" }}
          spellCheck={false}
          autoComplete="off"
        />

        {/* Investigate Button */}
        <motion.button
          onClick={() => {
             if (query.trim()) {
               onInvestigate(query.trim());
               setIsFocused(false);
             }
          }}
          className="h-full px-8 bg-[#8B0000] text-white font-heading font-bold text-[13px] tracking-[4px] uppercase transition-colors hover:bg-[#CC2200]"
          whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(204,34,0,0.5)" }}
          whileTap={{ scale: 0.98 }}
        >
          Investigate
        </motion.button>
      </motion.div>

      {/* Autocomplete Dropdown */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            ref={dropdownRef}
            className="autocomplete-dropdown absolute top-full left-0 w-full bg-[#0A0A0A] border border-t-0 border-[#2a0000] overflow-y-auto max-h-[340px] shadow-2xl"
            initial={{ opacity: 0, y: -10, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -6, scaleY: 0.97 }}
            transition={{ duration: 0.2 }}
            style={{ transformOrigin: "top", willChange: "transform, opacity" }}
          >
             {filtered.map((item, i) => {
               const isHighlighted = i === selectedIndex;
               return (
                 <motion.div
                   key={item.name}
                   className="group flex justify-between items-center h-[48px] px-5 border-b border-[#0f0f0f] cursor-pointer transition-colors"
                   style={{
                     backgroundColor: isHighlighted ? '#1a0000' : 'transparent',
                     borderLeft: isHighlighted ? '3px solid #CC2200' : '3px solid transparent',
                   }}
                   initial={{ opacity: 0, x: -8 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ delay: i * 0.025 }}
                   onMouseEnter={() => setSelectedIndex(i)}
                   onClick={() => {
                     setQuery(item.name);
                     setIsFocused(false);
                     onInvestigate(item.name);
                   }}
                   whileHover={{
                     backgroundColor: '#150000',
                     borderLeftColor: '#8B0000'
                   }}
                 >
                   <span 
                    className="font-mono text-[12px] transition-colors"
                    style={{ color: isHighlighted ? '#FFF' : '#555' }}
                   >
                     {highlightMatch(item.name)}
                   </span>
                   <span 
                    className="font-mono text-[9px] tracking-[2px] transition-colors"
                    style={{ color: isHighlighted ? '#8B0000' : '#2a0000' }}
                   >
                     {item.category}
                   </span>
                 </motion.div>
               );
             })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
