'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Sparkles, Utensils, Coffee, Pizza, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '@/context/LanguageContext';

interface StoryScene {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  icon: React.ElementType;
  videoUrl: string;
  fallbackPoster: string;
  durationSeconds: number;
}

const STORY_SCENES: StoryScene[] = [
  {
    id: 'kitchen-pizza',
    title: 'Modern Kitchen & Pizza Oven',
    subtitle: 'Artisanal dough stretching & wood-fired baking',
    tag: '1. Kitchen Prep',
    icon: Pizza,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-pizzaiolo-putting-a-pizza-in-the-oven-41586-large.mp4',
    fallbackPoster: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1600&auto=format&fit=crop',
    durationSeconds: 7,
  },
  {
    id: 'served-fresh',
    title: 'Plated & Served Hot',
    subtitle: 'Fresh out of the oven to your table',
    tag: '2. Food Served',
    icon: Utensils,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-placing-a-freshly-baked-pizza-on-a-table-41588-large.mp4',
    fallbackPoster: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1600&auto=format&fit=crop',
    durationSeconds: 7,
  },
  {
    id: 'cafe-atmosphere',
    title: 'Café & Customer Dining',
    subtitle: 'Comfortable seating, lively chats & warm vibes',
    tag: '3. Guests Enjoying',
    icon: Users,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-friends-talking-and-enjoying-a-meal-in-a-restaurant-41528-large.mp4',
    fallbackPoster: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1600&auto=format&fit=crop',
    durationSeconds: 8,
  },
];

export const HeroBackgroundVideo: React.FC = () => {
  const { t } = useLanguage();
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);
  
  const currentScene = STORY_SCENES[currentSceneIndex];
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Cycle through scenes continuously
  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      setCurrentSceneIndex((prev) => (prev + 1) % STORY_SCENES.length);
    }, currentScene.durationSeconds * 1000);

    return () => clearTimeout(timer);
  }, [currentSceneIndex, isPlaying, currentScene.durationSeconds]);

  // Attempt video play when scene or playing state changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      if (isPlaying) {
        videoRef.current.play().catch(() => {
          // Autoplay policy or load fallback
          setVideoError(true);
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [currentSceneIndex, isPlaying]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
    setIsMuted(!isMuted);
  };

  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-[#0A0706]">
      {/* Video / Poster Background with AnimatePresence Crossfade */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScene.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
          className="absolute inset-0 w-full h-full"
        >
          {!videoError ? (
            <video
              ref={videoRef}
              src={currentScene.videoUrl}
              poster={currentScene.fallbackPoster}
              autoPlay
              muted={isMuted}
              playsInline
              loop={false}
              onError={() => setVideoError(true)}
              onEnded={() => {
                setCurrentSceneIndex((prev) => (prev + 1) % STORY_SCENES.length);
              }}
              className="w-full h-full object-cover object-center filter brightness-[0.55] contrast-[1.1] saturate-[1.1] scale-105"
            />
          ) : (
            <img
              src={currentScene.fallbackPoster}
              alt={currentScene.title}
              className="w-full h-full object-cover object-center filter brightness-[0.5] contrast-[1.1]"
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Subtle Overlay Gradients for Optimum Contrast & Readability */}
      {/* Left side gradient to keep text readable */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30 pointer-events-none" />
      {/* Top & bottom gradients to blend with header and next section */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-[#0A0706] pointer-events-none" />
      {/* Radial soft glow on bottom right to keep action visible */}
      <div className="absolute inset-0 bg-radial from-transparent via-transparent to-black/40 pointer-events-none" />

      {/* Story Narrative Progress & Controls Overlay (Bottom Center/Right) */}
      <div className="absolute bottom-6 left-4 right-4 sm:left-8 sm:right-8 z-20 flex flex-wrap items-center justify-between gap-4 pointer-events-auto">
        
        {/* Story Journey Badge & Timeline Bar */}
        <div className="flex items-center gap-3 bg-black/60 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-amber-500/20 shadow-2xl">
          <div className="flex items-center gap-2 pr-3 border-r border-white/10 text-amber-400 font-bold text-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t('videoStory.culinaryJourney')}</span>
          </div>

          <div className="flex items-center gap-2">
            {STORY_SCENES.map((scene, idx) => {
              const Icon = scene.icon;
              const isActive = idx === currentSceneIndex;
              const sceneTagKey = `videoStory.scene${idx + 1}`;
              const sceneTitleKey = `videoStory.title${idx + 1}`;
              return (
                <button
                  key={scene.id}
                  onClick={() => {
                    setCurrentSceneIndex(idx);
                    setIsPlaying(true);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/30 scale-105'
                      : 'bg-white/10 text-zinc-300 hover:bg-white/20'
                  }`}
                  title={t(sceneTitleKey)}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{t(sceneTagKey)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Video Control Buttons (Play/Pause & Mute) */}
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md p-1.5 rounded-2xl border border-amber-500/20 shadow-2xl ml-auto">
          <button
            onClick={togglePlay}
            className="p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title={isPlaying ? 'Pause Video Story' : 'Play Video Story'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <button
            onClick={toggleMute}
            className="p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

      </div>
    </div>
  );
};
