import { useEffect, useRef, useState } from 'react';
import { Heart, MapPin, Sparkles, X } from 'lucide-react';
import type { MatchProfile } from '../types';
import ProfileImage from './ProfileImage';

interface MatchesViewProps {
  matches: MatchProfile[];
  loading: boolean;
  onGoToSwipe: () => void;
}

function formatMatchTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Just now';
  }
}

export default function MatchesView({ matches, loading, onGoToSwipe }: MatchesViewProps) {
  const [selected, setSelected] = useState<MatchProfile | null>(null);
  const detailDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = detailDialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) {
      dialog.showModal();
    } else if (!selected && dialog.open) {
      dialog.close();
    }
  }, [selected]);

  if (loading) {
    return (
      <div className="ios-glass" style={{ borderRadius: 28, padding: 28, textAlign: 'center' }}>
        <p style={{ margin: 0, fontWeight: 700, color: '#5a5a68' }}>Loading your matches...</p>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div
        className="ios-glass-strong"
        style={{
          borderRadius: 30,
          padding: '34px 22px',
          textAlign: 'center',
          border: '2px solid #111118',
          boxShadow: '0 6px 0 #111118',
          background:
            'linear-gradient(180deg, rgba(234,226,255,0.8) 0%, rgba(255,255,255,0.92) 60%)',
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            margin: '0 auto 14px',
            borderRadius: 20,
            background: '#ffe8f1',
            border: '2px solid #111118',
            boxShadow: '0 3px 0 #111118',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ff3377',
          }}
        >
          <Heart size={28} fill="#ff3377" />
        </div>
        <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>No mutual matches yet</h2>
        <p style={{ margin: '8px auto 20px', maxWidth: 280, fontSize: '0.9rem', color: '#5a5a68' }}>
          Coy keeps likes secret unless it&apos;s mutual. Start swiping to spark a match!
        </p>
        <button type="button" className="coy-btn-primary" onClick={onGoToSwipe}>
          <Sparkles size={16} />
          <span>Start Swiping</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 4px',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>
            Your mutual matches
          </h2>
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: '0.78rem',
              fontWeight: 800,
              background: '#f7dc5c',
              border: '1.5px solid #111118',
            }}
          >
            {matches.length} {matches.length === 1 ? 'match' : 'matches'}
          </span>
        </div>

        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {matches.map((person, index) => (
            <li
              key={person.id}
              className="match-card-animate"
              style={{ animationDelay: `${Math.min(index * 55, 330)}ms` }}
            >
              <button
                type="button"
                className="match-card ios-glass-strong"
                onClick={() => setSelected(person)}
                style={{
                  border: '1.5px solid rgba(17,17,24,0.14)',
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 20,
                    overflow: 'hidden',
                    border: '2px solid #111118',
                    flexShrink: 0,
                    background: '#dceeff',
                  }}
                >
                  <ProfileImage
                    src={person.photoUrl}
                    alt={person.name}
                    name={person.name}
                    className="swipe-card-photo"
                  />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        fontSize: '1rem',
                        fontWeight: 800,
                        color: '#111118',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {person.name}, {person.age}
                    </span>
                    <Heart size={14} color="#ff3377" fill="#ff3377" style={{ flexShrink: 0 }} />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: '0.8rem',
                      color: '#5a5a68',
                      marginTop: 2,
                    }}
                  >
                    <MapPin size={12} color="#ff3377" />
                    <span>{person.location}</span>
                  </div>
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontSize: '0.79rem',
                      color: '#4a4a58',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {person.bio}
                  </p>
                </div>

                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: '#5a5a68',
                    padding: '4px 9px',
                    borderRadius: 999,
                    background: 'rgba(234,226,255,0.65)',
                    flexShrink: 0,
                  }}
                >
                  {formatMatchTime(person.matchedAt)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Match Detail Modal */}
      <dialog
        ref={detailDialogRef}
        className="coy-dialog"
        aria-labelledby="match-detail-title"
        closedby="any"
        onClose={() => {
          if (detailDialogRef.current) detailDialogRef.current.returnValue = '';
          setSelected(null);
        }}
      >
        {selected && (
          <div
            className="ios-glass-strong"
            style={{
              borderRadius: 30,
              overflow: 'hidden',
              border: '2px solid #111118',
              boxShadow: '0 8px 0 #111118, 0 28px 56px rgba(17,17,24,0.28)',
              background: '#ffffff',
            }}
          >
            <div style={{ position: 'relative', height: 290 }}>
              <ProfileImage
                src={selected.photoUrl}
                alt={selected.name}
                name={selected.name}
                className="swipe-card-photo"
              />
              <button
                type="button"
                aria-label="Close profile"
                onClick={() => detailDialogRef.current?.close()}
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  width: 36,
                  height: 36,
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.9)',
                  border: '1.5px solid #111118',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '18px 20px 22px' }}>
              <h1 id="match-detail-title" style={{ margin: 0, fontSize: '1.45rem', fontWeight: 800 }}>
                {selected.name}, {selected.age}
              </h1>
              <div
                style={{
                  marginTop: 5,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#5a5a68',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <MapPin size={14} color="#ff3377" />
                  <span>{selected.location}</span>
                </span>
                {selected.workPosition && (
                  <span style={{ color: '#5b21b6' }}>• {selected.workPosition}</span>
                )}
              </div>

              <p style={{ margin: '12px 0 14px', fontSize: '0.92rem', lineHeight: 1.5, color: '#2b2b36' }}>
                {selected.bio}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {selected.interests.map((tag, idx) => (
                  <span
                    key={tag}
                    style={{
                      padding: '5px 11px',
                      borderRadius: 999,
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      border: '1.5px solid #111118',
                      background:
                        idx % 3 === 0 ? '#ffe8f1' : idx % 3 === 1 ? '#eae2ff' : '#f7dc5c',
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
