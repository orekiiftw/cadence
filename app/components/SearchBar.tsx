"use client";
import { useState, useEffect } from "react";
import { Search, Loader2 } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (newValue: string) => void;
  onSearch: () => void;
  isLoading?: boolean; 
}

export default function SearchBar({ value, onChange, onSearch, isLoading = false }: SearchBarProps) {
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !isLoading) {
        onSearch();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onSearch, isLoading]);

  return (
    <div className="relative">
      {/* 📱 Mobile-first search container with better touch targets */}
      <div
        className={`group flex items-center gap-2 sm:gap-3 rounded-xl sm:rounded-2xl border transition-all duration-300 backdrop-blur-md bg-white/[0.08] border-white/[0.12]
        px-3 py-3 sm:px-4 sm:py-3
        ${focus ? "ring-2 ring-blue-400/30 bg-white/[0.12] border-white/20" : "hover:bg-white/[0.10] hover:border-white/15"}`}
      >
        {/* 📱 Responsive search icon */}
        <div className="flex-shrink-0">
          {isLoading ? (
            <Loader2 size={16} className="sm:w-[18px] sm:h-[18px] text-white/70 animate-spin" />
          ) : (
            <Search size={16} className="sm:w-[18px] sm:h-[18px] text-white/70" />
          )}
        </div>

        {/* 📱 Mobile-optimized input field */}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          placeholder="Search songs or artists"
          className="w-full bg-transparent outline-none text-white placeholder:text-white/50 text-sm sm:text-[15px] font-medium"
          disabled={isLoading}
        />

        {/* 📱 Mobile-friendly search button */}
        <button
          onClick={onSearch}
          className={`flex-shrink-0 rounded-lg sm:rounded-xl px-3 py-1.5 sm:px-5 sm:py-2 text-xs sm:text-sm font-semibold transition-all duration-200 min-w-[70px] sm:min-w-auto
            ${isLoading 
              ? "bg-white/10 text-white/50 cursor-not-allowed"
              : "bg-gradient-to-r from-blue-500/90 to-teal-600/90 text-white shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-teal-600 hover:shadow-blue-600/30 active:scale-95 sm:hover:scale-[1.02] sm:active:scale-[0.98]"
            }`}
          disabled={isLoading}
          // 📱 Better touch feedback
          style={{ touchAction: 'manipulation' }}
        >
          <span className="block sm:hidden">{isLoading ? '...' : 'Go'}</span>
          <span className="hidden sm:block">{isLoading ? 'Searching...' : 'Search'}</span>
        </button>
      </div>
      
      {/* 📱 Mobile-optimized glow effects */}
      <div 
        className={`absolute -bottom-0.5 left-2 right-2 sm:left-3 sm:right-3 h-[1px] bg-gradient-to-r from-blue-400/60 via-teal-500/60 to-cyan-400/60 transition-opacity duration-300
          ${focus ? "opacity-100" : "opacity-40"}`} 
      />
      
      <div 
        className={`absolute inset-0 rounded-xl sm:rounded-2xl transition-opacity duration-300 pointer-events-none
          ${focus ? "opacity-100 shadow-[0_0_20px_-6px_rgba(59,130,246,0.3)] sm:shadow-[0_0_30px_-8px_rgba(59,130,246,0.3)]" : "opacity-0"}`}
      />
    </div>
  );
}