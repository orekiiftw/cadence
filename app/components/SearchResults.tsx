"use client";

import Image from "next/image";
import React, { useState } from "react";
import { Download, Clock, Volume2 } from "lucide-react";

type Song = {
  name: string;
  artistName: string;
  albumName: string;
  durationInMillis?: number;
  artwork: { url: string };
  previews?: { url: string }[];
  audioTraits?: string[];
  contentRating?: string;
  playParams?: { id: string };
  url?: string;
};

type Props = {
  songs: Song[];
  isLoading?: boolean;
  onDownload?: (song: Song) => void;
};

export default function SearchResults({ songs, isLoading, onDownload }: Props) {
  if (isLoading) {
    return (
      <div className="px-4 sm:px-6 pb-8 sm:pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!songs?.length) {
    return null;
  }

  const limitedSongs = songs.slice(0, 20);

  return (
    <div className="px-4 sm:px-6 pb-8 sm:pb-12"> {/* 📱 Reduced bottom padding */}
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-white text-base sm:text-lg font-semibold">
            <span className="hidden sm:inline">Found {limitedSongs.length} songs</span>
            <span className="sm:hidden">{limitedSongs.length} results</span>
          </h2>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {limitedSongs.map((song, idx) => (
            <SongCard 
              key={(song.playParams?.id ?? song.name) + idx} 
              song={song} 
              onDownload={() => onDownload?.(song)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function SongCard({ song, onDownload }: { song: Song; onDownload: () => void }) {
  // 🎯 Mobile tap state management
  const [isMobileActive, setIsMobileActive] = useState(false);
  const img = normalizeArtwork(song.artwork?.url);

  const getQualityInfo = () => {
    if (!song.audioTraits?.length) return null;
    
    const traits = song.audioTraits.map(trait => trait.toLowerCase());
    
    if (traits.includes('hi-res-lossless')) {
      return { label: 'Hi-Res', color: 'text-emerald-300' };
    }
    if (traits.includes('lossless')) {
      return { label: 'Lossless', color: 'text-blue-300' };
    }
    if (traits.includes('lossy-stereo')) {
      return { label: 'AAC', color: 'text-orange-300' };
    }
    
    return null;
  };

  const qualityInfo = getQualityInfo();

  // 🎯 Handle mobile tap behavior
  const handleMobileCardTap = (e: React.TouchEvent) => {
    // If tapping the download button, let it handle itself
    if ((e.target as HTMLElement).closest('[data-download-button]')) {
      return;
    }
    
    // Toggle active state on card tap
    setIsMobileActive(!isMobileActive);
  };

  // 🎯 Close mobile active state when tapping outside
  React.useEffect(() => {
    const handleClickOutside = () => {
      setIsMobileActive(false);
    };

    if (isMobileActive) {
      document.addEventListener('touchstart', handleClickOutside);
      return () => document.removeEventListener('touchstart', handleClickOutside);
    }
  }, [isMobileActive]);

  return (
    <div className="group cursor-pointer">
      <div 
        className={`bg-white/[0.03] backdrop-blur-sm rounded-lg sm:rounded-xl border border-white/[0.05] transition-all duration-300 p-2.5 sm:p-3
        ${isMobileActive 
          ? 'bg-white/[0.08] border-white/10 scale-[0.98]' 
          : 'hover:bg-white/[0.08] hover:border-white/10 active:scale-95 sm:hover:-translate-y-1 sm:active:scale-100'
        }`}
        onTouchEnd={handleMobileCardTap}
      >
        
        <div className="relative aspect-square rounded-md sm:rounded-lg overflow-hidden mb-2 sm:mb-3">
          <Image
            src={img}
            alt={`${song.name} artwork`}
            fill
            sizes="(max-width: 640px) 150px, (max-width: 1024px) 200px, 250px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          
          {song.contentRating === 'explicit' && (
            <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2">
              <span className="text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 bg-black/70 text-red-300 rounded-full backdrop-blur-sm font-medium">
                E
              </span>
            </div>
          )}
          
          {/* 🎯 Enhanced mobile/desktop download overlay */}
          <div className={`absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent transition-opacity duration-300
            ${isMobileActive 
              ? 'opacity-100' 
              : 'opacity-0 group-hover:opacity-100'
            }`}>
            <div className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2">
              <button
                data-download-button
                onClick={(e) => {
                  e.stopPropagation();
                  onDownload();
                  setIsMobileActive(false); // Close mobile state after download
                }}
                onTouchEnd={(e) => {
                  e.stopPropagation();
                }}
                className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full backdrop-blur-md border bg-white/20 border-white/30 flex items-center justify-center transition-all duration-200
                ${isMobileActive 
                  ? 'scale-100 hover:bg-white/30 active:bg-white/40 active:scale-90' 
                  : 'hover:bg-white/30 active:scale-90 sm:hover:scale-110'
                }`}
                title="Download song"
                style={{ touchAction: 'manipulation' }}
              >
                <Download size={14} className="sm:w-4 sm:h-4 text-white" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="text-white/95 font-medium text-xs sm:text-sm leading-tight line-clamp-2 sm:line-clamp-1 min-h-[2.5rem] sm:min-h-0">
            {song.name}
          </h3>
          <p className="text-white/70 text-[11px] sm:text-xs line-clamp-1">
            {song.artistName}
          </p>
          
          <div className="flex items-center justify-between mt-1.5 sm:mt-2">
            {song.durationInMillis && (
              <div className="flex items-center gap-1 text-white/50 text-[10px] sm:text-xs">
                <Clock size={8} className="sm:w-[10px] sm:h-[10px]" />
                <span>{formatMs(song.durationInMillis)}</span>
              </div>
            )}
            
            {qualityInfo && (
              <div className="flex items-center gap-1 text-[10px] sm:text-xs">
                <Volume2 size={8} className="sm:w-[10px] sm:h-[10px] text-white/40" />
                <span className={`font-medium ${qualityInfo.color}`}>
                  {qualityInfo.label}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white/[0.03] backdrop-blur-sm rounded-lg sm:rounded-xl border border-white/[0.05] p-2.5 sm:p-3">
      <div className="aspect-square rounded-md sm:rounded-lg bg-white/[0.05] mb-2 sm:mb-3 animate-pulse" />
      <div className="space-y-1.5 sm:space-y-2">
        <div className="h-3 sm:h-4 bg-white/[0.05] rounded animate-pulse" />
        <div className="h-2.5 sm:h-3 bg-white/[0.05] rounded w-2/3 animate-pulse" />
        <div className="h-2.5 sm:h-3 bg-white/[0.05] rounded w-1/3 animate-pulse" />
      </div>
    </div>
  );
}

function formatMs(ms: number) {
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function normalizeArtwork(url?: string) {
  if (!url) return "/placeholder.png";
  return url.replace("{w}", "300").replace("{h}", "300");
}