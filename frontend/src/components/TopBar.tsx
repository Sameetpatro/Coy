import { Volume2, VolumeX } from 'lucide-react';

interface TopBarProps {
  muted: boolean;
  onToggleMute: () => void;
}

export default function TopBar({ muted, onToggleMute }: TopBarProps) {
  return (
    <header className="coy-topbar">
      <div className="coy-topbar-inner ios-glass">
        <div className="coy-wordmark" aria-label="coy">
          <span>coy</span>
          <span className="coy-wordmark-dot" aria-hidden="true">
            .
          </span>
        </div>

        <button
          type="button"
          className="sound-icon-btn"
          onClick={onToggleMute}
          aria-pressed={!muted}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
        >
          {muted ? (
            <VolumeX size={18} strokeWidth={2.3} />
          ) : (
            <Volume2 size={18} strokeWidth={2.3} color="#ff3377" />
          )}
        </button>
      </div>
    </header>
  );
}
