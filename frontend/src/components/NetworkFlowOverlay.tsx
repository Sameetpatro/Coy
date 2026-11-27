import { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, Sparkles } from 'lucide-react';
import type { Profile } from '../types';
import ProfileImage from './ProfileImage';

interface NetworkFlowOverlayProps {
  profile: Profile | null;
  phase: 'idle' | 'active' | 'dissolving';
}

interface NodeAnchor {
  id: string;
  x: number; // % in stage
  y: number; // % in stage
  delay: number;
}

const DESKTOP_ANCHORS: NodeAnchor[] = [
  { id: 'photo-0', x: 18, y: 13, delay: 15 },
  { id: 'photo-1', x: 50, y: 9, delay: 55 },
  { id: 'photo-2', x: 82, y: 13, delay: 95 },
  { id: 'photo-3', x: 13, y: 47, delay: 130 },
  { id: 'work', x: 87, y: 47, delay: 160 },
  { id: 'hobbies', x: 24, y: 85, delay: 195 },
  { id: 'choices', x: 76, y: 85, delay: 230 },
];

// Mobile layout: 6 nodes total — 3 neatly on top + 3 neatly on bottom
const MOBILE_ANCHORS: NodeAnchor[] = [
  { id: 'photo-0', x: 19, y: 14, delay: 15 },
  { id: 'photo-1', x: 50, y: 10, delay: 55 },
  { id: 'photo-2', x: 81, y: 14, delay: 95 },
  { id: 'work', x: 18, y: 84, delay: 140 },
  { id: 'hobbies', x: 50, y: 87, delay: 180 },
  { id: 'choices', x: 82, y: 84, delay: 220 },
];

// Build curved cubic Bezier SVG path in 400x560 viewBox from the center card (200, 280) to each node
function buildCurvePath(axPct: number, ayPct: number): string {
  const cx = 200;
  const cy = 280;
  const tx = (axPct / 100) * 400;
  const ty = (ayPct / 100) * 560;
  const midX = (cx + tx) / 2;
  const ctrl1X = cx + (tx - cx) * 0.25;
  const ctrl1Y = cy + (ty - cy) * 0.65;
  const ctrl2X = midX + (tx - midX) * 0.55;
  const ctrl2Y = ty - (ty - cy) * 0.18;
  return `M ${cx} ${cy} C ${ctrl1X} ${ctrl1Y}, ${ctrl2X} ${ctrl2Y}, ${tx} ${ty}`;
}

export default function NetworkFlowOverlay({ profile, phase }: NetworkFlowOverlayProps) {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!profile || phase === 'idle') return null;

  const anchors = isMobile ? MOBILE_ANCHORS : DESKTOP_ANCHORS;
  const isRetracting = phase === 'dissolving';

  const rawPhotos =
    profile.photos && profile.photos.length > 0 ? profile.photos : [profile.photoUrl];
  const photoCount = isMobile ? 3 : 4;
  const photos = rawPhotos.slice(0, photoCount);
  while (photos.length < photoCount) {
    photos.push(profile.photoUrl);
  }

  const getAnchor = (id: string): NodeAnchor =>
    anchors.find((a) => a.id === id) ?? anchors[0];

  const workAnchor = getAnchor('work');
  const hobbiesAnchor = getAnchor('hobbies');
  const choicesAnchor = getAnchor('choices');

  return (
    <div
      className={`network-overlay ${isRetracting ? 'is-dissolving' : 'is-active'}`}
      aria-live="polite"
      aria-label={`Profile network for ${profile.name}`}
    >
      <div className="network-stage">
        {/* Curved SVG Connectors pulling out from and retracting back into the center usercard */}
        <svg
          className="network-svg"
          viewBox="0 0 400 560"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="coyFlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff3377" stopOpacity="0.92" />
              <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#f7dc5c" stopOpacity="0.95" />
            </linearGradient>
          </defs>

          {anchors.map((node, idx) => {
            const d = buildCurvePath(node.x, node.y);
            return (
              <g key={node.id}>
                <path
                  d={d}
                  className={`network-edge ${isRetracting ? 'is-dissolving' : ''}`}
                  style={{
                    animationDelay: isRetracting ? `${idx * 14}ms` : `${node.delay}ms`,
                  }}
                />
                {!isRetracting && (
                  <circle r="3.4" fill="#ff3377" className="network-pulse-dot">
                    <animateMotion
                      dur={`${1.7 + (idx % 3) * 0.35}s`}
                      repeatCount="indefinite"
                      path={d}
                    />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>

        {/* Photo Nodes */}
        {photos.map((url, idx) => {
          const anchor = anchors[idx];
          const tilt = idx === 0 ? -6 : idx === 1 ? 2 : idx === 2 ? 6 : -4;
          const pullX = (50 - anchor.x) * 4.2;
          const pullY = (50 - anchor.y) * 4.2;
          return (
            <div
              key={`${anchor.id}-${idx}`}
              className={`network-node network-photo-node ios-glass-strong ${
                isRetracting ? 'is-dissolving' : ''
              }`}
              style={{
                left: `${anchor.x}%`,
                top: `${anchor.y}%`,
                ['--node-delay' as string]: `${anchor.delay}ms`,
                ['--dissolve-delay' as string]: `${idx * 16}ms`,
                ['--node-tilt' as string]: `${tilt}deg`,
                ['--pull-x' as string]: `${pullX}px`,
                ['--pull-y' as string]: `${pullY}px`,
              }}
            >
              <div className="network-photo-frame">
                <ProfileImage
                  src={url}
                  alt={`${profile.name} photo ${idx + 1}`}
                  name={profile.name}
                  className="swipe-card-photo"
                />
              </div>
              <span className="network-photo-tag">Photo {idx + 1}</span>
            </div>
          );
        })}

        {/* Work Position Node */}
        <div
          className={`network-node network-info-node network-info-node--work ios-glass-strong ${
            isRetracting ? 'is-dissolving' : ''
          }`}
          style={{
            left: `${workAnchor.x}%`,
            top: `${workAnchor.y}%`,
            ['--node-delay' as string]: `${workAnchor.delay}ms`,
            ['--dissolve-delay' as string]: '48ms',
            ['--pull-x' as string]: `${(50 - workAnchor.x) * 4.2}px`,
            ['--pull-y' as string]: `${(50 - workAnchor.y) * 4.2}px`,
          }}
        >
          <div className="network-node-header">
            <Briefcase size={12} color="#5b21b6" />
            <span>Work</span>
          </div>
          <p className="network-work-text">{profile.workPosition || 'Creative Explorer'}</p>
        </div>

        {/* Hobbies Node */}
        <div
          className={`network-node network-info-node network-info-node--hobbies ios-glass-strong ${
            isRetracting ? 'is-dissolving' : ''
          }`}
          style={{
            left: `${hobbiesAnchor.x}%`,
            top: `${hobbiesAnchor.y}%`,
            ['--node-delay' as string]: `${hobbiesAnchor.delay}ms`,
            ['--dissolve-delay' as string]: '64ms',
            ['--pull-x' as string]: `${(50 - hobbiesAnchor.x) * 4.2}px`,
            ['--pull-y' as string]: `${(50 - hobbiesAnchor.y) * 4.2}px`,
          }}
        >
          <div className="network-node-header">
            <Sparkles size={12} color="#ff3377" />
            <span>Hobbies</span>
          </div>
          <div className="network-chip-list">
            {(profile.hobbies?.length ? profile.hobbies : profile.interests)
              .slice(0, isMobile ? 2 : 3)
              .map((h) => (
                <span key={h} className="network-chip network-chip--pink">
                  {h}
                </span>
              ))}
          </div>
        </div>

        {/* Choices Node */}
        <div
          className={`network-node network-info-node network-info-node--choices ios-glass-strong ${
            isRetracting ? 'is-dissolving' : ''
          }`}
          style={{
            left: `${choicesAnchor.x}%`,
            top: `${choicesAnchor.y}%`,
            ['--node-delay' as string]: `${choicesAnchor.delay}ms`,
            ['--dissolve-delay' as string]: '80ms',
            ['--pull-x' as string]: `${(50 - choicesAnchor.x) * 4.2}px`,
            ['--pull-y' as string]: `${(50 - choicesAnchor.y) * 4.2}px`,
          }}
        >
          <div className="network-node-header">
            <CheckCircle2 size={12} color="#111118" />
            <span>Choices</span>
          </div>
          <div className="network-chip-list">
            {(profile.choices?.length ? profile.choices : ['Spontaneous', 'Matcha', 'Sunsets'])
              .slice(0, isMobile ? 2 : 3)
              .map((c) => (
                <span key={c} className="network-chip network-chip--yellow">
                  {c}
                </span>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
