import { Trash2 } from 'lucide-react';
import type { SwipeDirection } from '../types';

interface LaptopReceptacleLayerProps {
  dragRatio: number; // -1..1 while dragging
  hoveredZone: SwipeDirection | null;
  committingDirection: SwipeDirection | null;
}

/**
 * Laptop-only translucent COY Envelope (right/like) & Trash Bin (left/reject).
 * No coin morph — the squeezed usercard itself glides straight into the open fence area.
 */
export default function LaptopReceptacleLayer({
  dragRatio,
  hoveredZone,
  committingDirection,
}: LaptopReceptacleLayerProps) {
  const showEnvelope =
    committingDirection === 'like' || (!committingDirection && dragRatio > 0.08);
  const showTrash =
    committingDirection === 'pass' || (!committingDirection && dragRatio < -0.08);

  const likeStrength =
    committingDirection === 'like' ? 1 : Math.max(0, Math.min(1, (dragRatio - 0.08) / 0.55));
  const passStrength =
    committingDirection === 'pass' ? 1 : Math.max(0, Math.min(1, (-dragRatio - 0.08) / 0.55));

  const isLikeHovered = hoveredZone === 'like';
  const isPassHovered = hoveredZone === 'pass';
  const isLikeCommitted = committingDirection === 'like';
  const isPassCommitted = committingDirection === 'pass';

  return (
    <div className="laptop-receptacle-layer" aria-hidden="true">
      {/* Translucent COY Envelope sliding from Right -> Left */}
      {showEnvelope && (
        <div
          className={`receptacle-dock receptacle-dock--right ${
            isLikeHovered ? 'is-hovered' : ''
          } ${isLikeCommitted ? 'is-receiving' : ''}`}
          style={{
            opacity: isLikeCommitted ? 1 : 0.28 + likeStrength * 0.72,
            transform: isLikeCommitted
              ? 'translate3d(0, -50%, 0) scale(1.08)'
              : `translate3d(${(1 - likeStrength) * 135}px, -50%, 0) scale(${
                  (isLikeHovered ? 1.12 : 0.88) + likeStrength * 0.14
                })`,
          }}
        >
          <div className={`coy-envelope ${isLikeHovered ? 'is-zone-active' : ''}`}>
            <div
              className={`coy-envelope-flap ${
                isLikeHovered || likeStrength > 0.5 || isLikeCommitted ? 'is-open' : ''
              } ${isLikeCommitted ? 'is-sealing' : ''}`}
            />

            <div className="coy-envelope-pocket">
              <span className="coy-envelope-wordmark">
                COY<span className="coy-envelope-dot">.</span>
              </span>
              <span className="coy-envelope-sub">
                {isLikeCommitted
                  ? 'Liked!'
                  : isLikeHovered
                    ? 'Release to like'
                    : 'Drag here to like'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Translucent Trash Bin on Left (NO COY label) */}
      {showTrash && (
        <div
          className={`receptacle-dock receptacle-dock--left ${
            isPassHovered ? 'is-hovered' : ''
          } ${isPassCommitted ? 'is-receiving' : ''}`}
          style={{
            opacity: isPassCommitted ? 1 : 0.28 + passStrength * 0.72,
            transform: isPassCommitted
              ? 'translate3d(0, -50%, 0) scale(1.08)'
              : `translate3d(${-(1 - passStrength) * 135}px, -50%, 0) scale(${
                  (isPassHovered ? 1.12 : 0.88) + passStrength * 0.14
                })`,
          }}
        >
          <div className={`coy-trash ${isPassHovered ? 'is-zone-active' : ''}`}>
            <div
              className={`coy-trash-lid ${
                isPassHovered || passStrength > 0.5 || isPassCommitted ? 'is-open' : ''
              } ${isPassCommitted ? 'is-closing' : ''}`}
            >
              <span className="coy-trash-handle" />
            </div>
            <div className="coy-trash-body">
              <Trash2 size={30} strokeWidth={2.1} color="rgba(17, 17, 24, 0.72)" />
              <span className="coy-trash-sub">
                {isPassCommitted
                  ? 'Rejected'
                  : isPassHovered
                    ? 'Release to reject'
                    : 'Drag here to reject'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
