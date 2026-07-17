import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';
import Hls from 'hls.js';

interface LiveChannelPlayerProps {
  streamUrl: string;
  title: string;
}

export default function LiveChannelPlayer({ streamUrl, title }: LiveChannelPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);

  // Helper to extract YouTube ID and build embed link
  const getYouTubeEmbedUrl = (url?: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?autoplay=1&mute=0&rel=0`;
    }
    return null;
  };

  const youtubeEmbedUrl = getYouTubeEmbedUrl(streamUrl);
  const isYouTube = youtubeEmbedUrl !== null;

  // Video element event listeners and HLS loading
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isYouTube) return;

    let hls: Hls | null = null;

    // Apply current volume/mute settings
    video.volume = volume / 100;
    video.muted = isMuted;

    const isHls = (streamUrl || '').toLowerCase().includes('.m3u8');

    if (isHls) {
      if (Hls.isSupported()) {
        hls = new Hls({
          maxMaxBufferLength: 10,
          enableWorker: true,
          lowLatencyMode: true,
        });
        hls.loadSource(streamUrl);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (isPlaying) {
            video.play().catch((err) => console.log('HLS live play catch:', err));
          }
        });
        hls.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                hls?.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                hls?.recoverMediaError();
                break;
              default:
                break;
            }
          }
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = streamUrl;
        if (isPlaying) {
          video.play().catch(err => console.log('Native HLS live play catch:', err));
        }
      }
    } else {
      video.src = streamUrl;
      if (isPlaying) {
        video.play().catch(err => console.log('Normal live video play catch:', err));
      }
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [streamUrl, isYouTube]);

  // Adjust volume separately
  useEffect(() => {
    const video = videoRef.current;
    if (video && !isYouTube) {
      video.volume = volume / 100;
      video.muted = isMuted;
    }
  }, [volume, isMuted, isYouTube]);

  // Toggle Play / Pause for HTML5 video
  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video || isYouTube) {
      setIsPlaying(!isPlaying);
      return;
    }

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play().then(() => {
        setIsPlaying(true);
      }).catch(err => console.log('Live video play error:', err));
    }
  };

  if (isYouTube && youtubeEmbedUrl) {
    return (
      <iframe 
        src={youtubeEmbedUrl}
        title={title}
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <div className="relative w-full h-full group bg-black">
      <video 
        ref={videoRef}
        className="w-full h-full object-contain"
        onClick={handleTogglePlay}
        playsInline
        autoPlay
      />

      {/* Overlay play button when paused */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity duration-300 pointer-events-none">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleTogglePlay();
            }}
            className="w-16 h-16 bg-primary/95 hover:bg-primary text-white rounded-full flex items-center justify-center shadow-2xl transition-transform duration-300 transform hover:scale-110 cursor-pointer pointer-events-auto"
          >
            <Play className="w-8 h-8 fill-current ml-1" />
          </button>
        </div>
      )}

      {/* Custom Player controls bar (visible on hover) */}
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-4 flex justify-between items-center opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300 z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={handleTogglePlay}
            className="text-white hover:text-primary transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
          </button>

          {/* Volume slider */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setIsMuted(!isMuted);
              }}
              className="text-white hover:text-primary transition-colors cursor-pointer"
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                setIsMuted(false);
              }}
              className="w-16 md:w-24 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary"
            />
          </div>
        </div>

        {/* Status and Fullscreen */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded font-mono font-bold tracking-wider animate-pulse">
            LIVE
          </span>
          <button 
            onClick={() => {
              if (videoRef.current) {
                if (document.fullscreenElement) {
                  document.exitFullscreen();
                } else {
                  videoRef.current.requestFullscreen();
                }
              }
            }}
            className="text-white hover:text-primary transition-colors cursor-pointer"
            title="ملء الشاشة"
          >
            <Maximize className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
