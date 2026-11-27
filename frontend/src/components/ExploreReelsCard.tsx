import { useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Film } from 'lucide-react';
import type { Profile } from '../types';
import ProfileImage from './ProfileImage';

interface ExploreReelsCardProps {
  profile: Profile;
}

export default function ExploreReelsCard({ profile }: ExploreReelsCardProps) {
  const photos =
    profile.photos && profile.photos.length > 0 ? profile.photos : [profile.photoUrl];
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientHeight === 0) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    if (idx !== activeIndex && idx >= 0 && idx < photos.length) {
      setActiveIndex(idx);
    }
  };

  const scrollToSlide = (idx: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(photos.length - 1, idx));
    el.scrollTo({ top: clamped * el.clientHeight, behavior: 'smooth' });
  };

  return (
    <aside
      className="explore-side-card explore-side-card--left"
      aria-label={`${profile.name} photo moments`}
    >
      <div className="reels-header">
        <span className="reels-badge">
          <Film size={13} color="#ff3377" />
          <span>{profile.name.split(' ')[0]}&apos;s Moments</span>
        </span>
        <span className="reels-counter">
          {activeIndex + 1} / {photos.length}
        </span>
      </div>

      {/* Vertically Scrollable Reels Container */}
      <div
        ref={scrollerRef}
        className="reels-scroller"
        onScroll={handleScroll}
        tabIndex={0}
        role="region"
        aria-label="Scrollable profile photos"
      >
        {photos.map((url, idx) => (
          <div
            key={`${profile.id}-reel-${idx}`}
            className={`reels-slide ${idx === activeIndex ? 'is-current' : ''}`}
          >
            <ProfileImage
              src={url}
              alt={`${profile.name} photo ${idx + 1}`}
              name={profile.name}
              className="reels-slide-img"
            />
            <div className="reels-slide-scrim" />
            <div className="reels-slide-caption">
              <span>Moment #{idx + 1}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Right-edge iOS glass progress bars */}
      <div className="reels-dots" aria-hidden="true">
        {photos.map((_, idx) => (
          <span
            key={idx}
            className={`reels-dot ${idx === activeIndex ? 'is-active' : ''}`}
          />
        ))}
      </div>

      {/* Quick Up/Down Reel Stepper */}
      <div className="reels-controls">
        <button
          type="button"
          className="reels-nav-btn"
          onClick={() => scrollToSlide(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous photo"
        >
          <ChevronUp size={16} />
        </button>
        <button
          type="button"
          className="reels-nav-btn"
          onClick={() => scrollToSlide(activeIndex + 1)}
          disabled={activeIndex === photos.length - 1}
          aria-label="Next photo"
        >
          <ChevronDown size={16} />
        </button>
      </div>
    </aside>
  );
}
