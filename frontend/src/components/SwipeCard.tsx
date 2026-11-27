import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ChevronDown, ChevronUp, Compass, Heart, MapPin, Sparkles, X } from 'lucide-react';
import type { Profile, SwipeDirection } from '../types';
import ProfileImage from './ProfileImage';

export interface SwipeCardHandle {
  triggerSwipe: (direction: SwipeDirection) => void;
}

interface SwipeCardProps {
  profile: Profile;
  isTop: boolean;
  isDesktop: boolean;
  isExplored: boolean;
  onToggleExplore: () => void;
  onSwipeStart?: (profile: Profile, direction: SwipeDirection) => void;
  onSwipeComplete: (profile: Profile, direction: SwipeDirection) => void;
  onDragProgress?: (ratio: number, hoveredZone: SwipeDirection | null, dragging: boolean) => void;
  onHoldStart?: (profile: Profile) => void;
  onHoldEnd?: () => void;
}

const MOBILE_SWIPE_THRESHOLD = 105;
const MOBILE_VELOCITY_THRESHOLD = 0.52;
const HOLD_DELAY_MS = 420;
const DRAG_ACTIVATION_PX = 5;

function detectLaptopDropZone(clientX: number, clientY: number): SwipeDirection | null {
  if (typeof window === 'undefined') return null;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const inVerticalBand = Math.abs(clientY - vh * 0.48) <= 230;
  if (!inVerticalBand) return null;

  const rightFenceX = vw - Math.min(280, Math.max(210, vw * 0.22));
  const leftFenceX = Math.min(280, Math.max(210, vw * 0.22));

  if (clientX >= rightFenceX) return 'like';
  if (clientX <= leftFenceX) return 'pass';
  return null;
}

const SwipeCard = forwardRef<SwipeCardHandle, SwipeCardProps>(function SwipeCard(
  {
    profile,
    isTop,
    isDesktop,
    isExplored,
    onToggleExplore,
    onSwipeStart,
    onSwipeComplete,
    onDragProgress,
    onHoldStart,
    onHoldEnd,
  },
  ref
) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, rz: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [hoveredZone, setHoveredZone] = useState<SwipeDirection | null>(null);
  const [exitDirection, setExitDirection] = useState<SwipeDirection | null>(null);
  const [expandedBio, setExpandedBio] = useState(false);

  const sessionRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    startTime: number;
    mode: 'pending' | 'dragging' | 'holding';
  } | null>(null);

  const holdTimerRef = useRef<number | null>(null);
  const lockedExitRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearHoldTimer();
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, [clearHoldTimer]);

  const commitSwipe = useCallback(
    (direction: SwipeDirection) => {
      if (lockedExitRef.current) return;
      lockedExitRef.current = true;
      clearHoldTimer();
      sessionRef.current = null;
      setIsDragging(false);
      setIsHolding(false);
      setTilt({ rx: 0, ry: 0, rz: direction === 'like' ? 10 : -10 });
      setHoveredZone(direction);
      setExitDirection(direction);
      onDragProgress?.(direction === 'like' ? 1 : -1, direction, false);
      onSwipeStart?.(profile, direction);

      if (isDesktop) {
        const targetX =
          direction === 'like'
            ? Math.max(260, window.innerWidth * 0.5 - 115)
            : -Math.max(260, window.innerWidth * 0.5 - 115);
        setOffset({ x: targetX, y: -10 });
        exitTimerRef.current = window.setTimeout(() => {
          onSwipeComplete(profile, direction);
        }, 440);
      } else {
        const flyX =
          direction === 'like'
            ? Math.max(window.innerWidth * 0.95, 540)
            : -Math.max(window.innerWidth * 0.95, 540);
        setOffset({ x: flyX, y: -36 });
        exitTimerRef.current = window.setTimeout(() => {
          onSwipeComplete(profile, direction);
        }, 280);
      }
    },
    [clearHoldTimer, isDesktop, onDragProgress, onSwipeComplete, onSwipeStart, profile]
  );

  useImperativeHandle(
    ref,
    () => ({
      triggerSwipe(direction: SwipeDirection) {
        if (!isTop) return;
        commitSwipe(direction);
      },
    }),
    [commitSwipe, isTop]
  );

  useEffect(() => {
    const handleWindowMove = (e: PointerEvent) => {
      const s = sessionRef.current;
      if (!s || !s.active || e.pointerId !== s.pointerId || lockedExitRef.current) return;

      const rawDx = e.clientX - s.startX;
      const rawDy = e.clientY - s.startY;
      const dist = Math.hypot(rawDx, rawDy);

      if (s.mode === 'holding') return;

      if (s.mode === 'pending') {
        if (dist < DRAG_ACTIVATION_PX) return;
        clearHoldTimer();
        s.mode = 'dragging';
        setIsDragging(true);
      }

      if (s.mode === 'dragging') {
        const now = performance.now();
        const dt = Math.max(8, now - s.lastTime);
        const vx = (e.clientX - s.lastX) / dt;
        const vy = (e.clientY - s.lastY) / dt;
        s.lastX = e.clientX;
        s.lastY = e.clientY;
        s.lastTime = now;

        if (isDesktop) {
          // 1:1 free-play movement across the whole screen like a physical object/dice
          setOffset({ x: rawDx, y: rawDy });
          setTilt({
            rx: Math.max(-24, Math.min(24, -vy * 14)),
            ry: Math.max(-24, Math.min(24, vx * 14)),
            rz: Math.max(-22, Math.min(22, rawDx * 0.03 + vx * 9)),
          });

          const zone = detectLaptopDropZone(e.clientX, e.clientY);
          setHoveredZone(zone);
          const ratio = Math.max(-1, Math.min(1, rawDx / 180));
          onDragProgress?.(ratio, zone, true);
        } else {
          setOffset({ x: rawDx, y: rawDy * 0.45 });
          setTilt({ rx: 0, ry: 0, rz: rawDx * 0.065 });
          const ratio = Math.max(-1, Math.min(1, rawDx / MOBILE_SWIPE_THRESHOLD));
          onDragProgress?.(ratio, null, true);
        }
      }
    };

    const handleWindowEnd = (e: PointerEvent) => {
      const s = sessionRef.current;
      if (!s || !s.active || e.pointerId !== s.pointerId) return;

      clearHoldTimer();
      sessionRef.current = null;

      if (s.mode === 'holding') {
        setIsHolding(false);
        onHoldEnd?.();
        return;
      }

      if (s.mode === 'dragging' && !lockedExitRef.current) {
        setIsDragging(false);
        setTilt({ rx: 0, ry: 0, rz: 0 });

        if (isDesktop) {
          const dropZone = detectLaptopDropZone(e.clientX, e.clientY);
          if (dropZone) {
            commitSwipe(dropZone);
          } else {
            // Released outside the Envelope / Trash fence -> spring smoothly back to original card
            setHoveredZone(null);
            setOffset({ x: 0, y: 0 });
            onDragProgress?.(0, null, false);
          }
          return;
        }

        const dx = e.clientX - s.startX;
        const elapsed = Math.max(16, performance.now() - s.startTime);
        const velocity = Math.abs(dx) / elapsed;

        if (
          Math.abs(dx) >= MOBILE_SWIPE_THRESHOLD ||
          (Math.abs(dx) > 46 && velocity >= MOBILE_VELOCITY_THRESHOLD)
        ) {
          commitSwipe(dx > 0 ? 'like' : 'pass');
        } else {
          setOffset({ x: 0, y: 0 });
          onDragProgress?.(0, null, false);
        }
        return;
      }

      setIsDragging(false);
      setIsHolding(false);
      setHoveredZone(null);
      setTilt({ rx: 0, ry: 0, rz: 0 });
      setOffset({ x: 0, y: 0 });
      onDragProgress?.(0, null, false);
    };

    window.addEventListener('pointermove', handleWindowMove);
    window.addEventListener('pointerup', handleWindowEnd);
    window.addEventListener('pointercancel', handleWindowEnd);
    return () => {
      window.removeEventListener('pointermove', handleWindowMove);
      window.removeEventListener('pointerup', handleWindowEnd);
      window.removeEventListener('pointercancel', handleWindowEnd);
    };
  }, [clearHoldTimer, commitSwipe, isDesktop, onDragProgress, onHoldEnd]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isTop || lockedExitRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // fallback to window listeners
    }

    clearHoldTimer();
    const now = performance.now();
    sessionRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: now,
      startTime: now,
      mode: 'pending',
    };

    holdTimerRef.current = window.setTimeout(() => {
      const s = sessionRef.current;
      if (!s || !s.active || s.mode !== 'pending') return;
      s.mode = 'holding';
      setIsHolding(true);
      setHoveredZone(null);
      setTilt({ rx: 0, ry: 0, rz: 0 });
      setOffset({ x: 0, y: 0 });
      onDragProgress?.(0, null, false);
      onHoldStart?.(profile);
    }, HOLD_DELAY_MS);
  };

  // Real-time square squeeze progress as soon as you start moving & playing with it
  const dragDistance = Math.hypot(offset.x, offset.y);
  const squeezeProgress = exitDirection
    ? 1
    : isDesktop && isDragging
      ? Math.min(1, dragDistance / 85)
      : 0;

  const likeOpacity = isDesktop
    ? hoveredZone === 'like'
      ? 1
      : Math.max(0, Math.min(0.65, offset.x / 180))
    : Math.max(0, Math.min(1, offset.x / 85));

  const passOpacity = isDesktop
    ? hoveredZone === 'pass'
      ? 1
      : Math.max(0, Math.min(0.65, -offset.x / 180))
    : Math.max(0, Math.min(1, -offset.x / 85));

  const scale = exitDirection && isDesktop
    ? 0.08
    : isHolding
      ? 0.96
      : isDesktop && isDragging
        ? 1 - squeezeProgress * 0.64
        : isDragging
          ? 1.02
          : 1;

  const clipInsetV = isDesktop ? squeezeProgress * 14 : 0;
  const clipRadius = 32 + squeezeProgress * 28;
  const clipPath =
    clipInsetV > 0.2 ? `inset(${clipInsetV}% 0% ${clipInsetV}% 0% round ${clipRadius}px)` : undefined;

  const infoSheetOpacity = isDesktop ? Math.max(0, 1 - squeezeProgress * 2.4) : 1;

  const cardTransform = `perspective(900px) translate3d(${offset.x}px, ${offset.y}px, 0) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) rotateZ(${tilt.rz}deg) scale(${scale})`;

  const cardTransition = isDragging
    ? 'clip-path 180ms cubic-bezier(0.22, 1.2, 0.36, 1)'
    : exitDirection
      ? isDesktop
        ? 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease-in, clip-path 260ms ease'
        : 'transform 290ms cubic-bezier(0.22, 1, 0.36, 1), opacity 270ms ease-out'
      : 'transform 520ms cubic-bezier(0.22, 1.28, 0.36, 1), clip-path 420ms cubic-bezier(0.22, 1.2, 0.36, 1)';

  return (
    <article
      className={`swipe-card-shell ${isDragging ? 'is-grabbed' : ''} ${
        isHolding ? 'is-holding' : ''
      }`}
      style={{
        transform: cardTransform,
        transition: cardTransition,
        clipPath,
        touchAction: isDesktop ? 'none' : 'pan-y',
        opacity: exitDirection ? (isDesktop ? 0 : 0.15) : 1,
        cursor: isTop ? (isDragging ? 'grabbing' : 'grab') : 'default',
      }}
      onPointerDown={handlePointerDown}
      onDragStart={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`${profile.name}, ${profile.age}`}
    >
      <ProfileImage
        src={profile.photoUrl}
        alt={`${profile.name}, ${profile.age} from ${profile.location}`}
        name={profile.name}
        className="swipe-card-photo"
      />

      <div className="swipe-card-scrim" />

      {/* Dynamic LIKE / NOPE stamps */}
      <div
        className="swipe-stamp swipe-stamp--like"
        style={{
          opacity: likeOpacity,
          transform: `rotate(-10deg) scale(${0.8 + likeOpacity * 0.25})`,
        }}
        aria-hidden="true"
      >
        <Heart size={20} fill="#ffffff" />
        <span>LIKE</span>
      </div>

      <div
        className="swipe-stamp swipe-stamp--pass"
        style={{
          opacity: passOpacity,
          transform: `rotate(10deg) scale(${0.8 + passOpacity * 0.25})`,
        }}
        aria-hidden="true"
      >
        <X size={20} strokeWidth={3} />
        <span>NOPE</span>
      </div>

      {/* Hold to view marker */}
      {isTop && (
        <div
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            zIndex: 4,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '6px 12px',
            borderRadius: 999,
            background: 'rgba(17, 17, 24, 0.42)',
            backdropFilter: 'blur(16px) saturate(180%)',
            WebkitBackdropFilter: 'blur(16px) saturate(180%)',
            border: '1px solid rgba(255, 255, 255, 0.34)',
            color: '#ffffff',
            fontSize: '0.72rem',
            fontWeight: 700,
            pointerEvents: 'none',
            opacity: isDragging || isHolding ? 0 : 1,
            transition: 'opacity 180ms ease',
          }}
        >
          <Sparkles size={12} color="#f7dc5c" fill="#f7dc5c" />
          <span>Hold for preview</span>
        </div>
      )}

      {/* Frosted iOS Glass Profile Info Sheet */}
      <div
        className="card-glass-sheet"
        style={{
          opacity: infoSheetOpacity,
          transition: isDragging ? 'none' : 'opacity 280ms ease',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: '1.48rem',
                fontWeight: 800,
                letterSpacing: '-0.025em',
                lineHeight: 1.12,
              }}
            >
              {profile.name}{' '}
              <span style={{ fontWeight: 500, opacity: 0.9 }}>{profile.age}</span>
            </h2>
            <div style={{ marginTop: 6 }}>
              <span className="card-location-pill">
                <MapPin size={12} color="#ff80ab" />
                <span>{profile.location}</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpandedBio((v) => !v)}
            aria-expanded={expandedBio}
            aria-label={expandedBio ? 'Collapse profile details' : 'Expand profile details'}
            style={{
              width: 34,
              height: 34,
              borderRadius: 999,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255, 255, 255, 0.18)',
              border: '1px solid rgba(255, 255, 255, 0.32)',
              color: '#ffffff',
              flexShrink: 0,
            }}
          >
            {expandedBio ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>
        </div>

        <p
          style={{
            margin: '9px 0 0',
            fontSize: '0.86rem',
            lineHeight: 1.42,
            color: 'rgba(255, 255, 255, 0.9)',
            display: '-webkit-box',
            WebkitLineClamp: expandedBio ? 'unset' : 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {profile.bio}
        </p>

        <div
          style={{
            marginTop: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 6,
              flex: 1,
              minWidth: 0,
            }}
          >
            {(expandedBio ? profile.interests : profile.interests.slice(0, 2)).map((tag, idx) => (
              <span key={tag} className={`card-interest-chip card-interest-chip--${idx % 4}`}>
                {tag}
              </span>
            ))}
          </div>

          {/* Clickable Explore / Open Profile Button at Bottom */}
          {isTop && (
            <button
              type="button"
              className={`explore-card-btn ${isExplored ? 'is-explored' : ''}`}
              onClick={onToggleExplore}
              aria-expanded={isExplored}
              aria-label={
                isExplored
                  ? `Close ${profile.name} explore cards`
                  : `Explore ${profile.name} profile`
              }
            >
              {isExplored ? (
                <>
                  <X size={13} strokeWidth={2.6} />
                  <span>Close</span>
                </>
              ) : (
                <>
                  <Compass size={14} color="#111118" />
                  <span>Explore</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
});

export default SwipeCard;
