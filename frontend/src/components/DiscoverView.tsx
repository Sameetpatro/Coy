import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, RefreshCw, Sparkles, Users, X } from 'lucide-react';
import type { DiscoverSegment, MatchProfile, Profile, SwipeDirection } from '../types';
import SwipeCard, { type SwipeCardHandle } from './SwipeCard';
import MatchesView from './MatchesView';
import NetworkFlowOverlay from './NetworkFlowOverlay';
import ExploreReelsCard from './ExploreReelsCard';
import ExploreDetailsCard from './ExploreDetailsCard';
import LaptopReceptacleLayer from './LaptopReceptacleLayer';
import {
  playGlassTapSound,
  playNetworkBloomSound,
  playThanosSnapSound,
  playTwerkSwipeSound,
} from '../utils/sounds';

interface DiscoverViewProps {
  profiles: Profile[];
  matches: MatchProfile[];
  loadingFeed: boolean;
  loadingMatches: boolean;
  segment: DiscoverSegment;
  onSegmentChange: (segment: DiscoverSegment) => void;
  onSwipe: (profile: Profile, direction: SwipeDirection) => Promise<void>;
  onResetDemo: () => Promise<void>;
  onSwipeAuraChange: (ratio: number) => void;
  onHoldingNetworkChange: (holding: boolean) => void;
  onExploreOpenChange: (explored: boolean) => void;
}

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  rot: number;
  emoji: string;
}

export default function DiscoverView({
  profiles,
  matches,
  loadingFeed,
  loadingMatches,
  segment,
  onSegmentChange,
  onSwipe,
  onResetDemo,
  onSwipeAuraChange,
  onHoldingNetworkChange,
  onExploreOpenChange,
}: DiscoverViewProps) {
  const [dragRatio, setDragRatio] = useState(0);
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const [hoveredDropZone, setHoveredDropZone] = useState<SwipeDirection | null>(null);
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [resetting, setResetting] = useState(false);

  const [heldProfile, setHeldProfile] = useState<Profile | null>(null);
  const [networkPhase, setNetworkPhase] = useState<'idle' | 'active' | 'dissolving'>('idle');
  const [exploredProfileId, setExploredProfileId] = useState<number | null>(null);

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [committingDirection, setCommittingDirection] = useState<SwipeDirection | null>(null);

  const topCardRef = useRef<SwipeCardHandle | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const particleIdRef = useRef(0);
  const dissolveTimerRef = useRef<number | null>(null);

  const topProfile = profiles[0] ?? null;
  const visibleStack = profiles.slice(0, 3);
  const isHolding = networkPhase !== 'idle';
  const isExplored = Boolean(topProfile && exploredProfileId === topProfile.id && segment === 'swipe');

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    onHoldingNetworkChange(isHolding);
  }, [isHolding, onHoldingNetworkChange]);

  useEffect(() => {
    onExploreOpenChange(isExplored);
  }, [isExplored, onExploreOpenChange]);

  useEffect(() => {
    return () => {
      if (dissolveTimerRef.current !== null) {
        window.clearTimeout(dissolveTimerRef.current);
      }
    };
  }, []);

  const spawnBurst = useCallback((direction: SwipeDirection) => {
    const rect = stageRef.current?.getBoundingClientRect();
    const originX = rect
      ? rect.left + rect.width * (direction === 'like' ? 0.72 : 0.28)
      : window.innerWidth / 2;
    const originY = rect ? rect.top + rect.height * 0.45 : window.innerHeight / 2;

    const glyphs =
      direction === 'like' ? ['💖', '✨', '🩷', '🔥', '💘'] : ['💨', '⚡', '👋', '✌️'];
    const batch: BurstParticle[] = Array.from({ length: 7 }, (_, i) => {
      particleIdRef.current += 1;
      const angle = (Math.PI * 2 * i) / 7 + (Math.random() - 0.5) * 0.4;
      const dist = 60 + Math.random() * 85;
      return {
        id: particleIdRef.current,
        x: originX,
        y: originY,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist - 40,
        rot: (Math.random() - 0.5) * 90,
        emoji: glyphs[i % glyphs.length],
      };
    });

    setParticles((prev) => [...prev, ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 720);
  }, []);

  const handleSwipeStart = useCallback(
    (_profile: Profile, direction: SwipeDirection) => {
      setExploredProfileId(null);
      playTwerkSwipeSound(direction);
      if (isDesktop) {
        setCommittingDirection(direction);
      }
    },
    [isDesktop]
  );

  const handleCardSwipeComplete = useCallback(
    (profile: Profile, direction: SwipeDirection) => {
      setDragRatio(0);
      setIsDraggingCard(false);
      setHoveredDropZone(null);
      onSwipeAuraChange(0);
      setCommittingDirection(null);
      spawnBurst(direction);
      void onSwipe(profile, direction);
    },
    [onSwipe, onSwipeAuraChange, spawnBurst]
  );

  const handleDragProgress = useCallback(
    (ratio: number, zone: SwipeDirection | null, dragging: boolean) => {
      setDragRatio(ratio);
      setIsDraggingCard(dragging);
      setHoveredDropZone(zone);
      onSwipeAuraChange(ratio);
    },
    [onSwipeAuraChange]
  );

  const handleHoldStart = useCallback((profile: Profile) => {
    if (dissolveTimerRef.current !== null) {
      window.clearTimeout(dissolveTimerRef.current);
      dissolveTimerRef.current = null;
    }
    setExploredProfileId(null);
    setHeldProfile(profile);
    setNetworkPhase('active');
    playNetworkBloomSound();
  }, []);

  const handleHoldEnd = useCallback(() => {
    setNetworkPhase((prev) => {
      if (prev !== 'active') return prev;
      playThanosSnapSound();
      return 'dissolving';
    });

    dissolveTimerRef.current = window.setTimeout(() => {
      setNetworkPhase('idle');
      setHeldProfile(null);
      dissolveTimerRef.current = null;
    }, 340);
  }, []);

  const handleToggleExplore = useCallback(() => {
    if (!topProfile) return;
    playGlassTapSound();
    setExploredProfileId((prev) => (prev === topProfile.id ? null : topProfile.id));
  }, [topProfile]);

  const triggerButtonSwipe = useCallback((direction: SwipeDirection) => {
    if (!topCardRef.current) return;
    topCardRef.current.triggerSwipe(direction);
  }, []);

  useEffect(() => {
    if (segment !== 'swipe' || !topProfile) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        triggerButtonSwipe('pass');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        triggerButtonSwipe('like');
      } else if (e.key === 'Escape' && exploredProfileId !== null) {
        setExploredProfileId(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exploredProfileId, segment, topProfile, triggerButtonSwipe]);

  const handleReset = async () => {
    setResetting(true);
    playGlassTapSound();
    try {
      await onResetDemo();
    } finally {
      setResetting(false);
    }
  };

  return (
    <section aria-label="Discover" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      {/* iOS Glass Segmented Control (slides up off-screen during press-and-hold) */}
      <div className={`segmented-wrap ui-slide-top ${isHolding ? 'is-slid-away' : ''}`}>
        <div className="segmented-pill ios-glass" role="tablist" aria-label="Discover sections">
          <div
            className={`segmented-thumb ${segment === 'matches' ? 'is-matches' : ''}`}
            aria-hidden="true"
          />

          <button
            type="button"
            role="tab"
            aria-selected={segment === 'swipe'}
            className={`segmented-btn ${segment === 'swipe' ? 'is-active' : ''}`}
            onClick={() => {
              if (segment !== 'swipe') {
                playGlassTapSound();
                onSegmentChange('swipe');
              }
            }}
          >
            <Sparkles size={15} />
            <span>Discover</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={segment === 'matches'}
            className={`segmented-btn ${segment === 'matches' ? 'is-active' : ''}`}
            onClick={() => {
              if (segment !== 'matches') {
                playGlassTapSound();
                setExploredProfileId(null);
                onSegmentChange('matches');
              }
            }}
          >
            <Users size={15} />
            <span>Matches</span>
            {matches.length > 0 && <span className="match-count-badge">{matches.length}</span>}
          </button>
        </div>
      </div>

      {segment === 'matches' ? (
        <MatchesView
          matches={matches}
          loading={loadingMatches}
          onGoToSwipe={() => {
            playGlassTapSound();
            onSegmentChange('swipe');
          }}
        />
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {/* Trio Stage: Center Card + Left Reels & Right Details Cards animated from center */}
          <div className={`explore-trio-shell ${isExplored ? 'is-explored' : ''}`}>
            {/* Left Reels Card (slides from center -> left) */}
            {topProfile && !loadingFeed && (
              <div
                className={`explore-slot explore-slot--left ${
                  isExplored && !isHolding ? 'is-open' : ''
                }`}
                aria-hidden={!isExplored}
              >
                <ExploreReelsCard profile={topProfile} />
              </div>
            )}

            {/* Center Swipe Deck Stage */}
            <div
              ref={stageRef}
              className={`deck-stage ${isHolding ? 'is-holding-stage' : ''} ${
                isDraggingCard ? 'is-dragging-stage' : ''
              }`}
            >
              {loadingFeed ? (
                <div
                  className="ios-glass-strong"
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: 32,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 999,
                      background: '#ffe8f1',
                      border: '2px solid #111118',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ff3377',
                    }}
                  >
                    <Heart size={22} fill="#ff3377" />
                  </div>
                  <p style={{ margin: 0, fontWeight: 700, color: '#5a5a68' }}>
                    Finding people near you...
                  </p>
                </div>
              ) : visibleStack.length === 0 ? (
                <div
                  className="ios-glass-strong"
                  style={{
                    width: '100%',
                    borderRadius: 32,
                    padding: '36px 24px',
                    textAlign: 'center',
                    border: '2px solid #111118',
                    boxShadow: '0 6px 0 #111118, 0 24px 48px -18px rgba(17,17,24,0.18)',
                    background:
                      'linear-gradient(175deg, rgba(234,226,255,0.88) 0%, rgba(255,255,255,0.92) 56%, rgba(247,220,92,0.35) 100%)',
                  }}
                >
                  <div
                    style={{
                      width: 72,
                      height: 72,
                      margin: '0 auto 16px',
                      borderRadius: 24,
                      background: '#ff3377',
                      border: '2px solid #111118',
                      boxShadow: '0 4px 0 #111118',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                    }}
                  >
                    <Sparkles size={32} />
                  </div>
                  <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800 }}>
                    You&apos;ve seen everyone!
                  </h1>
                  <p
                    style={{
                      margin: '8px auto 22px',
                      maxWidth: 290,
                      fontSize: '0.92rem',
                      lineHeight: 1.45,
                      color: '#505060',
                    }}
                  >
                    No profiles left in your Discover queue. Check your mutual matches or reset the
                    demo deck to swipe again.
                  </p>

                  <div
                    style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}
                  >
                    <button
                      type="button"
                      className="coy-btn-primary"
                      onClick={() => {
                        playGlassTapSound();
                        onSegmentChange('matches');
                      }}
                    >
                      <Users size={16} />
                      <span>View Matches ({matches.length})</span>
                    </button>
                    <button
                      type="button"
                      className="coy-btn-secondary"
                      onClick={() => void handleReset()}
                      disabled={resetting}
                    >
                      <RefreshCw size={16} />
                      <span>{resetting ? 'Resetting...' : 'Reset Demo'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                visibleStack
                  .slice()
                  .reverse()
                  .map((profile, revIdx, arr) => {
                    const stackIndex = arr.length - 1 - revIdx;
                    const isTop = stackIndex === 0;
                    const dragBoost = Math.min(1, Math.abs(dragRatio));

                    const baseScale = 1 - stackIndex * 0.045 + (isTop ? 0 : dragBoost * 0.025);
                    const baseTranslateY = stackIndex * 11 - (isTop ? 0 : dragBoost * 5);

                    return (
                      <div
                        key={profile.id}
                        className="deck-card-slot"
                        style={{
                          zIndex: 10 - stackIndex,
                          transform: isTop
                            ? 'scale(1) translate3d(0, 0, 0)'
                            : `scale(${baseScale}) translate3d(0, ${baseTranslateY}px, 0)`,
                          opacity: !isTop && isHolding ? 0 : stackIndex === 2 ? 0.72 : 1,
                          transition:
                            'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease',
                          pointerEvents: isTop ? 'auto' : 'none',
                        }}
                      >
                        <SwipeCard
                          ref={isTop ? topCardRef : undefined}
                          profile={profile}
                          isTop={isTop}
                          isDesktop={isDesktop}
                          isExplored={isTop && isExplored}
                          onToggleExplore={handleToggleExplore}
                          onSwipeStart={isTop ? handleSwipeStart : undefined}
                          onSwipeComplete={handleCardSwipeComplete}
                          onDragProgress={isTop ? handleDragProgress : undefined}
                          onHoldStart={isTop ? handleHoldStart : undefined}
                          onHoldEnd={isTop ? handleHoldEnd : undefined}
                        />
                      </div>
                    );
                  })
              )}
            </div>

            {/* Right Details + Google Maps Card (slides from center -> right) */}
            {topProfile && !loadingFeed && (
              <div
                className={`explore-slot explore-slot--right ${
                  isExplored && !isHolding ? 'is-open' : ''
                }`}
                aria-hidden={!isExplored}
              >
                <ExploreDetailsCard profile={topProfile} />
              </div>
            )}
          </div>

          {/* Desktop + Quick Action Buttons (slides down off-screen during press-and-hold) */}
          {topProfile && !loadingFeed && (
            <div className={`action-dock ui-slide-bottom ${isHolding ? 'is-slid-away' : ''}`}>
              <button
                type="button"
                className="action-circle action-circle--pass"
                onClick={() => triggerButtonSwipe('pass')}
                aria-label={`Pass on ${topProfile.name}`}
              >
                <X size={28} strokeWidth={2.8} />
              </button>

              <button
                type="button"
                className="action-circle action-circle--like"
                onClick={() => triggerButtonSwipe('like')}
                aria-label={`Like ${topProfile.name}`}
              >
                <Heart size={31} fill="#ffffff" strokeWidth={2.2} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Laptop-only Translucent COY Envelope & Trash Bin Drop Zones */}
      {isDesktop && segment === 'swipe' && !isHolding && (
        <LaptopReceptacleLayer
          dragRatio={dragRatio}
          hoveredZone={hoveredDropZone}
          committingDirection={committingDirection}
        />
      )}

      {/* Press-and-Hold Network Flowchart + Thanos Snap Dissolve */}
      <NetworkFlowOverlay profile={heldProfile} phase={networkPhase} />

      {/* Particle Bursts */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="swipe-particle"
          aria-hidden="true"
          style={{
            left: p.x,
            top: p.y,
            ['--tx' as string]: `${p.tx}px`,
            ['--ty' as string]: `${p.ty}px`,
            ['--rot' as string]: `${p.rot}deg`,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </section>
  );
}
