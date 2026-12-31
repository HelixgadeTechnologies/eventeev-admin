'use client';

import { useEffect } from 'react';
import { X, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface LightboxProfile {
  src?: string;
  name: string;
  subtitle?: string;
  badge?: string;
}

interface AvatarLightboxProps {
  profile: LightboxProfile | null;
  onClose: () => void;
}

export default function AvatarLightbox({ profile, onClose }: AvatarLightboxProps) {
  useEffect(() => {
    if (!profile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [profile, onClose]);

  return (
    <AnimatePresence>
      {profile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-xs cursor-zoom-out"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white rounded-3xl p-4 sm:p-5 shadow-2xl border border-black/[0.08] max-w-md w-full cursor-default"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-black/[0.06]">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#1C1C1C] truncate">
                    {profile.name}
                  </h3>
                  {profile.badge && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#FFF1E6] text-orange-700 shrink-0">
                      {profile.badge}
                    </span>
                  )}
                </div>
                {profile.subtitle && (
                  <p className="text-xs text-black/45 truncate mt-0.5">{profile.subtitle}</p>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {profile.src && (
                  <a
                    href={profile.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open full image in new tab"
                    className="p-1.5 rounded-xl text-black/45 hover:text-orange-600 hover:bg-[#FFF1E6] transition-colors"
                  >
                    <ExternalLink size={16} />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close enlarged profile photo"
                  className="p-1.5 rounded-xl text-black/45 hover:text-[#1C1C1C] hover:bg-black/[0.05] transition-colors cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* Enlarged Image Area */}
            <div className="w-full aspect-square max-h-[70vh] rounded-2xl overflow-hidden bg-[#F7F9FB] flex items-center justify-center">
              {profile.src ? (
                <img
                  src={profile.src}
                  alt={profile.name}
                  className="w-full h-full object-contain bg-[#1C1C1C]/5"
                />
              ) : (
                <div className="w-full h-full bg-[#FFF1E6] text-orange-600 flex items-center justify-center text-7xl font-semibold select-none">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
