import { useEffect, useRef } from 'react';
import { Heart, Sparkles, Users } from 'lucide-react';
import type { MatchProfile } from '../types';
import ProfileImage from './ProfileImage';

interface MatchDialogProps {
  match: MatchProfile | null;
  onClose: () => void;
  onViewMatches: () => void;
}

const CONFETTI_PIECES = [
  { x: -115, y: 150, rot: -180, color: '#ff3377', delay: 0 },
  { x: 110, y: 140, rot: 200, color: '#f7dc5c', delay: 40 },
  { x: -75, y: 185, rot: 140, color: '#eae2ff', delay: 70 },
  { x: 75, y: 190, rot: -150, color: '#dceeff', delay: 20 },
  { x: -140, y: 95, rot: 220, color: '#f7dc5c', delay: 90 },
  { x: 145, y: 105, rot: -210, color: '#ff3377', delay: 50 },
  { x: 0, y: 210, rot: 170, color: '#ff3377', delay: 30 },
  { x: -40, y: 145, rot: -110, color: '#dceeff', delay: 60 },
];

export default function MatchDialog({ match, onClose, onViewMatches }: MatchDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (match && !dialog.open) {
      dialog.showModal();
    } else if (!match && dialog.open) {
      dialog.close();
    }
  }, [match]);

  // Progressive fallback for browsers without native closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="coy-dialog"
      aria-labelledby="match-dialog-title"
      closedby="any"
      onClose={handleClose}
    >
      {match && (
        <div
          className="ios-glass-strong"
          style={{
            position: 'relative',
            borderRadius: 34,
            padding: '30px 22px 24px',
            textAlign: 'center',
            overflow: 'hidden',
            border: '2px solid #111118',
            boxShadow: '0 8px 0 #111118, 0 32px 64px -12px rgba(255, 51, 119, 0.35)',
            background:
              'linear-gradient(175deg, rgba(234,226,255,0.94) 0%, rgba(255,255,255,0.92) 48%, rgba(255,232,241,0.95) 100%)',
          }}
        >
          {/* Floating Confetti Burst */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 12,
              left: '50%',
              width: 0,
              height: 0,
              pointerEvents: 'none',
            }}
          >
            {CONFETTI_PIECES.map((c, idx) => (
              <span
                key={idx}
                style={{
                  position: 'absolute',
                  width: 11,
                  height: 11,
                  borderRadius: idx % 2 === 0 ? 999 : 3,
                  background: c.color,
                  border: '1.5px solid #111118',
                  animation: `confetti-fall 1.15s cubic-bezier(0.18, 0.9, 0.3, 1) ${c.delay}ms both`,
                  ['--cx' as string]: `${c.x}px`,
                  ['--cy' as string]: `${c.y}px`,
                  ['--crot' as string]: `${c.rot}deg`,
                }}
              />
            ))}
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: 999,
              background: '#f7dc5c',
              border: '1.5px solid #111118',
              fontSize: '0.75rem',
              fontWeight: 800,
              marginBottom: 18,
            }}
          >
            <Sparkles size={13} />
            <span>Mutual Crush Unlocked</span>
          </div>

          {/* Paired Avatar Celebration */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 18,
              position: 'relative',
            }}
          >
            <div
              style={{
                width: 88,
                height: 110,
                borderRadius: 22,
                background: 'linear-gradient(145deg, #eae2ff, #ff3377)',
                border: '2px solid #111118',
                boxShadow: '0 4px 0 #111118',
                transform: 'rotate(-8deg) translateX(10px)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: '1.1rem',
              }}
            >
              <span>You</span>
            </div>

            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                background: '#ff3377',
                border: '2px solid #111118',
                boxShadow: '0 3px 0 #111118',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 3,
                color: '#ffffff',
              }}
            >
              <Heart size={19} fill="#ffffff" />
            </div>

            <div
              style={{
                width: 96,
                height: 118,
                borderRadius: 22,
                overflow: 'hidden',
                border: '2px solid #111118',
                boxShadow: '0 4px 0 #111118',
                transform: 'rotate(7deg) translateX(-10px)',
                background: '#dceeff',
              }}
            >
              <ProfileImage
                src={match.photoUrl}
                alt={match.name}
                name={match.name}
                className="swipe-card-photo"
              />
            </div>
          </div>

          <h1
            id="match-dialog-title"
            style={{
              margin: 0,
              fontSize: '1.9rem',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: '#111118',
            }}
          >
            It&apos;s a match!
          </h1>

          <p
            style={{
              margin: '8px 0 0',
              fontSize: '0.94rem',
              lineHeight: 1.45,
              color: '#464656',
            }}
          >
            You and <strong style={{ color: '#ff3377' }}>{match.name}</strong> both liked each
            other. Time to say hey.
          </p>

          <div
            style={{
              marginTop: 22,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <button
              type="button"
              className="coy-btn-primary"
              autoFocus
              onClick={() => {
                dialogRef.current?.close();
                onViewMatches();
              }}
            >
              <Users size={17} />
              <span>View Matches</span>
            </button>

            <button
              type="button"
              className="coy-btn-secondary"
              onClick={() => dialogRef.current?.close()}
            >
              Keep Swiping
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
