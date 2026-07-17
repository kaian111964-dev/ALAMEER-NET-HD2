import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Maximize, Clock, Send, Star, Film, Monitor, Tv, Info, MessageSquare, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Hls from 'hls.js';
import { Show, Comment } from '../types';
import { LocalDB } from '../lib/db';

interface CinemaModalProps {
  show: Show | null;
  onClose: () => void;
}

export default function CinemaModal({ show, onClose }: CinemaModalProps) {
  if (!show) return null;

  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'comments'>('info');
  const [selectedSeasonIndex, setSelectedSeasonIndex] = useState(0);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [newComment, setNewComment] = useState('');
  const [commenterName, setCommenterName] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);

  // Helper to extract YouTube ID and build embed link
  const getYouTubeEmbedUrl = (url?: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?autoplay=1&mute=${isMuted ? 1 : 0}&rel=0`;
    }
    return null;
  };

  // Extract episodes for active season
  const currentSeason = show.seasons && show.seasons[selectedSeasonIndex];
  
  const episodes = currentSeason && currentSeason.episodes.length > 0
    ? currentSeason.episodes.map(ep => ({
        number: ep.number,
        title: ep.title || `الحلقة ${ep.number}`,
        duration: '45 دقيقة',
        description: ep.description || `أحداث مشوقة ومفاجآت غير متوقعة تدور في الحلقة ${ep.number} من المسلسل.`,
        videoUrl: ep.videoUrl
      }))
    : Array.from({ length: show.episodesCount || 10 }, (_, i) => ({
        number: i + 1,
        title: `الحلقة ${i + 1}`,
        duration: '45 دقيقة',
        description: `أحداث مشوقة ومفاجآت غير متوقعة تدور في الحلقة ${i + 1} من المسلسل.`,
        videoUrl: show.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }));

  // Find currently active episode's URL
  const currentEpisodeObj = episodes.find(ep => ep.number === selectedEpisode) || episodes[0];
  const activeVideoUrl = show.type === 'فيلم' 
    ? (show.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4')
    : (currentEpisodeObj?.videoUrl || show.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');

  // Determine actual video source and type
  const isYouTube = activeVideoUrl ? getYouTubeEmbedUrl(activeVideoUrl) !== null : false;
  const youtubeEmbedUrl = activeVideoUrl ? getYouTubeEmbedUrl(activeVideoUrl) : null;
  const videoSrc = activeVideoUrl;

  useEffect(() => {
    // Load comments from LocalDB
    setComments(LocalDB.getCommentsFor(show.id));
    
    // Reset player state on show change
    setIsPlaying(false);
    setCurrentTime(0);
    setSelectedSeasonIndex(0);
    setSelectedEpisode(1);
  }, [show.id]);

  // Video element event listeners and HLS / MP4 loading
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isYouTube) return;

    let hls: Hls | null = null;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration || 0);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('ended', handleEnded);

    // Apply current volume/mute settings
    video.volume = volume / 100;
    video.muted = isMuted;

    const isHls = (videoSrc || '').toLowerCase().includes('.m3u8');

    if (isHls) {
      if (Hls.isSupported()) {
        hls = new Hls({
          maxMaxBufferLength: 10,
          enableWorker: true,
          lowLatencyMode: true,
        });
        hls.loadSource(videoSrc);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (isPlaying) {
            video.play().catch((err) => console.log('HLS play catch:', err));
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
        video.src = videoSrc;
        if (isPlaying) {
          video.play().catch(err => console.log('Native HLS play catch:', err));
        }
      }
    } else {
      video.src = videoSrc;
      if (isPlaying) {
        video.play().catch(err => console.log('Normal video play catch:', err));
      }
    }

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('ended', handleEnded);
      if (hls) {
        hls.destroy();
      }
    };
  }, [videoSrc, isYouTube]);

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
      }).catch(err => console.log('Video play error:', err));
    }
  };

  const handleTimelineChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (videoRef.current && !isYouTube) {
      videoRef.current.currentTime = val;
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const author = commenterName.trim() || 'متابع مجهول';
    const commentItem: Comment = {
      id: `comment_${Date.now()}`,
      author,
      text: newComment,
      date: new Date().toLocaleDateString('ar-EG'),
      rating: 5
    };

    LocalDB.addComment(show.id, commentItem);
    setComments(LocalDB.getCommentsFor(show.id));
    setNewComment('');
    setCommenterName('');
  };

  // Time Formatter
  const formatTime = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = Math.floor(secs % 60);
    return `${hrs > 0 ? hrs + ':' : ''}${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 animate-fadeIn text-right" dir="rtl">
      {/* Back button and page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-800">
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-opacity-90 text-white rounded-xl transition-all cursor-pointer text-xs font-bold shadow-lg shadow-primary/20 self-start"
        >
          <ArrowRight className="w-4 h-4" />
          <span>الرجوع للصفحة السابقة</span>
        </button>
        
        <div className="flex items-center gap-3">
          {show.type === 'مسلسل' ? (
            <Tv className="w-6 h-6 text-primary animate-bounce" />
          ) : (
            <Film className="w-6 h-6 text-primary animate-pulse" />
          )}
          <h1 className="text-xl md:text-2xl font-bold text-white">
            {show.title} {show.type === 'مسلسل' && ` - الحلقة ${selectedEpisode}`}
          </h1>
        </div>
      </div>

      <div className="relative w-full bg-[#1E293B]/20 rounded-xl overflow-hidden shadow-2xl border border-gray-800 flex flex-col">

        {/* Media / Video Player */}
        <div className="relative aspect-video w-full bg-black group overflow-hidden border-b border-gray-900">
          
          {isYouTube && youtubeEmbedUrl ? (
            /* YouTube embed playing mode */
            <iframe 
              src={youtubeEmbedUrl}
              title={show.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            /* HTML5 Video playing mode */
            <>
              <video 
                ref={videoRef}
                src={videoSrc}
                className="w-full h-full object-contain"
                onClick={handleTogglePlay}
                playsInline
              />

              {/* Overlay play button when paused */}
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity duration-300 pointer-events-none">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTogglePlay();
                    }}
                    className="w-20 h-20 bg-primary/95 hover:bg-primary text-white rounded-full flex items-center justify-center shadow-2xl transition-transform duration-300 transform hover:scale-110 cursor-pointer pointer-events-auto"
                  >
                    <Play className="w-9 h-9 fill-current ml-1" />
                  </button>
                </div>
              )}

              {/* Custom Player controls bar (visible on hover) */}
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-4 flex flex-col gap-3 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300 z-20">
                {/* Timeline Slider */}
                <div className="flex items-center gap-3 w-full">
                  <span className="text-xs font-mono text-gray-300">{formatTime(currentTime)}</span>
                  <input
                    type="range"
                    min="0"
                    max={duration || 100}
                    value={currentTime}
                    onChange={handleTimelineChange}
                    className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <span className="text-xs font-mono text-gray-300">{formatTime(duration)}</span>
                </div>

                {/* Playback Controls */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={handleTogglePlay}
                      className="text-white hover:text-primary transition-colors cursor-pointer"
                    >
                      {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
                    </button>

                    {/* Volume slider */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setIsMuted(!isMuted);
                          if (videoRef.current) videoRef.current.muted = !isMuted;
                        }}
                        className="text-white hover:text-primary transition-colors cursor-pointer"
                      >
                        {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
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
                          if (videoRef.current) {
                            videoRef.current.volume = v / 100;
                            videoRef.current.muted = false;
                          }
                        }}
                        className="w-16 md:w-24 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary"
                      />
                    </div>
                  </div>

                  {/* Status Tags */}
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded font-mono font-bold tracking-wider">
                      FHD 1080P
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
                    >
                      <Maximize className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Content Details Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 bg-[#0F172A] border-t border-gray-800">
          
          {/* Tab Content & Show Information */}
          <div className="lg:col-span-2 p-4 md:p-6 border-l border-gray-800/60">
            {/* Tabs selector */}
            <div className="flex border-b border-gray-800 mb-6">
              <button
                onClick={() => setActiveTab('info')}
                className={`pb-3 px-4 font-bold text-sm transition-all relative cursor-pointer ${
                  activeTab === 'info' ? 'text-primary' : 'text-gray-400 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  <span>عن العمل</span>
                </span>
                {activeTab === 'info' && (
                  <motion.div layoutId="activeCinemaTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('comments')}
                className={`pb-3 px-4 font-bold text-sm transition-all relative cursor-pointer ${
                  activeTab === 'comments' ? 'text-primary' : 'text-gray-400 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  <span>التعليقات والآراء ({comments.length})</span>
                </span>
                {activeTab === 'comments' && (
                  <motion.div layoutId="activeCinemaTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
            </div>

            {/* Tab: Info */}
            {activeTab === 'info' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="bg-primary/20 text-primary text-xs px-3 py-1 rounded-full font-bold">
                    {show.type}
                  </span>
                  <span className="bg-gray-800 text-gray-300 text-xs px-3 py-1 rounded-full">
                    {show.category}
                  </span>
                  <span className="text-gray-400 text-xs flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {show.year}
                  </span>
                  {show.rating && (
                    <span className="text-amber-400 text-xs flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {show.rating}
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold text-white">{show.title}</h3>
                <p className="text-gray-300 text-sm md:text-base leading-relaxed">
                  {show.description}
                </p>

                {/* Additional Cast Info */}
                <div className="pt-4 border-t border-gray-800">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">طاقم العمل والتمثيل</h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    بطولة نخبة من ألمع النجوم العرب والبوليووديين، تأليف وسيناريو كبار الكتاب العرب، وإخراج حائز على العديد من الجوائز المرموقة.
                  </p>
                </div>
              </div>
            )}

            {/* Tab: Comments */}
            {activeTab === 'comments' && (
              <div className="space-y-6">
                {/* Form to submit review */}
                <form onSubmit={handleAddComment} className="space-y-3 bg-gray-900/60 p-4 rounded-lg border border-gray-800">
                  <h4 className="text-xs font-bold text-primary">أضف رأيك وتقييمك</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="اسمك الكريم"
                      value={commenterName}
                      onChange={(e) => setCommenterName(e.target.value)}
                      className="bg-gray-800 text-white border border-gray-700 rounded p-2 text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="اكتب تعليقك هنا..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="bg-gray-800 text-white border border-gray-700 rounded p-2 text-xs flex-grow focus:outline-none focus:border-primary"
                      required
                    />
                    <button
                      type="submit"
                      className="bg-primary hover:bg-opacity-90 text-white px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>إرسال</span>
                    </button>
                  </div>
                </form>

                {/* Comments List */}
                <div className="space-y-4 max-h-[250px] overflow-y-auto pr-1">
                  {comments.length === 0 ? (
                    <p className="text-xs text-gray-500 text-center py-4">لا توجد تعليقات بعد. كن أول من يشارك رأيه!</p>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id} className="bg-gray-900/30 p-3 rounded-lg border border-gray-800/60 flex flex-col gap-1.5 animate-fadeIn">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-gray-200">{comment.author}</span>
                          <span className="text-[10px] text-gray-500">{comment.date}</span>
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed">{comment.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Episode Sidebar Selector */}
          <div className="p-4 md:p-6 bg-gray-900/40">
            {show.type === 'مسلسل' ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-2 pb-2 border-b border-gray-800">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-sm text-amber-400">حلقات المسلسل</h3>
                    <span className="text-xs text-gray-400">
                      {show.seasons && show.seasons.length > 0 
                        ? `${show.seasons.reduce((acc, s) => acc + s.episodes.length, 0)} حلقة` 
                        : `${show.episodesCount || 10} حلقة`}
                    </span>
                  </div>

                  {/* Seasons Pilled-Tabs selector */}
                  {show.seasons && show.seasons.length > 1 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
                      {show.seasons.map((season, sIdx) => (
                        <button
                          key={season.id}
                          type="button"
                          onClick={() => {
                            setSelectedSeasonIndex(sIdx);
                            setSelectedEpisode(season.episodes[0]?.number || 1);
                            setIsPlaying(false);
                            setCurrentTime(0);
                            if (videoRef.current) {
                              videoRef.current.currentTime = 0;
                              videoRef.current.pause();
                            }
                          }}
                          className={`px-3 py-1 text-[10px] font-black rounded-full shrink-0 border transition-all cursor-pointer ${
                            selectedSeasonIndex === sIdx
                              ? 'bg-amber-500 border-amber-500 text-black shadow-md shadow-amber-500/20'
                              : 'bg-gray-800/60 hover:bg-gray-800 border-gray-700/60 text-gray-300'
                          }`}
                        >
                          {season.title || `الموسم ${season.number}`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Scrollable list of episodes */}
                <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
                  {episodes.map((ep) => (
                    <button
                      key={ep.number}
                      onClick={() => {
                        setSelectedEpisode(ep.number);
                        setIsPlaying(false);
                        setCurrentTime(0);
                        if (videoRef.current) {
                          videoRef.current.currentTime = 0;
                          videoRef.current.pause();
                        }
                      }}
                      className={`w-full text-right p-2.5 rounded border transition-all flex flex-col gap-1 cursor-pointer ${
                        selectedEpisode === ep.number
                          ? 'bg-primary/20 border-primary text-white'
                          : 'bg-gray-800/40 hover:bg-gray-800 border-transparent text-gray-300'
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="text-xs font-bold">{ep.title}</span>
                        <span className="text-[10px] text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {ep.duration}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 line-clamp-1">{ep.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4 flex flex-col justify-center items-center h-full py-8 text-center">
                <Film className="w-12 h-12 text-primary opacity-30 mb-2" />
                <h4 className="font-bold text-sm text-white">فيلم سينمائي كامل</h4>
                <p className="text-xs text-gray-400 px-4 leading-relaxed">
                  هذا المحتوى متوفر للعرض كفيلم سينمائي مستقل وبجودة فائقة وبدون أي فواصل إعلانية.
                </p>
                <div className="mt-4 text-xs bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg p-3">
                  انقر على زر التشغيل الرئيسي للبدء في الاستمتاع بالفيلم.
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
