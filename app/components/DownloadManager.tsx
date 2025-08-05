"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { Download, CheckCircle, Loader2, AlertCircle, Pause, X, ChevronUp, ChevronDown } from "lucide-react";

type Song = {
  name: string;
  artistName: string;
  albumName: string;
  artwork: { url: string };
  url?: string;
};

type DownloadItem = {
  id: string;
  song: Song;
  progress: number;
  status: 'processing' | 'downloading' | 'success' | 'error' | 'cancelled';
  xhr?: XMLHttpRequest;
};

type DownloadManagerProps = {
  downloads: DownloadItem[];
  onUpdateDownload: (id: string, updates: Partial<DownloadItem>) => void;
  onRemoveDownload: (id: string) => void;
};

export function useDownloadManager() {
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const xhrRefs = useRef<Map<string, XMLHttpRequest>>(new Map());

  const addDownload = async (song: Song) => {
    const downloadId = `${song.name}-${song.artistName}-${Date.now()}`;
    
    const newDownload: DownloadItem = {
      id: downloadId,
      song,
      progress: 0,
      status: 'processing'
    };

    setDownloads(prev => [...prev, newDownload]);

    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          songUrl: song.url,
          songName: song.name,
          artistName: song.artistName,
        }),
      });

      if (!response.ok) {
        throw new Error('Download request failed');
      }

      const result = await response.json();
      
      if (!result.downloadUrl) {
        throw new Error('No download URL received');
      }

      updateDownload(downloadId, { status: 'downloading' });
      await startFileDownload(result.downloadUrl, `${song.artistName} - ${song.name}.mp3`, downloadId);
      
      updateDownload(downloadId, { status: 'success', progress: 100 });
      
      setTimeout(() => {
        removeDownload(downloadId);
      }, 5000);

    } catch (error: any) {
      if (error.message !== 'cancelled') {
        updateDownload(downloadId, { status: 'error' });
      }
    }
  };

  const startFileDownload = async (url: string, filename: string, downloadId: string) => {
    return new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhrRefs.current.set(downloadId, xhr);

      xhr.open('GET', url, true);
      xhr.responseType = 'blob';

      xhr.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          updateDownload(downloadId, { progress });
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const blob = xhr.response;
          const downloadUrl = window.URL.createObjectURL(blob);
          
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(downloadUrl);
          
          xhrRefs.current.delete(downloadId);
          resolve();
        } else {
          xhrRefs.current.delete(downloadId);
          reject(new Error(`Server error: ${xhr.status}`));
        }
      };

      xhr.onerror = () => {
        xhrRefs.current.delete(downloadId);
        reject(new Error('Network error'));
      };

      xhr.ontimeout = () => {
        xhrRefs.current.delete(downloadId);
        reject(new Error('Download timeout'));
      };

      xhr.onabort = () => {
        xhrRefs.current.delete(downloadId);
        reject(new Error('cancelled'));
      };

      xhr.timeout = 300000;
      xhr.send();
    });
  };

  const updateDownload = (id: string, updates: Partial<DownloadItem>) => {
    setDownloads(prev => prev.map(d => 
      d.id === id ? { ...d, ...updates } : d
    ));
  };

  const cancelDownload = (id: string) => {
    const xhr = xhrRefs.current.get(id);
    if (xhr) {
      xhr.abort();
      xhrRefs.current.delete(id);
    }
    updateDownload(id, { status: 'cancelled' });
  };

  const removeDownload = (id: string) => {
    const xhr = xhrRefs.current.get(id);
    if (xhr) {
      xhr.abort();
      xhrRefs.current.delete(id);
    }
    setDownloads(prev => prev.filter(d => d.id !== id));
  };

  return {
    downloads,
    addDownload,
    cancelDownload,
    removeDownload
  };
}

export function DownloadManager({ downloads, onUpdateDownload, onRemoveDownload }: DownloadManagerProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  
  if (downloads.length === 0) return null;

  const activeDownloads = downloads.filter(d => d.status === 'processing' || d.status === 'downloading');
  const completedDownloads = downloads.filter(d => d.status === 'success' || d.status === 'error' || d.status === 'cancelled');

  return (
    <>
      {/* 📱 Mobile-first download manager */}
      <div 
        className="fixed z-[999999] transition-all duration-300
        bottom-4 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-6 sm:w-80"
      >
        {/* 📱 Mobile-optimized header */}
        <div className="bg-black/80 sm:bg-black/70 backdrop-blur-md border border-white/20 rounded-t-xl p-3 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-white font-medium text-sm">
                <span className="hidden sm:inline">Downloads ({downloads.length})</span>
                <span className="sm:hidden">{downloads.length} files</span>
              </span>
              {activeDownloads.length > 0 && (
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
              )}
            </div>
            
            <div className="flex items-center gap-2">
              {completedDownloads.length > 0 && (
                <button 
                  onClick={() => completedDownloads.forEach(d => onRemoveDownload(d.id))}
                  className="text-white/60 hover:text-white/90 text-xs transition-colors px-2 py-1 rounded hover:bg-white/10 active:bg-white/20"
                  style={{ touchAction: 'manipulation' }}
                  title="Clear completed downloads"
                >
                  Clear
                </button>
              )}
              
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="text-white/60 hover:text-white/90 transition-colors p-1.5 sm:p-1 rounded hover:bg-white/10 active:bg-white/20"
                title={isMinimized ? "Show downloads" : "Minimize downloads"}
                style={{ touchAction: 'manipulation' }}
              >
                {isMinimized ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
          </div>
        </div>

        {/* 📱 Mobile download list */}
        {!isMinimized && (
          <div className="bg-black/80 sm:bg-black/50 backdrop-blur-md border-x border-b border-white/10 rounded-b-xl shadow-2xl">
            <div className="space-y-0 max-h-60 sm:max-h-80 overflow-y-auto">
              {downloads.map((download, index) => (
                <DownloadCard 
                  key={download.id} 
                  download={download} 
                  isLast={index === downloads.length - 1}
                  onCancel={() => onUpdateDownload(download.id, { status: 'cancelled' })}
                  onRemove={() => onRemoveDownload(download.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function DownloadCard({ 
  download, 
  isLast,
  onCancel, 
  onRemove 
}: { 
  download: DownloadItem; 
  isLast: boolean;
  onCancel: () => void;
  onRemove: () => void;
}) {
  const getStatusConfig = () => {
    switch (download.status) {
      case 'processing': 
        return {
          bgColor: 'hover:bg-yellow-500/5 active:bg-yellow-500/10',
          icon: <Loader2 size={14} className="sm:w-4 sm:h-4 text-yellow-400 animate-spin" />,
          text: 'Preparing...',
          showCancel: true
        };
      case 'downloading': 
        return {
          bgColor: 'hover:bg-blue-500/5 active:bg-blue-500/10',
          icon: <Download size={14} className="sm:w-4 sm:h-4 text-blue-400" />,
          text: `${download.progress}%`,
          showCancel: true
        };
      case 'success': 
        return {
          bgColor: 'hover:bg-green-500/5 active:bg-green-500/10',
          icon: <CheckCircle size={14} className="sm:w-4 sm:h-4 text-green-400" />,
          text: 'Downloaded!',
          showCancel: false
        };
      case 'error': 
        return {
          bgColor: 'hover:bg-red-500/5 active:bg-red-500/10',
          icon: <AlertCircle size={14} className="sm:w-4 sm:h-4 text-red-400" />,
          text: 'Failed',
          showCancel: false
        };
      case 'cancelled': 
        return {
          bgColor: 'hover:bg-gray-500/5 active:bg-gray-500/10',
          icon: <Pause size={14} className="sm:w-4 sm:h-4 text-gray-400" />,
          text: 'Cancelled',
          showCancel: false
        };
      default:
        return {
          bgColor: 'hover:bg-gray-500/5',
          icon: <AlertCircle size={14} className="sm:w-4 sm:h-4 text-gray-400" />,
          text: 'Unknown',
          showCancel: false
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <div className={`p-2.5 sm:p-3 transition-all duration-200 ${statusConfig.bgColor} ${!isLast ? 'border-b border-white/5' : ''}`}>
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* 📱 Mobile-optimized album art */}
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-md sm:rounded-lg overflow-hidden flex-shrink-0">
          <Image
            src={normalizeArtwork(download.song.artwork?.url)}
            alt={download.song.name}
            width={40}
            height={40}
            className="object-cover w-full h-full"
          />
        </div>

        {/* 📱 Mobile-optimized song info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-1">
            <div className="flex-1 min-w-0 pr-2">
              <p className="text-white text-xs sm:text-sm font-medium line-clamp-1">
                {download.song.name}
              </p>
              <p className="text-white/70 text-[11px] sm:text-xs line-clamp-1 mt-0.5">
                {download.song.artistName}
              </p>
            </div>
            
            {/* 📱 Mobile-friendly action button */}
            <div className="flex-shrink-0">
              {statusConfig.showCancel ? (
                <button
                  onClick={onCancel}
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center hover:bg-red-500/30 active:bg-red-500/40 transition-all duration-200 active:scale-90"
                  title="Cancel download"
                  style={{ touchAction: 'manipulation' }}
                >
                  <X size={10} className="sm:w-3 sm:h-3 text-red-400" />
                </button>
              ) : (
                <button
                  onClick={onRemove}
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center hover:bg-white/20 active:bg-white/30 transition-all duration-200 active:scale-90"
                  title="Remove from list"
                  style={{ touchAction: 'manipulation' }}
                >
                  <X size={10} className="sm:w-3 sm:h-3 text-white/60" />
                </button>
              )}
            </div>
          </div>

          {/* 📱 Mobile progress bar */}
          {download.status === 'downloading' && (
            <div className="w-full bg-white/10 rounded-full h-1 sm:h-1.5 mb-2">
              <div 
                className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full transition-all duration-300"
                style={{ width: `${download.progress}%` }}
              />
            </div>
          )}

          {/* 📱 Mobile status row */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {statusConfig.icon}
            <span className="text-white/80 text-[10px] sm:text-xs font-medium">
              {statusConfig.text}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function normalizeArtwork(url?: string) {
  if (!url) return "/placeholder.png";
  return url.replace("{w}", "300").replace("{h}", "300");
}