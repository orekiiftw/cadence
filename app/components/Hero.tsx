"use client";
import { useState } from "react";
import SearchBar from "./SearchBar";
import SearchResults from "./SearchResults";
import { useDownloadManager, DownloadManager } from "./DownloadManager";

export default function Hero() {
  const [searchValue, setSearchValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [songs, setSongs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasResults, setHasResults] = useState(false);

  const { downloads, addDownload, cancelDownload, removeDownload } = useDownloadManager();

  const handleSearch = async () => {
    if (!searchValue.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchValue }),
      });

      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setSongs(data.songs ?? []);
      setHasResults(true);
      
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-gray-900">
      {/* 📱 Mobile-optimized background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-48 h-48 sm:w-64 sm:h-64 lg:w-96 lg:h-96 bg-blue-500/8 rounded-full blur-2xl sm:blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-40 h-40 sm:w-56 sm:h-56 lg:w-80 lg:h-80 bg-teal-500/8 rounded-full blur-2xl sm:blur-3xl" />
      </div>

      <div className="relative">
        {/* 📱 Mobile-first hero section */}
        <div className={`
          flex flex-col items-center justify-center transition-all duration-700 ease-in-out
          px-4 sm:px-6 lg:px-8
          ${hasResults 
            ? 'min-h-[35vh] sm:min-h-[40vh] pt-6 sm:pt-8' 
            : 'min-h-screen py-8 sm:py-0'
          }
        `}>
          <div className="text-center space-y-4 sm:space-y-6 w-full max-w-4xl">
            {/* 📱 Responsive title scaling */}
            <div className={`space-y-2 transition-all duration-700 ${hasResults ? 'scale-90' : 'scale-100'}`}>
              <h1 className={`font-black tracking-tight transition-all duration-700 ${
                hasResults 
                  ? 'text-3xl sm:text-4xl md:text-5xl lg:text-6xl' 
                  : 'text-4xl sm:text-6xl md:text-7xl lg:text-8xl'
              }`}>
                <span className="bg-gradient-to-r from-blue-400 via-teal-400 to-cyan-300 bg-clip-text text-transparent">
                  Cadence
                </span>
              </h1>
              <p className={`text-slate-400 font-medium leading-relaxed transition-all duration-700 px-4 sm:px-0 ${
                hasResults 
                  ? 'text-sm sm:text-base max-w-md mx-auto' 
                  : 'text-base sm:text-lg max-w-lg mx-auto'
              }`}>
                Download high-quality songs from Apple Music
              </p>
            </div>

            {/* 📱 Mobile-optimized search bar container */}
            <div className="w-full px-2 sm:px-0 max-w-2xl mx-auto pt-4 sm:pt-6">
              <SearchBar
                value={searchValue}
                onChange={setSearchValue}
                onSearch={handleSearch}
                isLoading={isLoading}
              />
            </div>

            {/* 📱 Mobile error display */}
            {error && (
              <div className="mt-3 sm:mt-4 mx-4 sm:mx-auto max-w-md p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                <p className="text-red-300 text-xs sm:text-sm font-medium">
                  Search failed: {error}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 📱 Mobile results section */}
        <div className={`
          transition-all duration-700 ease-in-out pb-24 sm:pb-20
          ${hasResults ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
        `}>
          <SearchResults 
            songs={songs} 
            isLoading={isLoading} 
            onDownload={addDownload} 
          />
        </div>
      </div>

      {/* 📱 Mobile-optimized download manager */}
      <DownloadManager 
        downloads={downloads}
        onUpdateDownload={(id, updates) => {
          if (updates.status === 'cancelled') {
            cancelDownload(id);
          }
        }}
        onRemoveDownload={removeDownload}
      />
    </div>
  );
}